"use client";
import { useState, FormEvent } from "react";
import styles from "./ResearchForm.module.css";

interface ResearchFormProps {
  onSubmit: (company: string) => void;
  isLoading: boolean;
}

const EXAMPLE_COMPANIES = ["Stripe", "Notion", "Figma", "Databricks", "Canva", "Mistral AI"];

export default function ResearchForm({ onSubmit, isLoading }: ResearchFormProps) {
  const [company, setCompany] = useState("");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (company.trim() && !isLoading) {
      onSubmit(company.trim());
    }
  };

  return (
    <div className={styles.container}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.logoRow}>
          <div className={styles.logoIcon}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
              <path d="M12 2L2 7l10 5 10-5-10-5z" stroke="url(#grad1)" strokeWidth="1.5" strokeLinejoin="round"/>
              <path d="M2 17l10 5 10-5" stroke="url(#grad1)" strokeWidth="1.5" strokeLinejoin="round"/>
              <path d="M2 12l10 5 10-5" stroke="url(#grad1)" strokeWidth="1.5" strokeLinejoin="round"/>
              <defs>
                <linearGradient id="grad1" x1="2" y1="2" x2="22" y2="22">
                  <stop stopColor="#3b82f6"/>
                  <stop offset="1" stopColor="#a855f7"/>
                </linearGradient>
              </defs>
            </svg>
          </div>
          <span className={styles.logoText}>InsideAI Research</span>
          <span className={styles.betaBadge}>BETA</span>
        </div>
        <h1 className={styles.title}>
          AI Investment
          <span className={styles.titleGradient}> Research Agent</span>
        </h1>
        <p className={styles.subtitle}>
          Enter any company name and our autonomous AI agent will conduct comprehensive due diligence —
          researching financials, market position, competition, team, and risks — before delivering a
          data-driven <strong>INVEST</strong> or <strong>PASS</strong> verdict.
        </p>

        {/* Capability pills */}
        <div className={styles.pills}>
          {[
            { icon: "🔍", label: "Web Research" },
            { icon: "📊", label: "Financial Analysis" },
            { icon: "⚔️", label: "Competitor Analysis" },
            { icon: "🧠", label: "GPT-4o Reasoning" },
            { icon: "⚡", label: "Live Streaming" },
          ].map((pill) => (
            <span key={pill.label} className={styles.pill}>
              {pill.icon} {pill.label}
            </span>
          ))}
        </div>
      </div>

      {/* Search form */}
      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.inputWrapper}>
          <div className={styles.inputIcon}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="2" y="3" width="20" height="14" rx="2"/>
              <path d="M8 21h8m-4-4v4"/>
            </svg>
          </div>
          <input
            id="company-input"
            type="text"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="Enter company name (e.g. Stripe, Notion, Figma...)"
            className={styles.input}
            disabled={isLoading}
            autoComplete="off"
            autoFocus
          />
          {company && !isLoading && (
            <button
              type="button"
              className={styles.clearBtn}
              onClick={() => setCompany("")}
              aria-label="Clear input"
            >
              ✕
            </button>
          )}
        </div>

        <button
          id="analyze-btn"
          type="submit"
          disabled={!company.trim() || isLoading}
          className={`${styles.submitBtn} btn-glow`}
        >
          {isLoading ? (
            <>
              <span className={styles.spinner} />
              Researching...
            </>
          ) : (
            <>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
              </svg>
              Analyze Company
            </>
          )}
        </button>
      </form>

      {/* Example companies */}
      {!isLoading && (
        <div className={styles.examples}>
          <span className={styles.examplesLabel}>Try:</span>
          {EXAMPLE_COMPANIES.map((c) => (
            <button
              key={c}
              className={styles.exampleChip}
              onClick={() => {
                setCompany(c);
                onSubmit(c);
              }}
            >
              {c}
            </button>
          ))}
        </div>
      )}

      {/* How it works */}
      <div className={styles.howItWorks}>
        <div className={styles.howTitle}>How the agent works</div>
        <div className={styles.steps}>
          {[
            { num: "1", label: "Company Overview", desc: "Business model & products" },
            { num: "2", label: "Financial Research", desc: "Revenue, growth & valuation" },
            { num: "3", label: "Market Analysis", desc: "TAM, position & competitors" },
            { num: "4", label: "News Sentiment", desc: "Latest developments" },
            { num: "5", label: "Team Research", desc: "Leadership track record" },
            { num: "6", label: "Risk Assessment", desc: "Threats & challenges" },
          ].map((step) => (
            <div key={step.num} className={styles.step}>
              <div className={styles.stepNum}>{step.num}</div>
              <div className={styles.stepInfo}>
                <div className={styles.stepLabel}>{step.label}</div>
                <div className={styles.stepDesc}>{step.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
