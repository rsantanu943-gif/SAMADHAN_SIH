"use client";

import { useState } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { CheckCircle2, AlertTriangle, Sparkles, Send, Loader2, ShieldCheck, BarChart2, Layers } from "lucide-react";

export default function DecisionsPage() {
  const [inputText, setInputText] = useState(
    "Institution ID: AICTE-IND-9921 (Apex Technical Institute). Complaint: Unauthorized intake expansion in B.Tech Computer Science by 120 seats without prior Council approval, violating Chapter IV of Approval Process Handbook 2024-2027. Students demand immediate refund of extra fees."
  );
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const handleRunDecision = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch("/api/decisions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: inputText,
          questions: {
            is_serious_violation: {
              type: "noul",
              instructions: "Does this complaint represent a severe unauthorized intake or regulatory breach?",
              criteria: {
                true_description: "Severe violation of AICTE norms affecting student admissions or infrastructure.",
                false_description: "Minor administrative grievance or procedural misunderstanding.",
              },
            },
            target_department: {
              type: "choice",
              instructions: "Which AICTE bureau should investigate this case?",
              criteria: {
                approval_bureau: "Approval Bureau for intake and affiliation verifications.",
                regulation_bureau: "Regulation Bureau for penal actions and standing scrutiny.",
                pgrc: "Public Grievance Redressal Cell for general student complaints.",
                legal_cell: "Legal Cell for statutory arbitration.",
              },
            },
            penalty_severity: {
              type: "score",
              instructions: "Rate the appropriate severity level for institutional penalty on a 4-level rubric.",
              criteria: [
                "Level 1: Warning and compliance notice.",
                "Level 2: Reduction in intake by 50% for next academic year.",
                "Level 3: Suspension of admissions and financial penalty.",
                "Level 4: Complete withdrawal of AICTE approval and institution blacklisting.",
              ],
            },
          },
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to evaluate");
      setResult(data.answers);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen bg-slate-950 text-slate-100 overflow-hidden font-sans">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <Header />

        <div className="p-8 max-w-6xl mx-auto w-full space-y-8">
          {/* Hero Banner */}
          <div className="bg-gradient-to-r from-amber-500/10 via-slate-900 to-slate-900 border border-amber-500/20 rounded-2xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="bg-amber-500/20 text-amber-300 font-bold text-xs px-2.5 py-1 rounded-full border border-amber-500/30 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" /> Gemini Decision 2 (ai.decisions.create)
                </span>
                <span className="bg-emerald-500/20 text-emerald-300 font-bold text-xs px-2.5 py-1 rounded-full">Zero Token Overhead</span>
              </div>
              <h1 className="text-2xl font-extrabold text-white tracking-tight">Sort, Score & Decide Engine</h1>
              <p className="text-sm text-slate-400 max-w-2xl">
                Calibrated yes/no probabilities, multi-class bureau routing, and rubric severity scoring for AICTE institution complaints using the Gemini Decisions API.
              </p>
            </div>
          </div>

          {/* Input & Evaluation Form */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 flex flex-col gap-4">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-amber-400" />
                Institution Complaint Case Payload
              </h2>
              <form onSubmit={handleRunDecision} className="flex flex-col gap-4 flex-1">
                <div className="flex flex-col gap-1.5 flex-1">
                  <label className="text-xs font-semibold text-slate-400">Case Text / Institution Report</label>
                  <textarea
                    rows={8}
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500 resize-none"
                    placeholder="Enter institution compliance grievance or complaint text..."
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold py-3 px-4 rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" /> Evaluating with Gemini Decision 2...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" /> Run Calibrated Decision Engine
                    </>
                  )}
                </button>
              </form>
              {error && <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-xs text-red-300">{error}</div>}
            </div>

            {/* Results Display */}
            <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 flex flex-col gap-6">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <BarChart2 className="w-5 h-5 text-emerald-400" />
                Calibrated Evaluation Results
              </h2>

              {!result && !loading && (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-8 border border-dashed border-slate-800 rounded-xl text-slate-500">
                  <Sparkles className="w-10 h-10 mb-2 opacity-40 text-amber-400" />
                  <p className="text-sm font-medium">Run the decision engine to view calibrated yes/no probabilities, bureau routing, and rubric scores.</p>
                </div>
              )}

              {loading && (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-8 text-slate-400">
                  <Loader2 className="w-8 h-8 animate-spin text-amber-500 mb-3" />
                  <p className="text-sm">Evaluating criteria across decision dimensions...</p>
                </div>
              )}

              {result && (
                <div className="flex flex-col gap-5 overflow-y-auto max-h-[500px] pr-2">
                  {/* 1. Noul Answer */}
                  {result.is_serious_violation && (
                    <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-300">Severe Violation Check (`noul`)</span>
                        <span className="text-xs font-mono bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded">
                          Confidence: {(result.is_serious_violation.confidence * 100).toFixed(1)}%
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="flex-1 bg-slate-900 rounded-full h-3 overflow-hidden border border-slate-800">
                          <div
                            className="bg-amber-500 h-full rounded-full transition-all duration-500"
                            style={{ width: `${(result.is_serious_violation.noul * 100).toFixed(1)}%` }}
                          />
                        </div>
                        <span className="text-sm font-extrabold text-amber-400 font-mono">
                          {(result.is_serious_violation.noul * 100).toFixed(1)}% Yes
                        </span>
                      </div>
                    </div>
                  )}

                  {/* 2. Choice Answer */}
                  {result.target_department && (
                    <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-300">Bureau Routing (`choice`)</span>
                        <span className="text-xs font-mono bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded capitalize">
                          Selected: {result.target_department.choice.replace("_", " ")}
                        </span>
                      </div>
                      <div className="space-y-1.5 pt-1">
                        {Object.entries(result.target_department.probabilities || {}).map(([key, prob]: [string, any]) => (
                          <div key={key} className="flex items-center justify-between text-xs">
                            <span className="text-slate-400 capitalize">{key.replace("_", " ")}</span>
                            <span className="font-mono text-slate-200">{(prob * 100).toFixed(1)}%</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* 3. Score Answer */}
                  {result.penalty_severity && (
                    <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-300">Penalty Rubric Score (`score`)</span>
                        <span className="text-xs font-mono bg-indigo-500/20 text-indigo-300 px-2 py-0.5 rounded">
                          Expected Index: {result.penalty_severity.score.toFixed(2)}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 italic">
                        {result.penalty_severity.legend?.[Math.round(result.penalty_severity.score)] || "Rubric level evaluated."}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
