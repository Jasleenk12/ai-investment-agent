"use client";
import { useEffect, useRef } from "react";
import styles from "./AgentThinking.module.css";

interface AgentEvent {
  type: "tool_call" | "tool_result" | "thinking" | "report" | "error" | "complete";
  content: string;
  toolName?: string;
  step?: number;
}

interface AgentThinkingProps {
  company: string;
  events: AgentEvent[];
  isLoading: boolean;
}

const TOOL_ICONS: Record<string, string> = {
  company_overview: "🏢",
  financial_research: "📊",
  market_analysis: "🌐",
  news_sentiment: "📰",
  leadership_research: "👥",
  risk_assessment: "⚠️",
};

const TOOL_COLORS: Record<string, string> = {
  company_overview: "#3b82f6",
  financial_research: "#10b981",
  market_analysis: "#a855f7",
  news_sentiment: "#f59e0b",
  leadership_research: "#22d3ee",
  risk_assessment: "#ef4444",
};

export default function AgentThinking({ company, events, isLoading }: AgentThinkingProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [events]);

  const completedTools = events.filter((e) => e.type === "tool_call").map((e) => e.toolName || "");
  const totalTools = 6;
  const progress = Math.min((completedTools.length / totalTools) * 100, 95);

  return (
    <div className={styles.container}>
      {/* Header bar */}
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <div className={styles.pulsingDot} />
          <span className={styles.headerTitle}>
            Researching <strong>{company}</strong>
          </span>
        </div>
        <div className={styles.headerRight}>
          <span className={styles.stepCount}>{completedTools.length}/{totalTools} tools used</span>
        </div>
      </div>

      {/* Progress bar */}
      <div className={styles.progressBar}>
        <div
          className={styles.progressFill}
          style={{ width: `${isLoading ? progress : 100}%` }}
        />
      </div>

      {/* Research checklist */}
      <div className={styles.checklist}>
        {[
          { key: "company_overview", label: "Company Overview" },
          { key: "financial_research", label: "Financial Research" },
          { key: "market_analysis", label: "Market Analysis" },
          { key: "news_sentiment", label: "News & Sentiment" },
          { key: "leadership_research", label: "Leadership Research" },
          { key: "risk_assessment", label: "Risk Assessment" },
        ].map((item) => {
          const isActive = events.some(
            (e) => e.type === "tool_call" && e.toolName === item.key
          );
          const isCurrentlyRunning =
            isLoading &&
            events.length > 0 &&
            events[events.length - 1].toolName === item.key &&
            events[events.length - 1].type === "tool_call";

          return (
            <div
              key={item.key}
              className={`${styles.checkItem} ${isActive ? styles.checkItemDone : ""} ${isCurrentlyRunning ? styles.checkItemActive : ""}`}
            >
              <div
                className={styles.checkIcon}
                style={{ borderColor: isActive ? TOOL_COLORS[item.key] : undefined }}
              >
                {isCurrentlyRunning ? (
                  <span className={styles.miniSpinner} />
                ) : isActive ? (
                  <span style={{ color: TOOL_COLORS[item.key] }}>✓</span>
                ) : (
                  <span className={styles.emptyCheck} />
                )}
              </div>
              <span className={styles.checkLabel}>
                {TOOL_ICONS[item.key]} {item.label}
              </span>
            </div>
          );
        })}
      </div>

      {/* Live event log */}
      <div className={styles.log}>
        <div className={styles.logHeader}>
          <span>Agent Log</span>
          <div className={styles.liveIndicator}>
            <span className={styles.liveDot} />
            LIVE
          </div>
        </div>
        <div className={styles.logEntries}>
          {events.map((event, idx) => (
            <div
              key={idx}
              className={`${styles.logEntry} ${styles[`logEntry_${event.type}`]} animate-fade-in`}
            >
              <span className={styles.logIcon}>{getEventIcon(event)}</span>
              <div className={styles.logContent}>
                <span className={styles.logType}>{getEventLabel(event)}</span>
                <span className={styles.logText}>{formatContent(event.content)}</span>
              </div>
            </div>
          ))}
          {isLoading && (
            <div className={styles.logEntry}>
              <span className={styles.logIcon}>
                <span className={styles.thinkingDots}>
                  <span />
                  <span />
                  <span />
                </span>
              </span>
              <span className={styles.logText} style={{ color: "var(--text-muted)", fontStyle: "italic" }}>
                Agent is thinking...
              </span>
            </div>
          )}
          <div ref={bottomRef} />
        </div>
      </div>
    </div>
  );
}

function getEventIcon(event: AgentEvent): string {
  switch (event.type) {
    case "thinking": return "💭";
    case "tool_call": return TOOL_ICONS[event.toolName || ""] || "🔧";
    case "tool_result": return "📄";
    case "error": return "❌";
    case "complete": return "✅";
    default: return "•";
  }
}

function getEventLabel(event: AgentEvent): string {
  switch (event.type) {
    case "thinking": return "Thinking";
    case "tool_call": return "Using Tool";
    case "tool_result": return "Got Data";
    case "error": return "Error";
    case "complete": return "Done";
    default: return "";
  }
}

function formatContent(content: string): string {
  return content.replace(/\*\*(.*?)\*\*/g, "$1").slice(0, 200) + (content.length > 200 ? "..." : "");
}
