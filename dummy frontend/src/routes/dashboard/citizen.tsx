import { createFileRoute, Link } from "@tanstack/react-router";
import React, { useEffect, useState, useMemo } from "react";
import {
  PlusCircle,
  CheckCircle2,
  AlertCircle,
  MapPin,
  Users,
  ChevronRight,
  Loader2,
  Search,
  Sparkles,
  GraduationCap,
  ShieldCheck,
} from "lucide-react";
import { api } from "../../lib/api";
import type { Challenge } from "../../lib/store";
import { fetchChallenges, apiErrorMessage } from "../../lib/data";
import { useAuth } from "../../context/AuthContext";
import { DashboardNav } from "../../components/DashboardNav";
import { useLanguage } from "../../context/LanguageContext";
import { Footer } from "../../components/Footer";
import { ProtectedRoute } from "../../components/ProtectedRoute";
import { getChallengeThumbnail, handleImageError } from "../../lib/media";

export const Route = createFileRoute("/dashboard/citizen")({
  component: CitizenDashboardPage,
});

const STEPS = [
  { key: "SUBMITTED", labelHi: "प्राप्त", labelEn: "Received" },
  { key: "AI_ANALYZED", labelHi: "जाँच में", labelEn: "Being Checked" },
  { key: "MATCHED", labelHi: "कॉलेज को सौंपा", labelEn: "Given to College" },
  { key: "RESOLVED", labelHi: "हल हुआ", labelEn: "Solved" },
];

const STATUS_ORDER: Record<string, number> = {
  SUBMITTED: 0,
  AI_ANALYZED: 1,
  VALIDATED: 1,
  MATCHED: 2,
  IN_PROGRESS: 2,
  RESOLVED: 3,
};

function CitizenDashboardPage() {
  return (
    <ProtectedRoute>
      <CitizenDashboardContent />
    </ProtectedRoute>
  );
}

function CitizenDashboardContent() {
  const { user } = useAuth();
  const { lang } = useLanguage();
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [filter, setFilter] = useState<string>("ALL");
  const [search, setSearch] = useState<string>("");

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    let isMounted = true;
    setLoading(true);

    async function loadMine() {
      try {
        const all = await fetchChallenges();
        if (isMounted) {
          setChallenges(all.filter((c) => c.userId === user!.userId));
          setLoadError(null);
        }
      } catch (err) {
        if (isMounted) {
          setChallenges([]);
          setLoadError(
            apiErrorMessage(err, lang === "hi" ? "आपकी शिकायतें लोड नहीं हो सकीं।" : "Could not load your complaints.")
          );
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadMine();
    return () => {
      isMounted = false;
    };
  }, [user]);

  const filteredChallenges = useMemo(() => {
    return challenges.filter((c) => {
      const matchesSearch =
        c.title.toLowerCase().includes(search.toLowerCase()) ||
        c.district.toLowerCase().includes(search.toLowerCase()) ||
        c.villageOrWard.toLowerCase().includes(search.toLowerCase());

      if (!matchesSearch) return false;
      if (filter === "ALL") return true;
      if (filter === "ACTIVE") return c.status !== "RESOLVED" && c.status !== "REJECTED";
      if (filter === "RESOLVED") return c.status === "RESOLVED";
      if (filter === "MATCHED") return c.status === "MATCHED" || c.status === "IN_PROGRESS";
      return true;
    });
  }, [challenges, filter, search]);

  const matchedCount = challenges.filter(
    (c) => c.status === "MATCHED" || c.status === "IN_PROGRESS" || Boolean(c.matchedUniversity)
  ).length;
  const resolvedCount = challenges.filter((c) => c.status === "RESOLVED").length;

  return (
    <div className="min-h-screen bg-[#F9F8F6] text-stone-900 font-sans antialiased pb-24 flex flex-col">
      <DashboardNav />

      {/* Editorial Forest Green Page Header */}
      <div className="bg-[#1B4332] text-white border-b border-white/10">
        <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 py-8 sm:py-10">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-[#F4A261] text-xs font-bold uppercase tracking-wider">
                <span className="w-2 h-2 rounded-full bg-[#F4A261] pulse-dot" />
                {lang === "hi" ? "मेरा शिकायत ट्रैकर" : "Personal Complaint Tracker"}
              </div>
              <h1 className="font-editorial text-3xl sm:text-4xl uppercase tracking-tight">
                {lang === "hi" ? "मेरी शिकायतें" : "My Complaints"}
              </h1>
              <p className="text-sm text-stone-200">
                {lang === "hi"
                  ? `नमस्ते ${user?.name?.split(" ")[0] || ""}! यहाँ केवल आपके द्वारा दर्ज की गई समस्याओं की लाइव स्थिति दिखाई जा रही है।`
                  : `Hello ${user?.name?.split(" ")[0] || "Citizen"}! Tracking only the civic reports filed from your account.`}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="px-4 py-2.5 rounded-2xl bg-white/10 border border-white/15 text-center min-w-[90px]">
                <div className="font-editorial text-2xl text-white">{challenges.length}</div>
                <div className="text-[10px] uppercase tracking-wider text-stone-300 font-semibold">
                  {lang === "hi" ? "कुल दर्ज" : "My Reports"}
                </div>
              </div>
              <div className="px-4 py-2.5 rounded-2xl bg-white/10 border border-white/15 text-center min-w-[90px]">
                <div className="font-editorial text-2xl text-[#F4A261]">{matchedCount}</div>
                <div className="text-[10px] uppercase tracking-wider text-stone-300 font-semibold">
                  {lang === "hi" ? "कॉलेज को सौंपी" : "Lab Matched"}
                </div>
              </div>
              <div className="px-4 py-2.5 rounded-2xl bg-white/10 border border-white/15 text-center min-w-[90px]">
                <div className="font-editorial text-2xl text-emerald-300">{resolvedCount}</div>
                <div className="text-[10px] uppercase tracking-wider text-stone-300 font-semibold">
                  {lang === "hi" ? "हल हुई" : "Solved"}
                </div>
              </div>

              <Link
                to="/submit"
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-[#F4A261] hover:bg-[#ef9248] text-[#143326] font-bold text-sm shadow-md transition shrink-0"
              >
                <PlusCircle className="w-4 h-4" />
                <span>{lang === "hi" ? "नई समस्या दर्ज करें" : "Report New Problem"}</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 pt-7 flex-1">
        {/* Search & Filter Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder={
                lang === "hi"
                  ? "शीर्षक, गाँव या ज़िले से खोजें..."
                  : "Search your complaints by title or village..."
              }
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-[#E5E1D8] rounded-xl text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-[#1B4332] shadow-2xs"
            />
          </div>

          <div className="flex items-center gap-1 bg-[#F3F1EC] p-1 rounded-xl text-xs font-bold border border-[#E5E1D8]">
            {["ALL", "ACTIVE", "MATCHED", "RESOLVED"].map((item) => (
              <button
                key={item}
                onClick={() => setFilter(item)}
                className={`px-3.5 py-2 rounded-lg transition cursor-pointer ${
                  filter === item
                    ? "bg-[#1B4332] text-white shadow-xs"
                    : "text-stone-600 hover:text-stone-950"
                }`}
              >
                {lang === "hi"
                  ? item === "ALL"
                    ? "सभी"
                    : item === "ACTIVE"
                    ? "सक्रिय"
                    : item === "MATCHED"
                    ? "कॉलेज लैब"
                    : "हल हुई"
                  : item === "ALL"
                  ? "All"
                  : item === "ACTIVE"
                  ? "Active"
                  : item === "MATCHED"
                  ? "Matched"
                  : "Solved"}
              </button>
            ))}
          </div>
        </div>

        {/* Complaint Cards */}
        {loading ? (
          <div className="py-24 text-center space-y-4">
            <Loader2 className="w-8 h-8 text-[#1B4332] animate-spin mx-auto" />
            <p className="text-sm text-stone-600 font-medium">
              {lang === "hi" ? "आपकी शिकायतें लोड हो रही हैं..." : "Loading your complaints..."}
            </p>
          </div>
        ) : loadError ? (
          <div className="py-16 text-center max-w-md mx-auto rounded-2xl border border-rose-200 bg-rose-50 p-6 space-y-3">
            <p className="text-sm font-medium text-rose-800">{loadError}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 rounded-xl bg-[#1B4332] text-white text-xs font-bold cursor-pointer"
            >
              {lang === "hi" ? "पुनः प्रयास करें" : "Retry"}
            </button>
          </div>
        ) : filteredChallenges.length === 0 ? (
          <div className="py-16 text-center max-w-md mx-auto bg-white rounded-3xl border border-[#E5E1D8] p-8 shadow-sm space-y-5">
            <div className="w-16 h-16 rounded-2xl bg-[#F3F1EC] border border-[#E5E1D8] flex items-center justify-center mx-auto">
              <AlertCircle className="w-8 h-8 text-[#1B4332]" />
            </div>
            <div>
              <h3 className="font-editorial text-2xl uppercase text-[#1B4332]">
                {lang === "hi" ? "अभी तक कोई शिकायत नहीं" : "No Complaints Yet"}
              </h3>
              <p className="text-sm text-stone-600 mt-1.5">
                {lang === "hi"
                  ? "आपने अभी तक अपने खाते से कोई समस्या दर्ज नहीं की है।"
                  : "You haven't filed any complaints under this account yet."}
              </p>
            </div>
            <Link
              to="/submit"
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#1B4332] hover:bg-[#143326] text-white rounded-xl text-sm font-bold transition"
            >
              <PlusCircle className="w-4 h-4 text-[#F4A261]" />
              <span>{lang === "hi" ? "पहली समस्या दर्ज करें" : "Report Your First Problem"}</span>
            </Link>
          </div>
        ) : (
          <div className="space-y-5 pb-10">
            {filteredChallenges.map((item) => {
              const currentStepIdx = STATUS_ORDER[item.status] ?? 0;
              const thumbUrl = getChallengeThumbnail(item);
              const isMatched =
                item.status === "MATCHED" ||
                item.status === "IN_PROGRESS" ||
                item.status === "RESOLVED" ||
                Boolean(item.matchedUniversity);

              return (
                <article
                  key={item.challengeId}
                  className="bg-white rounded-2xl border border-[#E5E1D8] shadow-sm hover:shadow-md hover:border-[#1B4332]/40 transition-all overflow-hidden"
                >
                  <div className="flex flex-col md:flex-row">
                    {/* LEFT-SIDE UPLOADED ISSUE THUMBNAIL PHOTO */}
                    <div className="md:w-64 lg:w-72 relative shrink-0 bg-stone-200 min-h-[190px]">
                      <img
                        src={thumbUrl}
                        alt={item.title}
                        onError={(e) => handleImageError(e, item.district)}
                        className="w-full h-full object-cover absolute inset-0"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/25" />
                      <div className="relative z-10 h-full p-4 flex flex-col justify-between">
                        <span className="self-start px-2.5 py-1 rounded-md bg-black/60 backdrop-blur-md text-white font-mono text-[11px] font-bold border border-white/20">
                          #MP-CIVIC-{String(item.challengeId).padStart(4, "0")}
                        </span>
                        <div className="flex items-center gap-1.5 text-white text-xs font-semibold">
                          <MapPin className="w-3.5 h-3.5 text-[#F4A261]" />
                          <span>
                            {item.villageOrWard}, {item.district}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* RIGHT-SIDE EDITORIAL DETAILS + 4-STAGE STEPPER */}
                    <div className="flex-1 p-5 sm:p-6 flex flex-col justify-between space-y-5">
                      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                        <div className="space-y-2.5 flex-1">
                          {/* Badges: AI Verified, Matched to College Lab, Urgency */}
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#1B4332]/10 text-[#1B4332] border border-[#1B4332]/20 text-[11px] font-bold">
                              <ShieldCheck className="w-3.5 h-3.5" />
                              {lang === "hi" ? "AI सत्यापित" : "AI Verified"}
                            </span>

                            {isMatched && (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F4A261]/20 text-[#9A3412] border border-[#F4A261]/50 text-[11px] font-bold">
                                <GraduationCap className="w-3.5 h-3.5" />
                                {item.matchedUniversity?.name
                                  ? `${lang === "hi" ? "कॉलेज लैब:" : "Matched:"} ${item.matchedUniversity.name}`
                                  : lang === "hi"
                                  ? "कॉलेज लैब को सौंपा"
                                  : "Matched to College Lab"}
                              </span>
                            )}

                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F3F1EC] text-stone-700 text-[11px] font-semibold">
                              <Users className="w-3 h-3 text-stone-500" />
                              {item.reportedPopulation.toLocaleString("en-IN")}{" "}
                              {lang === "hi" ? "नागरिक" : "citizens"}
                            </span>
                          </div>

                          {/* Bold Editorial Title */}
                          <h2 className="font-editorial text-xl sm:text-2xl text-stone-950 leading-snug tracking-tight">
                            {item.title}
                          </h2>
                          <p className="text-xs sm:text-sm text-stone-600 line-clamp-2 leading-relaxed">
                            {item.description}
                          </p>
                        </div>

                        {/* Urgency Score Badge */}
                        <div className="flex lg:flex-col items-center lg:items-end justify-between gap-3 shrink-0">
                          <div className="px-3.5 py-2 rounded-xl bg-[#143326] text-white text-center border border-[#1B4332]">
                            <div className="text-[10px] font-mono uppercase tracking-wider text-[#F4A261]">
                              {lang === "hi" ? "तात्कालिकता" : "Urgency"}
                            </div>
                            <div className="font-editorial text-2xl leading-none mt-0.5">
                              {item.priorityScore.toFixed(0)}
                              <span className="text-xs font-sans text-stone-300">/100</span>
                            </div>
                          </div>

                          <Link
                            to="/challenges/$id"
                            params={{ id: String(item.challengeId) }}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F3F1EC] hover:bg-[#1B4332] text-stone-900 hover:text-white text-xs font-bold transition"
                          >
                            <span>{lang === "hi" ? "पूरी फ़ाइल" : "Open Dossier"}</span>
                            <ChevronRight className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                      </div>

                      {/* 4-STAGE VISUAL PROGRESS TRACKER */}
                      <div className="pt-4 border-t border-[#E5E1D8]">
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1.5">
                            <Sparkles className="w-3.5 h-3.5 text-[#D97706]" />
                            {lang === "hi" ? "समाधान प्रगति चरण" : "4-Stage Resolution Progress"}
                          </span>
                          <span className="text-[11px] font-mono text-[#1B4332] font-bold">
                            {lang === "hi"
                              ? STEPS[currentStepIdx]?.labelHi
                              : STEPS[currentStepIdx]?.labelEn}
                          </span>
                        </div>

                        <div className="relative">
                          <div className="absolute top-3.5 left-4 right-4 h-1 bg-[#F3F1EC] rounded-full" />
                          <div
                            className="absolute top-3.5 left-4 h-1 rounded-full bg-gradient-to-r from-[#1B4332] to-[#F4A261] transition-all duration-700"
                            style={{
                              width:
                                currentStepIdx === 0
                                  ? "0%"
                                  : `calc(${(currentStepIdx / (STEPS.length - 1)) * 100}% - 2rem)`,
                              maxWidth: "calc(100% - 2rem)",
                            }}
                          />

                          <div className="grid grid-cols-4 relative z-10">
                            {STEPS.map((st, idx) => {
                              const isCompleted = idx < currentStepIdx;
                              const isCurrent = idx === currentStepIdx;
                              return (
                                <div key={st.key} className="flex flex-col items-center text-center gap-1.5">
                                  <div
                                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ring-4 ${
                                      isCompleted
                                        ? "bg-[#1B4332] ring-[#1B4332]/15 text-[#F4A261]"
                                        : isCurrent
                                        ? "bg-[#F4A261] ring-[#F4A261]/25 text-[#143326]"
                                        : "bg-[#F3F1EC] ring-white text-stone-400"
                                    }`}
                                  >
                                    {isCompleted ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
                                  </div>
                                  <span
                                    className={`text-[11px] font-semibold leading-tight ${
                                      isCurrent
                                        ? "text-[#1B4332] font-bold"
                                        : isCompleted
                                        ? "text-stone-700"
                                        : "text-stone-400"
                                    }`}
                                  >
                                    {lang === "hi" ? st.labelHi : st.labelEn}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}

export default CitizenDashboardPage;
