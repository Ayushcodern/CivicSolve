import { createFileRoute, Link } from "@tanstack/react-router";
import React, { useState, useMemo, useEffect, useCallback } from "react";
import {
  ShieldCheck,
  CheckCircle2,
  ExternalLink,
  Search,
  Download,
  AlertTriangle,
  RefreshCw,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { api } from "../lib/api";
import { apiErrorMessage } from "../lib/data";
import { DashboardNav } from "../components/DashboardNav";
import { useLanguage } from "../context/LanguageContext";
import { Footer } from "../components/Footer";

export const Route = createFileRoute("/impact")({
  head: () => ({
    meta: [
      { title: "Public Impact Ledger — CivicSolve" },
      {
        name: "description",
        content:
          "Publicly verifiable audit ledger of completed university and industry engineering interventions across Madhya Pradesh.",
      },
    ],
  }),
  component: ImpactLedgerPage,
});

interface LedgerMetric {
  metricId: number;
  projectId: number;
  metricName: string;
  beforeValue: number | null;
  afterValue: number | null;
  unit: string | null;
  percentageChange: number | null;
  verifiedAt: string | null;
}

interface LedgerProject {
  projectId: number;
  challengeId: number;
  challengeTitle: string;
  domain: string | null;
  district: string | null;
  institutionId: number | null;
  institutionName: string | null;
  stage: string | null;
  startDate: string | null;
  endDate: string | null;
  metrics: LedgerMetric[];
}

function fmtNum(n: number | null | undefined): string {
  if (n === null || n === undefined || Number.isNaN(Number(n))) return "—";
  return Number(n).toLocaleString("en-IN", { maximumFractionDigits: 2 });
}

function fmtPct(n: number | null | undefined): string | null {
  if (n === null || n === undefined || Number.isNaN(Number(n))) return null;
  const v = Number(n);
  return `${v > 0 ? "+" : ""}${v.toFixed(1)}%`;
}

function fmtDate(d: string | null | undefined): string {
  if (!d) return "—";
  const dt = new Date(d);
  return Number.isNaN(dt.getTime()) ? d : dt.toISOString().slice(0, 10);
}

function ImpactLedgerPage() {
  const { lang } = useLanguage();
  const [entries, setEntries] = useState<LedgerProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [selectedDistrict, setSelectedDistrict] = useState("ALL");

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get("/impact/ledger");
      const raw: unknown = res.data;
      const list: LedgerProject[] = Array.isArray(raw)
        ? (raw as LedgerProject[]).map((p) => ({ ...p, metrics: Array.isArray(p.metrics) ? p.metrics : [] }))
        : [];
      setEntries(list);
    } catch (err) {
      setError(
        apiErrorMessage(
          err,
          lang === "hi" ? "प्रभाव लेजर लोड नहीं हो सका।" : "Could not load the impact ledger."
        )
      );
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const districts = useMemo(() => {
    const list = Array.from(
      new Set(entries.map((e) => e.district).filter((d): d is string => Boolean(d)))
    );
    return list.sort();
  }, [entries]);

  const filteredEntries = useMemo(() => {
    const query = search.toLowerCase().trim();
    return entries.filter((e) => {
      const matchesDistrict = selectedDistrict === "ALL" || e.district === selectedDistrict;
      const matchesQuery =
        query === "" ||
        (e.challengeTitle ?? "").toLowerCase().includes(query) ||
        (e.institutionName ?? "").toLowerCase().includes(query) ||
        (e.district ?? "").toLowerCase().includes(query) ||
        (e.domain ?? "").toLowerCase().includes(query);
      return matchesDistrict && matchesQuery;
    });
  }, [entries, selectedDistrict, search]);

  const avgImprovement = useMemo(() => {
    const vals = entries
      .flatMap((e) => e.metrics)
      .map((m) => m.percentageChange)
      .filter((v): v is number => typeof v === "number" && !Number.isNaN(v));
    if (vals.length === 0) return null;
    return vals.reduce((a, b) => a + b, 0) / vals.length;
  }, [entries]);

  const handleExportCSV = () => {
    const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const headers =
      "ProjectID,ChallengeID,Title,District,Domain,Institution,Stage,StartDate,EndDate,Metric,Before,After,Unit,PercentChange,VerifiedAt\n";
    const rows = entries
      .flatMap((e) => {
        const base = [
          e.projectId,
          e.challengeId,
          e.challengeTitle,
          e.district,
          e.domain,
          e.institutionName,
          e.stage,
          e.startDate,
          e.endDate,
        ];
        if (e.metrics.length === 0) return [[...base, "", "", "", "", "", ""]];
        return e.metrics.map((m) => [
          ...base,
          m.metricName,
          m.beforeValue,
          m.afterValue,
          m.unit,
          m.percentageChange,
          m.verifiedAt,
        ]);
      })
      .map((cols) => cols.map(esc).join(","))
      .join("\n");
    const blob = new Blob([headers + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `CivicSolve_Impact_Ledger_${new Date().toISOString().split("T")[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success("Impact ledger exported as CSV");
  };

  const emptyTitle = lang === "hi" ? "अभी तक कोई सत्यापित प्रभाव नहीं" : "No verified impact yet";
  const emptyBody =
    lang === "hi"
      ? "जैसे ही कोई परियोजना पूरी होकर सत्यापित होगी, वह यहाँ दिखाई देगी।"
      : "Completed and verified projects will appear here.";

  return (
    <div className="min-h-screen bg-[#F9F8F6] text-stone-900 font-sans antialiased flex flex-col">
      <DashboardNav />

      <main className="flex-1">
        {/* Editorial Forest Green Header */}
        <section className="bg-[#1B4332] text-white border-b border-white/10 py-12">
          <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 space-y-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
              <div className="max-w-2xl space-y-2.5">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-[#F4A261] text-xs font-bold uppercase tracking-widest">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>{lang === "hi" ? "सत्यापित ज़मीनी समाधान" : "Field-Audited Deployments"}</span>
                </div>
                <h1 className="font-editorial text-4xl sm:text-5xl uppercase tracking-tight">
                  {lang === "hi" ? "सत्यापित समाधान व असर प्रदर्शनी" : "Verified Impact Showcase & Ledger"}
                </h1>
                <p className="text-sm sm:text-base text-stone-200 leading-relaxed">
                  {lang === "hi"
                    ? "कॉलेज इंजीनियरिंग टीमों द्वारा पूरे किए गए ज़मीनी समाधान। प्रत्येक कार्य के मापे गए परिणाम यहाँ दर्ज हैं।"
                    : "Publicly audited engineering outcomes deployed by Madhya Pradesh colleges, with measured before and after values."}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-2xl border border-white/15 bg-white/10 p-4 text-left">
                  <div className="text-[11px] uppercase tracking-wider text-stone-300 font-bold">
                    {lang === "hi" ? "परियोजनाएँ" : "Projects"}
                  </div>
                  <div className="font-editorial text-3xl text-[#F4A261] mt-1">{loading ? "…" : entries.length}</div>
                </div>
                <div className="rounded-2xl border border-white/15 bg-white/10 p-4 text-left">
                  <div className="text-[11px] uppercase tracking-wider text-stone-300 font-bold">
                    {lang === "hi" ? "ज़िले" : "Districts"}
                  </div>
                  <div className="font-editorial text-3xl text-white mt-1">{loading ? "…" : districts.length}</div>
                </div>
                <div className="rounded-2xl border border-white/15 bg-white/10 p-4 text-left">
                  <div className="text-[11px] uppercase tracking-wider text-stone-300 font-bold">
                    {lang === "hi" ? "औसत सुधार" : "Avg Improvement"}
                  </div>
                  <div className="font-editorial text-3xl text-emerald-300 mt-1">
                    {loading ? "…" : avgImprovement === null ? "—" : (fmtPct(avgImprovement) ?? "—")}
                  </div>
                </div>
              </div>
            </div>

            {/* Search & Export Bar */}
            <div className="bg-white rounded-2xl p-3 flex flex-col md:flex-row items-stretch md:items-center gap-3 text-stone-900 shadow-lg">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={
                    lang === "hi"
                      ? "शीर्षक, संस्थान, ज़िला या क्षेत्र खोजें..."
                      : "Search ledger by title, institution, district, or domain..."
                  }
                  className="w-full rounded-xl border border-[#DDD8CE] bg-[#F9F8F6] pl-10 pr-4 py-2.5 text-sm outline-none focus:border-[#1B4332]"
                />
              </div>

              <select
                value={selectedDistrict}
                onChange={(e) => setSelectedDistrict(e.target.value)}
                className="rounded-xl border border-[#DDD8CE] bg-[#F9F8F6] px-3.5 py-2.5 text-sm font-semibold cursor-pointer outline-none"
              >
                <option value="ALL">{lang === "hi" ? "सभी ज़िले" : "All Districts"}</option>
                {districts.map((d) => (
                  <option key={d} value={d}>
                    {d} District
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={handleExportCSV}
                disabled={entries.length === 0}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#143326] text-white text-xs font-bold transition cursor-pointer shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Download className="h-4 w-4 text-[#F4A261]" />
                <span>Export CSV</span>
              </button>
            </div>
          </div>
        </section>

        {/* Detailed Quantitative Ledger Cards */}
        <section className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 py-10 pb-20 space-y-6">
          {loading ? (
            <div className="flex items-center justify-center gap-2 py-16 text-sm text-stone-500">
              <Loader2 className="h-5 w-5 animate-spin text-[#1B4332]" />
              <span>{lang === "hi" ? "लोड हो रहा है..." : "Loading impact ledger..."}</span>
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3 text-red-800 text-sm">
                <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
              <button
                type="button"
                onClick={() => void load()}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[#1B4332] text-white text-xs font-bold cursor-pointer"
              >
                <RefreshCw className="h-4 w-4" />
                <span>{lang === "hi" ? "पुनः प्रयास करें" : "Retry"}</span>
              </button>
            </div>
          ) : entries.length === 0 ? (
            <div className="rounded-2xl border border-[#E5E1D8] bg-white p-12 text-center space-y-2">
              <ShieldCheck className="h-8 w-8 text-[#1B4332] mx-auto" />
              <h3 className="font-editorial text-2xl text-[#1B4332]">{emptyTitle}</h3>
              <p className="text-sm text-stone-600">{emptyBody}</p>
            </div>
          ) : (
            <>
              <div className="text-xs text-stone-500 font-mono">
                {lang === "hi"
                  ? `${filteredEntries.length} सत्यापित रिकॉर्ड दिख रहे हैं`
                  : `Displaying ${filteredEntries.length} verified audit records`}
              </div>

              {filteredEntries.length === 0 && (
                <div className="rounded-2xl border border-[#E5E1D8] bg-white p-8 text-center text-sm text-stone-600">
                  {lang === "hi" ? "खोज से कोई रिकॉर्ड मेल नहीं खाता।" : "No records match your search."}
                </div>
              )}

              <div className="space-y-6">
                {filteredEntries.map((item) => (
                  <div
                    key={item.projectId}
                    className="rounded-2xl border border-[#E5E1D8] bg-white p-6 shadow-sm space-y-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#E5E1D8]">
                      <div>
                        <div className="flex items-center gap-2 text-xs font-mono text-stone-500">
                          <span>Project #{item.projectId}</span>
                          {item.district && (
                            <>
                              <span>·</span>
                              <span className="font-bold text-[#1B4332]">{item.district} District</span>
                            </>
                          )}
                          {item.domain && (
                            <>
                              <span>·</span>
                              <span>{item.domain.replace(/_/g, " ")}</span>
                            </>
                          )}
                        </div>
                        <h3 className="font-editorial text-2xl text-stone-950 mt-1">{item.challengeTitle}</h3>
                      </div>

                      <div className="flex items-center gap-2">
                        {item.stage && (
                          <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-[#1B4332] text-white">
                            <CheckCircle2 className="h-3.5 w-3.5 text-[#F4A261]" />
                            <span>{item.stage.replace(/_/g, " ")}</span>
                          </span>
                        )}
                        <Link
                          to="/challenges/$id"
                          params={{ id: String(item.challengeId) }}
                          className="inline-flex items-center gap-1 text-xs font-bold text-[#1B4332] border border-[#E5E1D8] rounded-xl px-3 py-1.5 bg-[#F9F8F6] hover:bg-[#F3F1EC]"
                        >
                          <span>Case Dossier</span>
                          <ExternalLink className="h-3 w-3" />
                        </Link>
                      </div>
                    </div>

                    {item.metrics.length > 0 && (
                      <div className="space-y-3">
                        {item.metrics.map((m) => {
                          const pct = fmtPct(m.percentageChange);
                          const unit = m.unit ? ` ${m.unit}` : "";
                          return (
                            <div key={m.metricId} className="space-y-2">
                              <span className="font-mono text-[10px] uppercase text-stone-500 block">
                                {m.metricName}
                              </span>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="rounded-xl border border-[#E5E1D8] bg-[#F9F8F6] p-4 space-y-1">
                                  <span className="font-mono text-[10px] uppercase text-stone-500 block">
                                    Baseline Condition (Before)
                                  </span>
                                  <p className="text-sm text-stone-800">
                                    {fmtNum(m.beforeValue)}
                                    {unit}
                                  </p>
                                </div>
                                <div className="rounded-xl border border-[#1B4332]/25 bg-[#1B4332]/5 p-4 space-y-1">
                                  <div className="flex items-center justify-between">
                                    <span className="font-mono text-[10px] uppercase text-[#1B4332] font-bold">
                                      Measured Outcome (After)
                                    </span>
                                    {pct && (
                                      <span className="font-mono text-xs font-bold text-[#143326] bg-[#F4A261] px-2 py-0.5 rounded">
                                        {pct}
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-sm font-bold text-stone-950">
                                    {fmtNum(m.afterValue)}
                                    {unit}
                                  </p>
                                  {m.verifiedAt && (
                                    <p className="text-[11px] text-stone-500 font-mono">
                                      Verified {fmtDate(m.verifiedAt)}
                                    </p>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    <div className="pt-4 border-t border-[#E5E1D8] grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                      <div>
                        <span className="font-mono text-[10px] uppercase text-stone-500 block">Lead Lab</span>
                        <span className="font-bold text-stone-900">{item.institutionName ?? "—"}</span>
                      </div>
                      <div>
                        <span className="font-mono text-[10px] uppercase text-stone-500 block">Start</span>
                        <span className="font-bold text-stone-900 font-mono">{fmtDate(item.startDate)}</span>
                      </div>
                      <div>
                        <span className="font-mono text-[10px] uppercase text-stone-500 block">End</span>
                        <span className="font-bold text-stone-900 font-mono">{fmtDate(item.endDate)}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default ImpactLedgerPage;
