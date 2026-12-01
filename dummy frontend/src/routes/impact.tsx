import { createFileRoute, Link } from "@tanstack/react-router";
import React, { useState, useMemo } from "react";
import {
  ShieldCheck,
  CheckCircle2,
  ExternalLink,
  Search,
  Download,
  Award,
} from "lucide-react";
import { CivicStore, ImpactLedgerEntry } from "../lib/store";
import { toast } from "sonner";
import { DashboardNav } from "../components/DashboardNav";
import { useLanguage } from "../context/LanguageContext";
import { Footer } from "../components/Footer";
import { EDITORIAL_CASE_STUDIES, handleImageError } from "../lib/media";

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

function ImpactLedgerPage() {
  const { lang } = useLanguage();
  const [entries] = useState<ImpactLedgerEntry[]>(CivicStore.getImpactLedger());
  const [search, setSearch] = useState("");
  const [selectedDistrict, setSelectedDistrict] = useState("ALL");

  const districts = useMemo(() => {
    const list = Array.from(new Set(entries.map((e) => e.district))).filter(Boolean);
    return ["ALL", ...list.sort()];
  }, [entries]);

  const filteredEntries = useMemo(() => {
    return entries.filter((e) => {
      const matchesDistrict = selectedDistrict === "ALL" || e.district === selectedDistrict;
      const query = search.toLowerCase().trim();
      const matchesQuery =
        query === "" ||
        e.title.toLowerCase().includes(query) ||
        e.partnerUniversity.toLowerCase().includes(query) ||
        e.verifiedBy.toLowerCase().includes(query) ||
        e.district.toLowerCase().includes(query);
      return matchesDistrict && matchesQuery;
    });
  }, [entries, selectedDistrict, search]);

  const totalBeneficiaries = useMemo(() => {
    return entries.reduce((acc, curr) => acc + (curr.beneficiaries || 0), 0);
  }, [entries]);

  const handleExportCSV = () => {
    const headers = "ID,ChallengeID,Title,District,Domain,University,Baseline,Outcome,Beneficiaries,VerifiedBy,Date\n";
    const rows = entries
      .map(
        (e) =>
          `"${e.id}","${e.challengeId}","${e.title}","${e.district}","${e.domain}","${e.partnerUniversity}","${e.baselineMetric}","${e.outcomeMetric}","${e.beneficiaries}","${e.verifiedBy}","${e.verificationDate}"`
      )
      .join("\n");
    const blob = new Blob([headers + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `CivicSolve_Impact_Ledger_${new Date().toISOString().split("T")[0]}.csv`;
    link.click();
    toast.success("Impact ledger exported as CSV");
  };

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
                    ? "कॉलेज इंजीनियरिंग टीमों द्वारा पूरे किए गए ज़मीनी समाधान। प्रत्येक कार्य का गाँव में भौतिक परीक्षण व अधिकारियों द्वारा सत्यापन किया गया है।"
                    : "Publicly audited rural engineering outcomes deployed by Madhya Pradesh colleges and certified by District Engineers."}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-2xl border border-white/15 bg-white/10 p-4 text-left">
                  <div className="text-[11px] uppercase tracking-wider text-stone-300 font-bold">
                    {lang === "hi" ? "सत्यापित कार्य" : "Interventions"}
                  </div>
                  <div className="font-editorial text-3xl text-[#F4A261] mt-1">{entries.length}</div>
                </div>
                <div className="rounded-2xl border border-white/15 bg-white/10 p-4 text-left">
                  <div className="text-[11px] uppercase tracking-wider text-stone-300 font-bold">
                    {lang === "hi" ? "लाभान्वित" : "Beneficiaries"}
                  </div>
                  <div className="font-editorial text-3xl text-white mt-1">
                    {totalBeneficiaries.toLocaleString("en-IN")}
                  </div>
                </div>
                <div className="rounded-2xl border border-white/15 bg-white/10 p-4 text-left">
                  <div className="text-[11px] uppercase tracking-wider text-stone-300 font-bold">
                    {lang === "hi" ? "सत्यापन" : "Field Audit"}
                  </div>
                  <div className="font-editorial text-3xl text-emerald-300 mt-1">100%</div>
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
                      ? "शीर्षक, कॉलेज, ज़िला या अधिकारी खोजें..."
                      : "Search ledger by title, university, district, or officer..."
                  }
                  className="w-full rounded-xl border border-[#DDD8CE] bg-[#F9F8F6] pl-10 pr-4 py-2.5 text-sm outline-none focus:border-[#1B4332]"
                />
              </div>

              <select
                value={selectedDistrict}
                onChange={(e) => setSelectedDistrict(e.target.value)}
                className="rounded-xl border border-[#DDD8CE] bg-[#F9F8F6] px-3.5 py-2.5 text-sm font-semibold cursor-pointer outline-none"
              >
                <option value="ALL">All Districts</option>
                {districts
                  .filter((d) => d !== "ALL")
                  .map((d) => (
                    <option key={d} value={d}>
                      {d} District
                    </option>
                  ))}
              </select>

              <button
                type="button"
                onClick={handleExportCSV}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#143326] text-white text-xs font-bold transition cursor-pointer shrink-0"
              >
                <Download className="h-4 w-4 text-[#F4A261]" />
                <span>Export CSV</span>
              </button>
            </div>
          </div>
        </section>

        {/* Plan India-style Editorial Highlights */}
        <section className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 pt-10 space-y-6">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-[#D97706]" />
            <h2 className="font-editorial text-2xl uppercase text-[#1B4332]">
              {lang === "hi" ? "प्रमुख प्रमाणित सफलता गाथाएँ" : "Featured Audited Case Studies"}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {EDITORIAL_CASE_STUDIES.map((story) => (
              <article
                key={story.id}
                className="group relative h-80 rounded-2xl overflow-hidden shadow-md border border-[#E5E1D8]"
              >
                <img
                  src={story.afterImage}
                  alt={story.titleEn}
                  onError={(e) => handleImageError(e, story.tagEn)}
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="editorial-photo-overlay absolute inset-0" />
                <div className="relative z-10 h-full p-5 flex flex-col justify-between text-white">
                  <span className="self-start px-2.5 py-1 rounded bg-[#F4A261] text-[#143326] text-[10px] font-bold uppercase tracking-wider">
                    {lang === "hi" ? story.tagHi : story.tagEn}
                  </span>
                  <div className="space-y-2">
                    <h3 className="font-editorial text-xl leading-tight">
                      {lang === "hi" ? story.titleHi : story.titleEn}
                    </h3>
                    <div className="flex items-center justify-between text-xs pt-1">
                      <span className="text-emerald-200 font-semibold">{story.studentTeam}</span>
                      <Link
                        to="/challenges/$id"
                        params={{ id: String(story.challengeId) }}
                        className="px-2.5 py-1 rounded bg-white text-[#143326] font-bold text-[11px]"
                      >
                        Read →
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Detailed Quantitative Ledger Cards */}
        <section className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 py-10 pb-20 space-y-6">
          <div className="text-xs text-stone-500 font-mono">
            Displaying {filteredEntries.length} verified audit records
          </div>

          <div className="space-y-6">
            {filteredEntries.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-[#E5E1D8] bg-white p-6 shadow-sm space-y-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#E5E1D8]">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-mono text-stone-500">
                      <span>Record #{item.id}</span>
                      <span>·</span>
                      <span className="font-bold text-[#1B4332]">{item.district} District</span>
                    </div>
                    <h3 className="font-editorial text-2xl text-stone-950 mt-1">{item.title}</h3>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-[#1B4332] text-white">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#F4A261]" />
                      <span>Audited & Certified</span>
                    </span>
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

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="rounded-xl border border-[#E5E1D8] bg-[#F9F8F6] p-4 space-y-1">
                    <span className="font-mono text-[10px] uppercase text-stone-500 block">
                      Baseline Condition (Before)
                    </span>
                    <p className="text-sm text-stone-800">{item.baselineMetric}</p>
                  </div>

                  <div className="rounded-xl border border-[#1B4332]/25 bg-[#1B4332]/5 p-4 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] uppercase text-[#1B4332] font-bold">
                        Measured Outcome (After)
                      </span>
                      <span className="font-mono text-xs font-bold text-[#143326] bg-[#F4A261] px-2 py-0.5 rounded">
                        {item.improvementPercentage}
                      </span>
                    </div>
                    <p className="text-sm font-bold text-stone-950">{item.outcomeMetric}</p>
                  </div>
                </div>

                {(item.photoBefore || item.photoAfter) && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {item.photoBefore && (
                      <div className="rounded-xl overflow-hidden border border-[#E5E1D8] relative aspect-video bg-stone-100">
                        <img
                          src={item.photoBefore}
                          alt="Before"
                          onError={(e) => handleImageError(e, "Baseline Condition")}
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute bottom-2 left-2 bg-black/75 text-white text-[11px] font-bold px-2.5 py-1 rounded">
                          Before Intervention
                        </span>
                      </div>
                    )}
                    {item.photoAfter && (
                      <div className="rounded-xl overflow-hidden border border-[#E5E1D8] relative aspect-video bg-stone-100">
                        <img
                          src={item.photoAfter}
                          alt="After"
                          onError={(e) => handleImageError(e, "Deployed Solution")}
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute bottom-2 left-2 bg-[#1B4332] text-[#F4A261] text-[11px] font-bold px-2.5 py-1 rounded">
                          After College Lab Solution ✓
                        </span>
                      </div>
                    )}
                  </div>
                )}

                <div className="pt-4 border-t border-[#E5E1D8] grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div>
                    <span className="font-mono text-[10px] uppercase text-stone-500 block">Lead Lab</span>
                    <span className="font-bold text-stone-900">{item.partnerUniversity}</span>
                  </div>
                  <div>
                    <span className="font-mono text-[10px] uppercase text-stone-500 block">Certified By</span>
                    <span className="font-bold text-stone-900">{item.verifiedBy}</span>
                  </div>
                  <div>
                    <span className="font-mono text-[10px] uppercase text-stone-500 block">Beneficiaries</span>
                    <span className="font-bold text-[#1B4332] font-mono">
                      {item.verificationDate} · {item.beneficiaries.toLocaleString("en-IN")} citizens
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default ImpactLedgerPage;
