"use client";
import { useState, useCallback } from "react";
import ResearchForm from "@/components/ResearchForm";
import AgentThinking from "@/components/AgentThinking";
import InvestmentReport from "@/components/InvestmentReport";

interface AgentEvent {
  type: "tool_call" | "tool_result" | "thinking" | "report" | "error" | "complete";
  content: string;
  toolName?: string;
  step?: number;
}

type AppState = "idle" | "researching" | "done" | "error";

export default function Home() {
  const [appState, setAppState] = useState<AppState>("idle");
  const [company, setCompany] = useState("");
  const [events, setEvents] = useState<AgentEvent[]>([]);
  const [report, setReport] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleResearch = useCallback(async (companyName: string) => {
    setCompany(companyName);
    setEvents([]);
    setReport(null);
    setErrorMessage(null);
    setAppState("researching");

    try {
      const response = await fetch("/api/research", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ company: companyName }),
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({ error: "Unknown error" }));
        setErrorMessage(err.error || `HTTP ${response.status}`);
        setAppState("error");
        return;
      }

      if (!response.body) {
        setErrorMessage("No response body from server");
        setAppState("error");
        return;
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const data = line.slice(6).trim();
            if (!data) continue;

            try {
              const event: AgentEvent = JSON.parse(data);

              if (event.type === "report") {
                setReport(event.content);
                setAppState("done");
              } else if (event.type === "error") {
                setErrorMessage(event.content);
                setAppState("error");
              } else if (event.type === "complete") {
                if (appState !== "done") setAppState("done");
              } else {
                setEvents((prev) => [...prev, event]);
              }
            } catch {
              // ignore non-JSON lines
            }
          }
        }
      }
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : "Network error occurred";
      setErrorMessage(errMsg);
      setAppState("error");
    }
  }, [appState]);

  const handleReset = useCallback(() => {
    setAppState("idle");
    setCompany("");
    setEvents([]);
    setReport(null);
    setErrorMessage(null);
  }, []);

  return (
    <main style={{ minHeight: "100vh", position: "relative", zIndex: 1 }}>
      {/* Show form only when idle */}
      {appState === "idle" && (
        <ResearchForm onSubmit={handleResearch} isLoading={false} />
      )}

      {/* Show thinking + form disabled when researching */}
      {appState === "researching" && (
        <>
          <ResearchForm onSubmit={handleResearch} isLoading={true} />
          <AgentThinking
            company={company}
            events={events}
            isLoading={true}
          />
        </>
      )}

      {/* Show report when done */}
      {appState === "done" && report && (
        <>
          {/* Compact header with company name */}
          <div style={{
            maxWidth: "900px",
            margin: "0 auto",
            padding: "32px 20px 20px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            position: "relative",
            zIndex: 1,
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <div style={{
                width: "36px",
                height: "36px",
                background: "linear-gradient(135deg, rgba(59,130,246,0.2), rgba(168,85,247,0.2))",
                border: "1px solid rgba(59,130,246,0.3)",
                borderRadius: "10px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "18px",
              }}>📊</div>
              <div>
                <div style={{ fontSize: "12px", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.5px" }}>Research Complete</div>
                <div style={{ fontSize: "16px", fontWeight: 700, color: "var(--text-primary)" }}>Investment Report: {company}</div>
              </div>
            </div>
            <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
              <span style={{
                padding: "4px 12px",
                background: "rgba(16,185,129,0.1)",
                border: "1px solid rgba(16,185,129,0.2)",
                borderRadius: "20px",
                fontSize: "12px",
                color: "var(--accent-green-bright)",
                fontWeight: 600,
              }}>✓ {events.filter(e => e.type === "tool_call").length} Tools Used</span>
            </div>
          </div>
          <AgentThinking
            company={company}
            events={events}
            isLoading={false}
          />
          <div style={{ height: "20px" }} />
          <InvestmentReport
            reportJson={report}
            company={company}
            onReset={handleReset}
          />
        </>
      )}

      {/* Error state */}
      {appState === "error" && (
        <div style={{
          maxWidth: "700px",
          margin: "60px auto",
          padding: "0 20px",
          position: "relative",
          zIndex: 1,
        }}>
          <div style={{
            background: "var(--bg-card)",
            border: "1px solid rgba(239,68,68,0.3)",
            borderRadius: "16px",
            padding: "40px",
            textAlign: "center",
          }}>
            <div style={{ fontSize: "48px", marginBottom: "16px" }}>⚠️</div>
            <h2 style={{ fontSize: "22px", fontWeight: 700, marginBottom: "12px", color: "var(--text-primary)" }}>
              Research Failed
            </h2>
            <p style={{ color: "var(--text-secondary)", marginBottom: "8px", fontSize: "14px" }}>
              {errorMessage}
            </p>
            {errorMessage?.includes("OPENAI_API_KEY") && (
              <div style={{
                marginTop: "20px",
                padding: "16px",
                background: "rgba(245,158,11,0.08)",
                border: "1px solid rgba(245,158,11,0.2)",
                borderRadius: "10px",
                fontSize: "13px",
                color: "#fbbf24",
                textAlign: "left",
                lineHeight: "1.7",
              }}>
                <strong>Setup Required:</strong> Create a <code style={{ background: "rgba(0,0,0,0.3)", padding: "1px 6px", borderRadius: "4px" }}>.env.local</code> file with:
                <br /><br />
                <code style={{ background: "rgba(0,0,0,0.3)", padding: "8px 12px", borderRadius: "6px", display: "block", fontFamily: "JetBrains Mono, monospace" }}>
                  OPENAI_API_KEY=sk-...<br />
                  TAVILY_API_KEY=tvly-...
                </code>
              </div>
            )}
            <div style={{ marginTop: "24px", display: "flex", gap: "12px", justifyContent: "center" }}>
              <button
                onClick={() => handleResearch(company)}
                style={{
                  padding: "10px 20px",
                  background: "rgba(59,130,246,0.1)",
                  border: "1px solid rgba(59,130,246,0.3)",
                  borderRadius: "10px",
                  color: "var(--accent-blue-bright)",
                  fontFamily: "Inter, sans-serif",
                  fontSize: "14px",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Retry
              </button>
              <button
                id="error-reset-btn"
                onClick={handleReset}
                style={{
                  padding: "10px 20px",
                  background: "transparent",
                  border: "1px solid var(--border-primary)",
                  borderRadius: "10px",
                  color: "var(--text-secondary)",
                  fontFamily: "Inter, sans-serif",
                  fontSize: "14px",
                  cursor: "pointer",
                }}
              >
                ← Start Over
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
