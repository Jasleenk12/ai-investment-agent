"use client";
import { useState } from "react";
import styles from "./InvestmentReport.module.css";

interface InvestmentReport {
  company: string;
  verdict: "INVEST" | "PASS";
  confidence: number;
  summary: string;
  business_model: string;
  financials: {
    score: number;
    highlights: string[];
    concerns: string[];
  };
  market_opportunity: {
    score: number;
    tam: string;
    highlights: string[];
    concerns: string[];
  };
  competition: {
    score: number;
    main_competitors: string[];
    competitive_advantage: string;
    concerns: string[];
  };
  team: {
    score: number;
    highlights: string[];
    concerns: string[];
  };
  risks: {
    critical: string[];
    moderate: string[];
    low: string[];
  };
  sentiment: {
    score: number;
    recent_developments: string[];
  };
  investment_thesis: string;
  pass_rationale: string;
  comparable_companies: string[];
  key_metrics_to_watch: string[];
}

interface InvestmentReportProps {
  reportJson: string;
  company: string;
  onReset: () => void;
}

function ScoreBar({ score }: { score: number }) {
  const color = score >= 7 ? "#10b981" : score >= 5 ? "#f59e0b" : "#ef4444";
  return (
    <div className={styles.scoreBar}>
      <div
        className={styles.scoreFill}
        style={{ width: `${score * 10}%`, background: color }}
      />
    </div>
  );
}

function ScoreBadge({ score }: { score: number }) {
  const cls = score >= 7 ? styles.scoreBadgeHigh : score >= 5 ? styles.scoreBadgeMid : styles.scoreBadgeLow;
  return <span className={`${styles.scoreBadge} ${cls}`}>{score}/10</span>;
}

export default function InvestmentReport({ reportJson, company, onReset }: InvestmentReportProps) {
  const [activeTab, setActiveTab] = useState<"overview" | "details" | "risks">("overview");
  let report: InvestmentReport | null = null;
  let parseError = "";

  try {
    report = JSON.parse(reportJson);
  } catch {
    // Try to extract JSON from text
    const match = reportJson.match(/\{[\s\S]+\}/);
    if (match) {
      try {
        report = JSON.parse(match[0]);
      } catch (e) {
        parseError = "Could not parse the investment report JSON. Raw output shown below.";
      }
    } else {
      parseError = "Could not parse the investment report JSON. Raw output shown below.";
    }
  }

  if (parseError || !report) {
    return (
      <div className={styles.container}>
        <div className={styles.errorCard}>
          <div className={styles.errorIcon}>⚠️</div>
          <h3 className={styles.errorTitle}>Report Parse Error</h3>
          <p className={styles.errorMsg}>{parseError}</p>
          <pre className={styles.rawOutput}>{reportJson}</pre>
          <button className={styles.resetBtn} onClick={onReset}>← New Research</button>
        </div>
      </div>
    );
  }

  const isInvest = report.verdict === "INVEST";
  const overallScore = Math.round(
    (report.financials.score + report.market_opportunity.score + report.competition.score + report.team.score + report.sentiment.score) / 5
  );

  return (
    <div className={`${styles.container} animate-scale-in`}>
      {/* Verdict Hero */}
      <div className={`${styles.verdictHero} ${isInvest ? styles.verdictInvest : styles.verdictPass}`}>
        {/* Background glow */}
        <div className={styles.heroGlow} />

        <div className={styles.heroContent}>
          <div className={styles.heroLeft}>
            <div className={styles.companyBadge}>{company}</div>
            <div className={`${styles.verdictBadge} ${isInvest ? styles.verdictBadgeInvest : styles.verdictBadgePass}`}>
              <span className={styles.verdictIcon}>{isInvest ? "🚀" : "🛑"}</span>
              <span className={styles.verdictText}>{report.verdict}</span>
            </div>
            <p className={styles.summaryText}>{report.summary}</p>
          </div>

          <div className={styles.heroRight}>
            {/* Confidence gauge */}
            <div className={styles.gaugeWrapper}>
              <svg className={styles.gauge} viewBox="0 0 120 120" width="140" height="140">
                <circle cx="60" cy="60" r="50" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="8"/>
                <circle
                  cx="60" cy="60" r="50"
                  fill="none"
                  stroke={isInvest ? "#10b981" : "#ef4444"}
                  strokeWidth="8"
                  strokeDasharray={`${(report.confidence / 100) * 314} 314`}
                  strokeLinecap="round"
                  transform="rotate(-90 60 60)"
                  style={{ filter: `drop-shadow(0 0 8px ${isInvest ? "#10b981" : "#ef4444"})` }}
                />
                <text x="60" y="55" textAnchor="middle" fill="white" fontSize="26" fontWeight="800">
                  {report.confidence}
                </text>
                <text x="60" y="72" textAnchor="middle" fill="rgba(255,255,255,0.6)" fontSize="11">
                  % confidence
                </text>
              </svg>
            </div>

            {/* Score summary */}
            <div className={styles.scoreSummary}>
              <div className={styles.overallScore}>
                <span className={styles.overallNum}>{overallScore}</span>
                <span className={styles.overallLabel}>/10 overall</span>
              </div>
              <div className={styles.miniScores}>
                {[
                  { label: "Financials", score: report.financials.score },
                  { label: "Market", score: report.market_opportunity.score },
                  { label: "Team", score: report.team.score },
                ].map((s) => (
                  <div key={s.label} className={styles.miniScore}>
                    <span className={styles.miniLabel}>{s.label}</span>
                    <ScoreBar score={s.score} />
                    <span className={styles.miniNum}>{s.score}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Business model strip */}
        <div className={styles.businessStrip}>
          <span className={styles.businessLabel}>Business Model:</span>
          <span className={styles.businessText}>{report.business_model}</span>
        </div>
      </div>

      {/* Tabs */}
      <div className={styles.tabs}>
        {(["overview", "details", "risks"] as const).map((tab) => (
          <button
            key={tab}
            id={`tab-${tab}`}
            className={`${styles.tab} ${activeTab === tab ? styles.tabActive : ""}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab === "overview" && "📋 Overview"}
            {tab === "details" && "📊 Analysis"}
            {tab === "risks" && "⚠️ Risks & More"}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className={styles.tabContent} key={activeTab}>

        {activeTab === "overview" && (
          <div className={styles.grid}>
            {/* Investment thesis or pass rationale */}
            <div className={`${styles.fullWidth} ${styles.thesisCard} ${isInvest ? styles.thesisInvest : styles.thesisPass}`}>
              <div className={styles.thesisHeader}>
                <span>{isInvest ? "🎯 Investment Thesis" : "🚫 Pass Rationale"}</span>
              </div>
              <p className={styles.thesisText}>
                {isInvest ? report.investment_thesis : report.pass_rationale}
              </p>
            </div>

            {/* Comparable companies */}
            {report.comparable_companies?.length > 0 && (
              <div className={styles.card}>
                <h3 className={styles.cardTitle}>🔗 Comparable Companies</h3>
                <div className={styles.tagList}>
                  {report.comparable_companies.map((c, i) => (
                    <span key={i} className="tag tag-blue">{c}</span>
                  ))}
                </div>
              </div>
            )}

            {/* Key metrics to watch */}
            {report.key_metrics_to_watch?.length > 0 && (
              <div className={styles.card}>
                <h3 className={styles.cardTitle}>📈 Key Metrics to Watch</h3>
                <ul className={styles.list}>
                  {report.key_metrics_to_watch.map((m, i) => (
                    <li key={i} className={styles.listItem}>
                      <span className={styles.listBullet}>→</span>
                      {m}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Recent developments */}
            {report.sentiment?.recent_developments?.length > 0 && (
              <div className={`${styles.card} ${styles.fullWidth}`}>
                <div className={styles.cardTitleRow}>
                  <h3 className={styles.cardTitle}>📰 Recent Developments</h3>
                  <ScoreBadge score={report.sentiment.score} />
                </div>
                <ScoreBar score={report.sentiment.score} />
                <div style={{ marginTop: "16px" }}>
                  {report.sentiment.recent_developments.map((d, i) => (
                    <div key={i} className={styles.devItem}>
                      <span className={styles.devDot} />
                      {d}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === "details" && (
          <div className={styles.grid}>
            {/* Financials */}
            <div className={styles.card}>
              <div className={styles.cardTitleRow}>
                <h3 className={styles.cardTitle}>💰 Financial Performance</h3>
                <ScoreBadge score={report.financials.score} />
              </div>
              <ScoreBar score={report.financials.score} />
              <div className={styles.twoCol}>
                <div>
                  <div className={styles.colHeader}>✅ Highlights</div>
                  <ul className={styles.list}>
                    {report.financials.highlights?.map((h, i) => (
                      <li key={i} className={`${styles.listItem} ${styles.listPositive}`}>{h}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <div className={styles.colHeader}>⚠️ Concerns</div>
                  <ul className={styles.list}>
                    {report.financials.concerns?.map((c, i) => (
                      <li key={i} className={`${styles.listItem} ${styles.listNegative}`}>{c}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* Market Opportunity */}
            <div className={styles.card}>
              <div className={styles.cardTitleRow}>
                <h3 className={styles.cardTitle}>🌐 Market Opportunity</h3>
                <ScoreBadge score={report.market_opportunity.score} />
              </div>
              <ScoreBar score={report.market_opportunity.score} />
              {report.market_opportunity.tam && (
                <div className={styles.tamBadge}>
                  <span className={styles.tamLabel}>Estimated TAM</span>
                  <span className={styles.tamValue}>{report.market_opportunity.tam}</span>
                </div>
              )}
              <div className={styles.twoCol}>
                <div>
                  <div className={styles.colHeader}>✅ Opportunities</div>
                  <ul className={styles.list}>
                    {report.market_opportunity.highlights?.map((h, i) => (
                      <li key={i} className={`${styles.listItem} ${styles.listPositive}`}>{h}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <div className={styles.colHeader}>⚠️ Concerns</div>
                  <ul className={styles.list}>
                    {report.market_opportunity.concerns?.map((c, i) => (
                      <li key={i} className={`${styles.listItem} ${styles.listNegative}`}>{c}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* Competition */}
            <div className={styles.card}>
              <div className={styles.cardTitleRow}>
                <h3 className={styles.cardTitle}>⚔️ Competitive Landscape</h3>
                <ScoreBadge score={report.competition.score} />
              </div>
              <ScoreBar score={report.competition.score} />
              {report.competition.main_competitors?.length > 0 && (
                <div className={styles.competitorList}>
                  <div className={styles.colHeader}>Main Competitors</div>
                  <div className={styles.tagList}>
                    {report.competition.main_competitors.map((c, i) => (
                      <span key={i} className="tag tag-purple">{c}</span>
                    ))}
                  </div>
                </div>
              )}
              {report.competition.competitive_advantage && (
                <div className={styles.moatBox}>
                  <div className={styles.moatLabel}>🛡️ Competitive Moat</div>
                  <div className={styles.moatText}>{report.competition.competitive_advantage}</div>
                </div>
              )}
              {report.competition.concerns?.length > 0 && (
                <div>
                  <div className={styles.colHeader} style={{ marginTop: "12px" }}>⚠️ Threats</div>
                  <ul className={styles.list}>
                    {report.competition.concerns.map((c, i) => (
                      <li key={i} className={`${styles.listItem} ${styles.listNegative}`}>{c}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Team */}
            <div className={styles.card}>
              <div className={styles.cardTitleRow}>
                <h3 className={styles.cardTitle}>👥 Leadership & Team</h3>
                <ScoreBadge score={report.team.score} />
              </div>
              <ScoreBar score={report.team.score} />
              <div className={styles.twoCol}>
                <div>
                  <div className={styles.colHeader}>✅ Strengths</div>
                  <ul className={styles.list}>
                    {report.team.highlights?.map((h, i) => (
                      <li key={i} className={`${styles.listItem} ${styles.listPositive}`}>{h}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <div className={styles.colHeader}>⚠️ Concerns</div>
                  <ul className={styles.list}>
                    {report.team.concerns?.map((c, i) => (
                      <li key={i} className={`${styles.listItem} ${styles.listNegative}`}>{c}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "risks" && (
          <div className={styles.grid}>
            {/* Critical Risks */}
            {report.risks?.critical?.length > 0 && (
              <div className={`${styles.card} ${styles.riskCardCritical}`}>
                <h3 className={styles.cardTitle}>🔴 Critical Risks</h3>
                <ul className={styles.list}>
                  {report.risks.critical.map((r, i) => (
                    <li key={i} className={`${styles.listItem} ${styles.listCritical}`}>
                      <span className={styles.riskBullet}>●</span>{r}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Moderate Risks */}
            {report.risks?.moderate?.length > 0 && (
              <div className={`${styles.card} ${styles.riskCardModerate}`}>
                <h3 className={styles.cardTitle}>🟡 Moderate Risks</h3>
                <ul className={styles.list}>
                  {report.risks.moderate.map((r, i) => (
                    <li key={i} className={`${styles.listItem} ${styles.listWarning}`}>
                      <span className={styles.riskBullet}>●</span>{r}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Low Risks */}
            {report.risks?.low?.length > 0 && (
              <div className={`${styles.card} ${styles.riskCardLow}`}>
                <h3 className={styles.cardTitle}>🟢 Low / Manageable Risks</h3>
                <ul className={styles.list}>
                  {report.risks.low.map((r, i) => (
                    <li key={i} className={`${styles.listItem} ${styles.listLow}`}>
                      <span className={styles.riskBullet}>●</span>{r}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer actions */}
      <div className={styles.footer}>
        <div className={styles.footerNote}>
          <span>⚡</span>
          <span>Report generated by AI Investment Research Agent — For informational purposes only, not financial advice.</span>
        </div>
        <button
          id="new-research-btn"
          className={styles.resetBtn}
          onClick={onReset}
        >
          ← Research Another Company
        </button>
      </div>
    </div>
  );
}
