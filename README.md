# AI Investment Research Agent

> **InsideAI / Atlan AI Labs — Take-Home Assignment**

An autonomous AI agent that researches companies and delivers data-driven **INVEST** or **PASS** investment verdicts.

---

## Overview

This agent takes a company name, conducts multi-step autonomous research using 6 specialized tools, and produces a comprehensive investment report with:

- 📊 Financial performance analysis
- 🌐 Market opportunity & TAM sizing
- ⚔️ Competitive landscape mapping
- 👥 Leadership & team evaluation
- 📰 News sentiment analysis
- ⚠️ Risk assessment (critical / moderate / low)
- 🎯 INVEST / PASS verdict with confidence score (0–100%)

---

## Tech Stack

| Component | Technology |
|-----------|------------|
| Frontend | Next.js 14 (App Router) + Vanilla CSS |
| Backend | Next.js API Routes (Node.js) |
| Agent Framework | LangChain.js + LangGraph |
| LLM | OpenAI GPT-4o |
| Web Search | Tavily Search API |
| Streaming | Server-Sent Events (SSE) |

---

## How to Run

### 1. Prerequisites

- Node.js 18+
- OpenAI API key → [platform.openai.com](https://platform.openai.com)
- Tavily API key → [tavily.com](https://tavily.com) (free tier available)

### 2. Set up environment variables

```bash
cp .env.local.example .env.local
```

Edit `.env.local` and add your keys:

```env
OPENAI_API_KEY=sk-your-key-here
TAVILY_API_KEY=tvly-your-key-here
```

### 3. Install dependencies

```bash
npm install
```

### 4. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Architecture

```
User Input (Company Name)
        ↓
Next.js Frontend (React + Streaming)
        ↓ POST /api/research (SSE)
Next.js API Route
        ↓
LangGraph ReAct Agent
  ├── Tool 1: company_overview        → General overview & business model
  ├── Tool 2: financial_research      → Revenue, growth, valuation
  ├── Tool 3: market_analysis         → TAM, market share, competition
  ├── Tool 4: news_sentiment          → Latest news & sentiment
  ├── Tool 5: leadership_research     → Team & founder background
  └── Tool 6: risk_assessment         → Risks & regulatory concerns
        ↓
GPT-4o Synthesis (ReAct reasoning loop)
        ↓
Structured JSON Investment Report
  ├── INVEST / PASS verdict
  ├── Confidence score (0-100%)
  ├── Section scores (1-10 each)
  └── Actionable insights
```

---

## How It Works

1. **User enters a company name** on the homepage
2. The frontend sends a `POST /api/research` request
3. The Next.js API route initializes a **LangGraph ReAct agent** powered by GPT-4o
4. The agent autonomously calls all 6 research tools (via Tavily web search)
5. Events are **streamed in real-time** via Server-Sent Events
6. The frontend shows live progress: which tools are running, a log of results
7. After all tools complete, GPT-4o synthesizes findings into a structured JSON report
8. The report is rendered with tabs: Overview, Analysis, and Risks

---

## Key Decisions & Trade-offs

### Why LangGraph over a simple LangChain chain?
LangGraph provides proper state management and conditional edge routing. The `shouldContinue` function cleanly decides whether to keep calling tools or finalize the response — this maps naturally to the ReAct (Reasoning + Acting) pattern.

### Why SSE instead of WebSockets?
SSE is simpler for one-way streaming (server → client) and works natively with Next.js API routes without additional infrastructure. It's also Vercel-compatible.

### Why Tavily over SerpAPI?
Tavily's API returns pre-processed, LLM-optimized summaries which reduce token usage. It also includes an `answer` field that provides a quick summary before the raw results.

### Why separate tools instead of one big search?
Using 6 specialized tools with different search queries produces much higher-quality research than one generic search. Each tool is tuned to find specific information (financials, risks, etc.).

### What I'd improve with more time
- Add memory/caching so the same company isn't re-researched every time
- Add a PDF export of the report
- Add real financial data from APIs like Alpha Vantage or Yahoo Finance
- Add a comparison mode to evaluate multiple companies side by side
- Deploy to Vercel with a shareable report URL per company

---

## Example Companies to Test

- **Stripe** — Payments infrastructure
- **Notion** — Productivity SaaS
- **Figma** — Design tools (post-Adobe acquisition)
- **Databricks** — Data & AI platform
- **Mistral AI** — European AI startup
- **Canva** — Design for everyone

---

## Project Structure

```
ai-investment-agent/
├── app/
│   ├── page.tsx                 # Main UI with state management
│   ├── layout.tsx               # Root layout + SEO metadata
│   ├── globals.css              # Design system (dark theme, animations)
│   └── api/research/route.ts   # SSE streaming API endpoint
├── lib/
│   ├── agent.ts                 # LangGraph agent + runInvestmentAgent()
│   └── tools.ts                 # 6 Tavily-powered research tools
├── components/
│   ├── ResearchForm.tsx         # Company input + how-it-works
│   ├── AgentThinking.tsx        # Live progress + event log
│   └── InvestmentReport.tsx    # Structured report with tabs
└── .env.local.example
```
