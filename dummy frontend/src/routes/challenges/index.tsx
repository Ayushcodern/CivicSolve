import { createFileRoute, Link } from "@tanstack/react-router";
import React, { useState, useMemo, useEffect } from "react";
import {
  Search,
  MapPin,
  Users,
  GraduationCap,
  PlusCircle,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import type { Challenge } from "../../lib/store";
import { fetchChallenges, apiErrorMessage } from "../../lib/data";
import { useLanguage, CATEGORIES } from "../../context/LanguageContext";
import { DashboardNav } from "../../components/DashboardNav";
import { Footer } from "../../components/Footer";
import { getChallengeThumbnail, handleImageError } from "../../lib/media";

export const Route = createFileRoute("/challenges/")({
  head: () => ({
    meta: [
      { title: "समस्याएँ व समाधान — CivicSolve मध्य प्रदेश" },
      {
        name: "description",
        content:
          "मध्य प्रदेश के गाँवों से आई जन समस्याएँ, उनकी तात्कालिकता व कॉलेज छात्रों द्वारा बनाए जा रहे समाधान।",
      },
    ],
  }),
  component: ChallengesExplorerPage,
});

function ChallengesExplorerPage() {
  const { lang, t, getStatusMeta } = useLanguage();
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [selectedStatus, setSelectedStatus] = useState("ALL");
  const [selectedDistrict, setSelectedDistrict] = useState("ALL");
  const [sortBy, setSortBy] = useState<"urgent" | "recent">("urgent");

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const loadChallenges = () => {
    setLoading(true);
    setLoadError(null);
    fetchChallenges()
      .then(setChallenges)
      .catch((err) =>
        setLoadError(
          apiErrorMessage(err, lang === "hi" ? "समस्याएँ लोड नहीं हो सकीं।" : "Could not load problems.")
        )
      )
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadChallenges();
    if (typeof window !== "undefined") {
      const q = new URLSearchParams(window.location.search).get("q");
      if (q) setSearch(q);
    }
  }, []);

  const districts = useMemo(() => {
    const list = Array.from(new Set(challenges.map((c) => c.district))).filter(Boolean);
    return ["ALL", ...list.sort()];
  }, [challenges]);

  const filteredChallenges = useMemo(() => {
    return challenges
      .filter((c) => {
        const query = search.toLowerCase();
        const matchesSearch =
          c.title.toLowerCase().includes(query) ||
          c.description.toLowerCase().includes(query) ||
          c.district.toLowerCase().includes(query) ||
          c.villageOrWard.toLowerCase().includes(query);

        const matchesCategory =
          selectedCategory === "ALL" ||
          c.domain === selectedCategory ||
          (selectedCategory === "WATER" && c.domain === "WATER_SANITATION");

        const matchesStatus = selectedStatus === "ALL" || c.status === selectedStatus;
        const matchesDistrict = selectedDistrict === "ALL" || c.district === selectedDistrict;

        return matchesSearch && matchesCategory && matchesStatus && matchesDistrict;
      })
      .sort((a, b) => {
        if (sortBy === "urgent") return b.priorityScore - a.priorityScore;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
  }, [challenges, search, selectedCategory, selectedStatus, selectedDistrict, sortBy]);

  return (
    <div className="min-h-screen bg-[#F9F8F6] text-stone-900 font-sans antialiased flex flex-col">
      <DashboardNav />

      <main className="flex-1">
        {/* Editorial Forest Green Header */}
        <section className="bg-[#1B4332] text-white border-b border-white/10 py-10">
          <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 space-y-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <span className="text-[11px] font-bold uppercase tracking-widest text-[#F4A261]">
                  {lang === "hi" ? "सार्वजनिक ग्राम समस्या रजिस्ट्री" : "Madhya Pradesh Civic Registry"}
                </span>
                <h1 className="font-editorial text-3xl sm:text-5xl uppercase tracking-tight">
                  {lang === "hi" ? "गाँवों से दर्ज समस्याएँ" : "Reported Community Problems"}
                </h1>
                <p className="text-sm text-stone-200">
                  {lang === "hi"
                    ? "मध्य प्रदेश के विभिन्न ज़िलों से नागरिकों द्वारा बताई गई समस्याएँ। इन पर कॉलेज छात्रों व अधिकारियों द्वारा काम किया जा रहा है।"
                    : "Verified village & ward challenges triaged by AI urgency and connected to engineering college labs."}
                </p>
              </div>

              <Link
                to="/submit"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#F4A261] hover:bg-[#ef9248] text-[#143326] font-bold text-sm shadow-md transition shrink-0 self-start md:self-auto"
              >
                <PlusCircle className="w-4 h-4" />
                <span>{t.heroPrimaryBtn}</span>
              </Link>
            </div>

            {/* Search & Filters Card */}
            <div className="bg-white text-stone-900 rounded-2xl p-4 shadow-lg border border-[#E5E1D8] space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                <div className="md:col-span-6 relative flex items-center">
                  <Search className="absolute left-3.5 w-4 h-4 text-stone-400" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder={
                      lang === "hi"
                        ? "गाँव, ज़िला या समस्या खोजें..."
                        : "Search by village, district, or issue..."
                    }
                    className="w-full pl-10 pr-4 py-2.5 min-h-[44px] rounded-xl border border-[#DDD8CE] bg-[#F9F8F6] text-sm text-stone-950 focus:border-[#1B4332] outline-none"
                  />
                </div>

                <div className="md:col-span-3">
                  <select
                    value={selectedDistrict}
                    onChange={(e) => setSelectedDistrict(e.target.value)}
                    className="w-full p-2.5 min-h-[44px] rounded-xl border border-[#DDD8CE] text-sm text-stone-900 bg-[#F9F8F6] outline-none cursor-pointer"
                  >
                    <option value="ALL">{lang === "hi" ? "सभी ज़िले" : "All Districts"}</option>
                    {districts
                      .filter((d) => d !== "ALL")
                      .map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                  </select>
                </div>

                <div className="md:col-span-3">
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as any)}
                    className="w-full p-2.5 min-h-[44px] rounded-xl border border-[#DDD8CE] text-sm text-stone-900 bg-[#F9F8F6] outline-none cursor-pointer"
                  >
                    <option value="urgent">{lang === "hi" ? "सबसे ज़रूरी पहले" : "Highest Urgency"}</option>
                    <option value="recent">{lang === "hi" ? "ताज़ा समस्याएँ" : "Most Recent"}</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setSelectedCategory("ALL")}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition ${
                    selectedCategory === "ALL"
                      ? "bg-[#1B4332] text-white"
                      : "bg-[#F3F1EC] text-stone-700 hover:bg-[#E5E1D8]"
                  }`}
                >
                  {lang === "hi" ? "सभी विषय" : "All Categories"}
                </button>
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.key}
                    type="button"
                    onClick={() => setSelectedCategory(cat.key)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition ${
                      selectedCategory === cat.key
                        ? "bg-[#1B4332] text-white"
                        : "bg-[#F3F1EC] text-stone-700 hover:bg-[#E5E1D8]"
                    }`}
                  >
                    {lang === "hi" ? cat.nameHi : cat.nameEn}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Challenge Cards Grid */}
        <section className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 py-10 pb-20">
          <div className="flex items-center justify-between mb-6 text-xs text-stone-500 font-mono">
            <span>
              {lang === "hi"
                ? `${filteredChallenges.length} समस्याएँ दिखाई जा रही हैं`
                : `Showing ${filteredChallenges.length} of ${challenges.length} problems`}
            </span>
            {(selectedCategory !== "ALL" ||
              selectedStatus !== "ALL" ||
              selectedDistrict !== "ALL" ||
              search !== "") && (
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory("ALL");
                  setSelectedStatus("ALL");
                  setSelectedDistrict("ALL");
                  setSearch("");
                }}
                className="text-[#1B4332] hover:underline font-bold cursor-pointer"
              >
                {lang === "hi" ? "फ़िल्टर हटाएं" : "Reset filters"}
              </button>
            )}
          </div>

          {loading && (
            <div className="py-16 text-center text-sm font-bold text-stone-600">
              {lang === "hi" ? "समस्याएँ लोड हो रही हैं..." : "Loading problems..."}
            </div>
          )}

          {!loading && loadError && (
            <div className="max-w-md mx-auto rounded-2xl border border-rose-200 bg-rose-50 p-5 text-center space-y-3">
              <p className="text-sm font-medium text-rose-800">{loadError}</p>
              <button
                type="button"
                onClick={loadChallenges}
                className="px-4 py-2 rounded-xl bg-[#1B4332] text-white text-xs font-bold cursor-pointer"
              >
                {lang === "hi" ? "पुनः प्रयास करें" : "Retry"}
              </button>
            </div>
          )}

          {!loading && !loadError && challenges.length === 0 && (
            <div className="max-w-md mx-auto rounded-2xl border border-[#E5E1D8] bg-white p-8 text-center space-y-3">
              <p className="text-sm font-bold text-stone-800">
                {lang === "hi" ? "अभी कोई समस्या दर्ज नहीं हुई है।" : "No problems have been registered yet."}
              </p>
              <Link
                to="/submit"
                className="inline-flex px-4 py-2 rounded-xl bg-[#1B4332] text-white text-xs font-bold"
              >
                {lang === "hi" ? "पहली समस्या दर्ज करें" : "Register the first problem"}
              </Link>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredChallenges.map((item) => {
              const statusMeta = getStatusMeta(item.status);
              const thumb = getChallengeThumbnail(item);
              return (
                <Link
                  key={item.challengeId}
                  to="/challenges/$id"
                  params={{ id: String(item.challengeId) }}
                  className="bg-white rounded-2xl border border-[#E5E1D8] overflow-hidden shadow-sm hover:shadow-xl hover:border-[#1B4332]/40 transition-all flex flex-col justify-between group"
                >
                  <div>
                    {/* Photographic Header */}
                    <div className="relative h-48 bg-stone-200 overflow-hidden">
                      <img
                        src={thumb}
                        alt={item.title}
                        onError={(e) => handleImageError(e, item.district)}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="editorial-photo-overlay absolute inset-0" />
                      <div className="absolute top-3 left-3 flex items-center gap-2">
                        <span className="px-2.5 py-1 rounded-md bg-[#F4A261] text-[#143326] font-mono text-[11px] font-bold shadow">
                          URGENCY: {item.priorityScore.toFixed(0)}/100
                        </span>
                      </div>
                      <div className="absolute top-3 right-3">
                        <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${statusMeta.badgeClass}`}>
                          {lang === "hi" ? statusMeta.labelHi : statusMeta.labelEn}
                        </span>
                      </div>
                      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white text-xs">
                        <span className="inline-flex items-center gap-1 font-semibold truncate">
                          <MapPin className="w-3.5 h-3.5 text-[#F4A261] shrink-0" />
                          {item.villageOrWard}, {item.district}
                        </span>
                        <span className="font-mono text-[11px] opacity-85">
                          #{item.challengeId}
                        </span>
                      </div>
                    </div>

                    <div className="p-5 space-y-2.5">
                      <div className="inline-flex items-center gap-1 text-[11px] font-bold text-[#1B4332] bg-[#1B4332]/10 px-2.5 py-0.5 rounded-full">
                        <ShieldCheck className="w-3 h-3" />
                        {item.domain.replace(/_/g, " ")}
                      </div>
                      <h3 className="font-heading-sans text-lg font-bold text-stone-950 leading-snug group-hover:text-[#1B4332] transition-colors line-clamp-2">
                        {item.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-stone-600 line-clamp-2 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>

                  <div className="px-5 pb-5 pt-3 border-t border-[#E5E1D8] flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5 text-stone-600 font-medium">
                      <Users className="w-3.5 h-3.5 text-[#1B4332]" />
                      <span>{item.reportedPopulation.toLocaleString("en-IN")}</span>
                    </div>
                    {item.matchedUniversity ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#1B4332] truncate max-w-[170px]">
                        <GraduationCap className="w-3.5 h-3.5 text-[#D97706] shrink-0" />
                        <span className="truncate">{item.matchedUniversity.name}</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 font-bold text-[#1B4332]">
                        View Dossier <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default ChallengesExplorerPage;
