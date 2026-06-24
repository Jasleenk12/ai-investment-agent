import { ChatOpenAI } from "@langchain/openai";
import { HumanMessage, AIMessage, BaseMessage, ToolMessage } from "@langchain/core/messages";
import { StateGraph, Annotation, END } from "@langchain/langgraph";
import { allTools } from "./tools";

// Define agent state
const AgentState = Annotation.Root({
  messages: Annotation<BaseMessage[]>({
    reducer: (x, y) => x.concat(y),
    default: () => [],
  }),
  company_name: Annotation<string>(),
  research_complete: Annotation<boolean>({
    value: (_x: boolean, y: boolean) => y,
    default: () => false,
  }),
});

// System prompt for the investment research agent
const SYSTEM_PROMPT = `You are an elite AI Investment Research Analyst at a top-tier venture capital firm. Your job is to conduct comprehensive due diligence on companies and deliver authoritative investment recommendations.

When given a company name, you MUST use ALL of the following research tools in a logical order:
1. **company_overview** - First, understand the business
2. **financial_research** - Analyze financial health and metrics
3. **market_analysis** - Understand market position and competition
4. **news_sentiment** - Get recent news and sentiment
5. **leadership_research** - Evaluate the team
6. **risk_assessment** - Identify key risks

After conducting ALL research, synthesize your findings and provide a STRUCTURED INVESTMENT REPORT in the following exact JSON format:

\`\`\`json
{
  "company": "<company name>",
  "verdict": "INVEST" | "PASS",
  "confidence": <0-100>,
  "summary": "<2-3 sentence executive summary>",
  "business_model": "<brief description>",
  "financials": {
    "score": <1-10>,
    "highlights": ["<key financial points>"],
    "concerns": ["<financial concerns>"]
  },
  "market_opportunity": {
    "score": <1-10>,
    "tam": "<estimated TAM>",
    "highlights": ["<market opportunities>"],
    "concerns": ["<market concerns>"]
  },
  "competition": {
    "score": <1-10>,
    "main_competitors": ["<competitor names>"],
    "competitive_advantage": "<moat description>",
    "concerns": ["<competitive threats>"]
  },
  "team": {
    "score": <1-10>,
    "highlights": ["<team strengths>"],
    "concerns": ["<team weaknesses>"]
  },
  "risks": {
    "critical": ["<high-priority risks>"],
    "moderate": ["<medium-priority risks>"],
    "low": ["<low-priority risks>"]
  },
  "sentiment": {
    "score": <1-10>,
    "recent_developments": ["<notable recent events>"]
  },
  "investment_thesis": "<detailed 3-4 sentence investment thesis if INVEST>",
  "pass_rationale": "<detailed 3-4 sentence rationale if PASS>",
  "comparable_companies": ["<similar companies or comparable exits>"],
  "key_metrics_to_watch": ["<metrics investors should monitor>"]
}
\`\`\`

Be analytical, data-driven, and objective. Base your verdict on evidence from your research.`;

export interface AgentStreamEvent {
  type: "tool_call" | "tool_result" | "thinking" | "report" | "error" | "complete";
  content: string;
  toolName?: string;
  step?: number;
}

// The main agent runner that streams events
export async function* runInvestmentAgent(companyName: string): AsyncGenerator<AgentStreamEvent> {
  const model = new ChatOpenAI({
    modelName: process.env.OPENAI_MODEL || "gpt-4o",
    temperature: 0,
    streaming: false,
    openAIApiKey: process.env.OPENAI_API_KEY,
  });

  const modelWithTools = model.bindTools(allTools);

  // Tool executor map
  const toolMap: Record<string, (typeof allTools)[0]> = {};
  for (const t of allTools) {
    toolMap[t.name] = t;
  }

  const messages: BaseMessage[] = [
    new HumanMessage(`${SYSTEM_PROMPT}\n\nPlease research the company: **${companyName}**\n\nConduct thorough research using all available tools and then provide your complete investment report in the specified JSON format.`)
  ];

  let step = 0;
  const MAX_STEPS = 20;

  yield { type: "thinking", content: `Starting investment research on **${companyName}**...`, step };

  while (step < MAX_STEPS) {
    step++;

    try {
      // Call the model
      const response = await modelWithTools.invoke(messages);
      messages.push(response as AIMessage);

      // Check if the model wants to call tools
      const toolCalls = (response as AIMessage).tool_calls;

      if (toolCalls && toolCalls.length > 0) {
        // Execute each tool call
        for (const toolCall of toolCalls) {
          const toolName = toolCall.name;
          const toolArgs = toolCall.args;

          yield {
            type: "tool_call",
            content: `Researching: **${formatToolName(toolName)}**`,
            toolName,
            step,
          };

          try {
            const toolFn = toolMap[toolName];
            if (!toolFn) {
              throw new Error(`Unknown tool: ${toolName}`);
            }

            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const result = await toolFn.invoke(toolArgs as any);
            const resultStr = typeof result === "string" ? result : JSON.stringify(result);

            yield {
              type: "tool_result",
              content: resultStr.slice(0, 500) + (resultStr.length > 500 ? "..." : ""),
              toolName,
              step,
            };

            messages.push(
              new ToolMessage({
                content: resultStr,
                tool_call_id: toolCall.id || `tool_${step}`,
                name: toolName,
              })
            );
          } catch (err) {
            const errMsg = err instanceof Error ? err.message : String(err);
            yield { type: "error", content: `Tool error: ${errMsg}`, toolName, step };
            messages.push(
              new ToolMessage({
                content: `Error executing tool: ${errMsg}`,
                tool_call_id: toolCall.id || `tool_${step}`,
                name: toolName,
              })
            );
          }
        }
      } else {
        // Model gave a final response (no more tool calls)
        const finalContent = typeof response.content === "string"
          ? response.content
          : JSON.stringify(response.content);

        // Try to extract JSON report from the response
        const jsonMatch = finalContent.match(/```json\n?([\s\S]*?)\n?```/);
        if (jsonMatch) {
          yield { type: "report", content: jsonMatch[1], step };
        } else {
          // Try to find raw JSON
          const rawJsonMatch = finalContent.match(/\{[\s\S]*"verdict"[\s\S]*\}/);
          if (rawJsonMatch) {
            yield { type: "report", content: rawJsonMatch[0], step };
          } else {
            yield { type: "report", content: finalContent, step };
          }
        }
        yield { type: "complete", content: "Research complete", step };
        return;
      }
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : String(err);
      yield { type: "error", content: `Agent error: ${errMsg}`, step };
      return;
    }
  }

  yield { type: "error", content: "Max steps reached without completing research", step };
}

function formatToolName(name: string): string {
  const names: Record<string, string> = {
    company_overview: "Company Overview & Business Model",
    financial_research: "Financial Performance & Metrics",
    market_analysis: "Market Size & Competitive Landscape",
    news_sentiment: "Latest News & Sentiment",
    leadership_research: "Leadership & Team",
    risk_assessment: "Risk Assessment",
  };
  return names[name] || name;
}

// Build the LangGraph state machine (used for structured workflow)
export function buildAgentGraph() {
  const model = new ChatOpenAI({
    modelName: process.env.OPENAI_MODEL || "gpt-4o",
    temperature: 0,
  });

  const modelWithTools = model.bindTools(allTools);

  // Node: call the model
  async function callModel(state: typeof AgentState.State) {
    const response = await modelWithTools.invoke(state.messages);
    return { messages: [response] };
  }

  // Node: execute tools
  async function executeTools(state: typeof AgentState.State) {
    const lastMessage = state.messages[state.messages.length - 1] as AIMessage;
    const toolCalls = lastMessage.tool_calls || [];
    const toolMessages: ToolMessage[] = [];

    const toolMap: Record<string, (typeof allTools)[0]> = {};
    for (const t of allTools) {
      toolMap[t.name] = t;
    }

    for (const tc of toolCalls) {
      const toolFn = toolMap[tc.name];
      if (toolFn) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const result = await toolFn.invoke(tc.args as any);
        toolMessages.push(
          new ToolMessage({
            content: typeof result === "string" ? result : JSON.stringify(result),
            tool_call_id: tc.id || tc.name,
            name: tc.name,
          })
        );
      }
    }
    return { messages: toolMessages };
  }

  // Routing: decide if we need more tool calls or are done
  function shouldContinue(state: typeof AgentState.State): "tools" | typeof END {
    const lastMessage = state.messages[state.messages.length - 1] as AIMessage;
    if (lastMessage.tool_calls && lastMessage.tool_calls.length > 0) {
      return "tools";
    }
    return END;
  }

  const graph = new StateGraph(AgentState)
    .addNode("agent", callModel)
    .addNode("tools", executeTools)
    .addEdge("__start__", "agent")
    .addConditionalEdges("agent", shouldContinue, { tools: "tools", [END]: END })
    .addEdge("tools", "agent");

  return graph.compile();
}
