import { DynamicStructuredTool } from "@langchain/core/tools";
import { z } from "zod";

// Helper to call Tavily API directly
async function tavilySearch(query: string, searchDepth: "basic" | "advanced" = "basic"): Promise<string> {
  const apiKey = process.env.TAVILY_API_KEY;
  if (!apiKey) {
    return `[Tavily API key not configured. Please set TAVILY_API_KEY. Query was: "${query}"]`;
  }

  try {
    const response = await fetch("https://api.tavily.com/search", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        api_key: apiKey,
        query,
        search_depth: searchDepth,
        include_answer: true,
        max_results: 5,
      }),
    });

    if (!response.ok) {
      return `Search failed: ${response.status} ${response.statusText}`;
    }

    const data = await response.json();
    const results = data.results
      ?.slice(0, 5)
      .map((r: { title: string; content: string; url: string }) => `**${r.title}**\n${r.content}\nSource: ${r.url}`)
      .join("\n\n---\n\n");

    return data.answer
      ? `Summary: ${data.answer}\n\nDetailed Results:\n${results || "No detailed results."}`
      : results || "No results found.";
  } catch (err) {
    return `Search error: ${err instanceof Error ? err.message : String(err)}`;
  }
}

// Tool 1: General company overview research
export const companyOverviewTool = new DynamicStructuredTool({
  name: "company_overview",
  description:
    "Research the company's general overview, business model, products/services, and key metrics. Use this first to understand what the company does.",
  schema: z.object({
    company_name: z.string().describe("The name of the company to research"),
  }),
  func: async ({ company_name }: { company_name: string }) => {
    const query = `${company_name} company overview business model revenue funding 2024 2025`;
    return await tavilySearch(query, "advanced");
  },
});

// Tool 2: Financial research
export const financialResearchTool = new DynamicStructuredTool({
  name: "financial_research",
  description:
    "Research the company's financial performance including revenue, growth rates, profitability, burn rate, and valuation.",
  schema: z.object({
    company_name: z.string().describe("The name of the company to research"),
  }),
  func: async ({ company_name }: { company_name: string }) => {
    const query = `${company_name} financial performance revenue growth profit loss valuation 2024 2025 annual report`;
    return await tavilySearch(query, "advanced");
  },
});

// Tool 3: Market & competitive analysis
export const marketAnalysisTool = new DynamicStructuredTool({
  name: "market_analysis",
  description:
    "Analyze the company's market position, competitors, total addressable market (TAM), and competitive advantages.",
  schema: z.object({
    company_name: z.string().describe("The name of the company"),
    industry: z.string().describe("The industry or sector the company operates in"),
  }),
  func: async ({ company_name, industry }: { company_name: string; industry: string }) => {
    const query = `${company_name} competitors market share ${industry} industry analysis TAM market size 2024`;
    return await tavilySearch(query, "advanced");
  },
});

// Tool 4: Recent news and sentiment
export const newsSentimentTool = new DynamicStructuredTool({
  name: "news_sentiment",
  description:
    "Get the latest news and public sentiment about the company including recent developments, controversies, or positive milestones.",
  schema: z.object({
    company_name: z.string().describe("The name of the company"),
  }),
  func: async ({ company_name }: { company_name: string }) => {
    const query = `${company_name} latest news 2025 product launch partnership controversy layoffs expansion`;
    return await tavilySearch(query, "basic");
  },
});

// Tool 5: Leadership & team research
export const leadershipResearchTool = new DynamicStructuredTool({
  name: "leadership_research",
  description:
    "Research the founding team, CEO, and key leadership members including their background, experience, and track record.",
  schema: z.object({
    company_name: z.string().describe("The name of the company"),
  }),
  func: async ({ company_name }: { company_name: string }) => {
    const query = `${company_name} CEO founders leadership team background experience track record`;
    return await tavilySearch(query, "basic");
  },
});

// Tool 6: Risk assessment
export const riskAssessmentTool = new DynamicStructuredTool({
  name: "risk_assessment",
  description:
    "Identify risks, regulatory challenges, legal issues, and industry-specific threats facing the company.",
  schema: z.object({
    company_name: z.string().describe("The name of the company"),
    sector: z.string().describe("The sector/industry of the company"),
  }),
  func: async ({ company_name, sector }: { company_name: string; sector: string }) => {
    const query = `${company_name} risks challenges regulatory issues lawsuits ${sector} industry risks 2024 2025`;
    return await tavilySearch(query, "basic");
  },
});

export const allTools = [
  companyOverviewTool,
  financialResearchTool,
  marketAnalysisTool,
  newsSentimentTool,
  leadershipResearchTool,
  riskAssessmentTool,
];
