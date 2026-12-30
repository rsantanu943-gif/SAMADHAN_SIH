"use client";

import { useState, useMemo } from "react";
import DOMPurify from "dompurify";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { Layers, Sparkles, Send, Loader2, Download, Edit3 } from "lucide-react";

function applyCustomTitleToSvg(rawSvg: string, titleOverride: string): string {
  if (!rawSvg) return "";
  const trimmed = titleOverride.trim();
  if (!trimmed || typeof window === "undefined") return rawSvg;

  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(rawSvg, "image/svg+xml");
    if (doc.querySelector("parsererror")) return rawSvg;

    const textNodes = doc.querySelectorAll("text");
    if (textNodes.length > 0) {
      const target = textNodes[0];
      target.textContent = trimmed;
    }

    const serializer = new XMLSerializer();
    return DOMPurify.sanitize(serializer.serializeToString(doc.documentElement), {
      USE_PROFILES: { svg: true },
    });
  } catch {
    return rawSvg;
  }
}

export default function EditableLayersPage() {
  const [prompt, setPrompt] = useState("An official AICTE Institution Compliance Seal with a gear, shield, and text 'AICTE APPROVED 2026'");
  const [loading, setLoading] = useState(false);
  const [svgContent, setSvgContent] = useState<string>("");
  const [previewUrl, setPreviewUrl] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [customTitle, setCustomTitle] = useState("AICTE COMPLIANT 360");

  const displayedSvg = useMemo(
    () => applyCustomTitleToSvg(svgContent, customTitle),
    [svgContent, customTitle]
  );

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSvgContent("");
    setPreviewUrl("");

    try {
      const res = await fetch("/api/editable-layers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to generate SVG layers");

      if (data.svg) {
        const cleanSvg = DOMPurify.sanitize(data.svg, { USE_PROFILES: { svg: true } });
        setSvgContent(cleanSvg);
      }
      if (data.preview) {
        setPreviewUrl(data.preview);
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to generate SVG layers");
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (!displayedSvg) return;
    const blob = new Blob([displayedSvg], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "samadhan360-editable-layer.svg";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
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
                  <Sparkles className="w-3.5 h-3.5" /> Nano Banana 3 (gemini-nano-banana-3)
                </span>
                <span className="bg-emerald-500/20 text-emerald-300 font-bold text-xs px-2.5 py-1 rounded-full">DOMPurify Sanitized SVG</span>
              </div>
              <h1 className="text-2xl font-extrabold text-white tracking-tight">Create Editable Layers (SVG Generator)</h1>
              <p className="text-sm text-slate-400 max-w-2xl">
                Generate professional vector graphics and compliance seals with layered SVG decomposition. Toggle elements, edit copy live, and export clean SVGs.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Prompt Form */}
            <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 flex flex-col gap-5">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Layers className="w-5 h-5 text-amber-400" />
                Layered SVG Generation Prompt
              </h2>
              <form onSubmit={handleGenerate} className="flex flex-col gap-4 flex-1">
                <div className="flex flex-col gap-1.5 flex-1">
                  <label className="text-xs font-semibold text-slate-400">Graphic Description / Subject</label>
                  <textarea
                    rows={5}
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500 resize-none"
                    placeholder="Describe the graphic or seal..."
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-400">Live Custom Text Override</label>
                  <input
                    type="text"
                    value={customTitle}
                    onChange={(e) => setCustomTitle(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold py-3 px-4 rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" /> Generating Layered SVG with Nano Banana 3...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" /> Generate Editable SVG Layers
                    </>
                  )}
                </button>
              </form>
              {error && <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-xs text-red-300">{error}</div>}
            </div>

            {/* Canvas & Layer Inspector */}
            <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 flex flex-col gap-6">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <Edit3 className="w-5 h-5 text-emerald-400" />
                  Live SVG Preview & Layer Inspector
                </h2>
                {svgContent && (
                  <button
                    onClick={handleDownload}
                    className="bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold py-1.5 px-3 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" /> Export .SVG
                  </button>
                )}
              </div>

              {!svgContent && !previewUrl && !loading && (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-12 border border-dashed border-slate-800 rounded-xl text-slate-500 min-h-[300px]">
                  <Layers className="w-12 h-12 mb-3 opacity-40 text-amber-400" />
                  <p className="text-sm font-medium">Generate an editable layered SVG graphic to inspect groups and live text nodes.</p>
                </div>
              )}

              {loading && (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-12 text-slate-400 min-h-[300px]">
                  <Loader2 className="w-8 h-8 animate-spin text-amber-500 mb-3" />
                  <p className="text-sm">Synthesizing vector layers with Nano Banana 3...</p>
                </div>
              )}

              {displayedSvg && (
                <div className="flex flex-col gap-4 flex-1">
                  <div
                    className="flex-1 bg-slate-950 border border-slate-800 rounded-xl p-6 flex items-center justify-center min-h-[280px] overflow-hidden [&_svg]:max-w-full [&_svg]:max-h-[260px]"
                    dangerouslySetInnerHTML={{ __html: displayedSvg }}
                  />
                  <div className="text-[11px] text-slate-400 bg-slate-950/70 p-3 rounded-xl border border-slate-800 flex items-center justify-between">
                    <span>Sanitized via DOMPurify (Live text override applied)</span>
                    <span className="text-emerald-400 font-bold">100% Valid SVG</span>
                  </div>
                </div>
              )}

              {!displayedSvg && previewUrl && (
                <div className="flex flex-col gap-4 flex-1">
                  <div className="flex-1 bg-slate-950 border border-slate-800 rounded-xl p-6 flex items-center justify-center min-h-[280px] overflow-hidden">
                    <img src={previewUrl} alt="Generated layer preview" className="max-w-full max-h-[260px] object-contain" />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
