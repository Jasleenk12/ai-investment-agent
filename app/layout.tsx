import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI Investment Research Agent | InsideAI",
  description:
    "An AI-powered investment research agent that analyzes companies and delivers data-driven INVEST or PASS verdicts using LangChain, LangGraph, and GPT-4o.",
  keywords: ["AI", "investment", "research", "agent", "LangChain", "LangGraph", "venture capital"],
  authors: [{ name: "InsideAI / Atlan AI Labs" }],
  openGraph: {
    title: "AI Investment Research Agent",
    description: "Autonomous AI agent for investment due diligence",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body style={{ position: "relative", zIndex: 1 }}>{children}</body>
    </html>
  );
}
