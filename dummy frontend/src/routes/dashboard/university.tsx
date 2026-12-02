import { createFileRoute, Link, useLocation } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  GraduationCap,
  ArrowRight,
  Upload,
  Users,
  Award,
  Loader2,
  ExternalLink,
  MapPin,
  Wrench,
  Layers,
  RefreshCw,
  Search,
  AlertTriangle,
  CheckCircle2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "../../context/AuthContext";
import { useLanguage } from "../../context/LanguageContext";
import { DashboardNav } from "../../components/DashboardNav";
import { Footer } from "../../components/Footer";
import { CIVIC_PHOTOS, getChallengeThumbnail, handleImageError } from "../../lib/media";
import {
  acceptChallenge,
  advanceProjectStage,
  apiErrorMessage,
  fetchChallenges,
  fetchProjects,
  submitMilestone,
  type ApiMilestone,
  type ApiProject,
} from "../../lib/data";
import type { Challenge } from "../../lib/store";

export const Route = createFileRoute("/dashboard/university")({
  component: UniversityDashboardPage,
});

const STAGES = ["PROPOSAL", "PROTOTYPE", "FIELD_TEST", "PILOT", "DEPLOYED", "COMPLETED"];
const CLOSED_STATUSES = ["REJECTED", "MERGED", "RESOLVED"];

function stageLabel(s: string): string {
  return s.replace(/_/g, " ");
}

export function UniversityDashboardPage() {
  const { user, token } = useAuth();
  const { lang } = useLanguage();
  const hi = lang === "hi";

  let locSearch = "";
  try {
    const loc = typeof useLocation === "function" ? useLocation() : null;
    locSearch =
      (loc as any)?.searchStr || (typeof window !== "undefined" ? window.location.search : "");
  } catch {
    locSearch = "";
  }

  const [activeTab, setActiveTab] = useState<string>(
    new URLSearchParams(locSearch).get("tab") || "overview"
  );

  useEffect(() => {
    setActiveTab(new URLSearchParams(locSearch).get("tab") || "overview");
  }, [locSearch]);

  const handleSelectTab = (tabKey: string) => {
    setActiveTab(tabKey);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("tab", tabKey);
      window.history.replaceState(null, "", url.toString());
    }
  };

  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [projects, setProjects] = useState<ApiProject[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [domainFilter, setDomainFilter] = useState<string>("ALL");
  const [search, setSearch] = useState<string>("");
  const [claimingId, setClaimingId] = useState<number | null>(null);
  const [advancingId, setAdvancingId] = useState<number | null>(null);

  const [uploadTarget, setUploadTarget] = useState<{
    projectId: number;
    milestone: ApiMilestone;
  } | null>(null);
  const [deliverableUrl, setDeliverableUrl] = useState<string>("");
  const [uploading, setUploading] = useState<boolean>(false);

  const mountedRef = useRef(true);
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const [ch, pr] = await Promise.all([fetchChallenges(), fetchProjects()]);
      if (!mountedRef.current) return;
      setChallenges(ch);
      setProjects(pr);
    } catch (err) {
      if (!mountedRef.current) return;
      setLoadError(
        apiErrorMessage(
          err,
          hi ? "डेटा लोड नहीं हो सका।" : "Could not load data from the server."
        )
      );
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  }, [hi]);

  useEffect(() => {
    void load();
  }, [load, token]);

  const projectChallengeIds = useMemo(
    () => new Set(projects.map((p) => p.challengeId)),
    [projects]
  );

  const openProblems = useMemo(
    () =>
      challenges.filter(
        (c) => !CLOSED_STATUSES.includes(c.status) && !projectChallengeIds.has(c.challengeId)
      ),
    [challenges, projectChallengeIds]
  );

  const domains = useMemo(
    () => Array.from(new Set(openProblems.map((c) => c.domain))).sort(),
    [openProblems]
  );

  const filteredProblems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return openProblems.filter((c) => {
      if (domainFilter !== "ALL" && c.domain !== domainFilter) return false;
      if (!q) return true;
      return [c.title, c.description, c.district, c.villageOrWard, c.domain]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [openProblems, domainFilter, search]);

  const isMine = (p: ApiProject) =>
    user ? p.teamMembers.some((m) => m.userId === user.userId) : false;

  const myProjects = projects.filter(isMine);
  const showcaseProjects = projects.filter((p) => p.stage === "DEPLOYED" || p.stage === "COMPLETED");

  const handleClaim = async (ch: Challenge) => {
    setClaimingId(ch.challengeId);
    try {
      const project = await acceptChallenge(ch.challengeId);
      if (!mountedRef.current) return;
      setProjects((prev) => [project, ...prev.filter((p) => p.projectId !== project.projectId)]);
      toast.success(
        hi ? `समस्या #${ch.challengeId} आपके प्रोजेक्ट में जोड़ी गई।` : `Problem #${ch.challengeId} claimed. Project created.`
      );
      handleSelectTab("solutions");
    } catch (err) {
      const status = (err as { response?: { status?: number } })?.response?.status;
      toast.error(
        apiErrorMessage(
          err,
          status === 409
            ? "Another faculty member has already claimed this problem."
            : "Could not claim this problem."
        )
      );
      if (status === 409) void load();
    } finally {
      if (mountedRef.current) setClaimingId(null);
    }
  };

  const handleAdvance = async (p: ApiProject) => {
    setAdvancingId(p.projectId);
    try {
      const updated = await advanceProjectStage(p.projectId);
      if (!mountedRef.current) return;
      setProjects((prev) => prev.map((x) => (x.projectId === updated.projectId ? updated : x)));
      toast.success(`${hi ? "चरण बढ़ा" : "Stage advanced to"}: ${stageLabel(updated.stage)}`);
    } catch (err) {
      toast.error(apiErrorMessage(err, "Could not advance the stage."));
    } finally {
      if (mountedRef.current) setAdvancingId(null);
    }
  };

  const handleSubmitDeliverable = async () => {
    if (!uploadTarget) return;
    const url = deliverableUrl.trim();
    if (!url) {
      toast.error(hi ? "कृपया प्रमाण का URL दर्ज करें।" : "Please enter a deliverable URL.");
      return;
    }
    setUploading(true);
    try {
      await submitMilestone(uploadTarget.projectId, uploadTarget.milestone.milestoneId, url);
      const fresh = await fetchProjects();
      if (!mountedRef.current) return;
      setProjects(fresh);
      setUploadTarget(null);
      setDeliverableUrl("");
      toast.success(hi ? "प्रमाण जमा हुआ।" : "Deliverable submitted.");
    } catch (err) {
      toast.error(apiErrorMessage(err, "Could not submit the deliverable."));
    } finally {
      if (mountedRef.current) setUploading(false);
    }
  };

  const showProblems = activeTab === "overview" || activeTab === "problems";
  const showWorkspace = activeTab === "overview" || activeTab === "solutions";
  const showShowcase = activeTab === "overview" || activeTab === "showcase";

  const statusBadge = (status: string) => (
    <span className="px-2 py-0.5 rounded-md bg-[#1B4332]/10 text-[#1B4332] text-[11px] font-bold">
      {status.replace(/_/g, " ")}
    </span>
  );

  const LoadingBox = () => (
    <div className="flex items-center justify-center gap-3 py-16 text-stone-500 bg-white rounded-2xl border border-[#E5E1D8]">
      <Loader2 className="w-5 h-5 animate-spin text-[#1B4332]" />
      <span className="text-sm">{hi ? "लोड हो रहा है..." : "Loading..."}</span>
    </div>
  );

  const ErrorBox = () => (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-5 rounded-2xl bg-red-50 border border-red-200 text-red-800">
      <div className="flex items-start gap-2 text-sm">
        <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
        <span>{loadError}</span>
      </div>
      <button
        type="button"
        onClick={() => void load()}
        className="px-4 py-2 rounded-xl bg-red-700 hover:bg-red-800 text-white text-xs font-bold cursor-pointer self-start"
      >
        {hi ? "पुनः प्रयास" : "Retry"}
      </button>
    </div>
  );

  const stats = [
    {
      label: hi ? "खुली समस्याएँ" : "Open Problems",
      val: openProblems.length,
      sub: hi ? "दावे के लिए उपलब्ध" : "Available to claim",
    },
    {
      label: hi ? "मेरे प्रोजेक्ट" : "My Projects",
      val: myProjects.length,
      sub: hi ? "आपकी टीम" : "Where you are on the team",
    },
    {
      label: hi ? "लागू / पूर्ण प्रोजेक्ट" : "Deployed / Completed",
      val: showcaseProjects.length,
      sub: hi ? "सभी कॉलेज" : "Across all colleges",
    },
    {
      label: hi ? "कुल पंजीकृत समस्याएँ" : "Problems Registered",
      val: challenges.length,
      sub: hi ? "नागरिकों द्वारा" : "Reported by citizens",
    },
  ];

  return (
    <div className="min-h-screen bg-[#F9F8F6] text-stone-900 font-sans antialiased pb-24 flex flex-col justify-between">
      <div>
        <DashboardNav portalMode="college" />

        {/* Banner */}
        <section className="relative bg-[#143326] text-white overflow-hidden border-b border-white/10">
          <img
            src={CIVIC_PHOTOS.collegeLabBanner}
            alt="Engineering college lab fieldwork"
            onError={(e) => handleImageError(e, "College Engineering Lab")}
            className="absolute inset-0 w-full h-full object-cover opacity-25"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(135deg, rgba(20, 51, 38, 0.96) 0%, rgba(27, 67, 50, 0.88) 60%, rgba(16, 40, 30, 0.94) 100%)",
            }}
          />

          <div className="relative z-10 w-full px-4 sm:px-8 lg:px-12 xl:px-16 py-10 sm:py-12 space-y-8">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="space-y-2 max-w-3xl">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-[#F4A261] text-xs font-bold uppercase tracking-widest">
                  <GraduationCap className="w-4 h-4" />
                  <span>
                    {hi
                      ? "इंजीनियरिंग छात्र एवं कॉलेज नवाचार लैब"
                      : "Engineering Student & College Lab Portal"}
                  </span>
                </div>
                <h1 className="font-editorial text-3xl sm:text-5xl uppercase tracking-tight leading-none">
                  {hi ? "कॉलेज लैब पोर्टल" : "College Lab Portal"}
                </h1>
                <p className="text-sm sm:text-base text-stone-200 max-w-2xl">
                  {hi
                    ? "नागरिकों द्वारा दर्ज असली समस्याओं को अपनाएँ, प्रोजेक्ट चरण आगे बढ़ाएँ और प्रमाण जमा करें।"
                    : "Claim real problems registered by citizens, move your project through its stages, and submit proof of each milestone."}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Link
                  to="/institutions"
                  className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-bold inline-flex items-center gap-1.5 transition"
                >
                  <span>{hi ? "सहयोगी कॉलेज" : "Partner Labs Directory"}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#F4A261]" />
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {stats.map((stat) => (
                <div
                  key={stat.label}
                  className="p-5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 space-y-1"
                >
                  <div className="text-[11px] font-bold uppercase tracking-wider text-stone-300">
                    {stat.label}
                  </div>
                  <div className="font-editorial text-3xl sm:text-4xl text-[#F4A261] leading-tight">
                    {loading ? "–" : stat.val}
                  </div>
                  <div className="text-xs text-stone-300">{stat.sub}</div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              {[
                { key: "overview", labelHi: "सभी अनुभाग", labelEn: "Full Lab Overview" },
                { key: "problems", labelHi: "उपलब्ध समस्याएँ", labelEn: "Available Problems" },
                { key: "solutions", labelHi: "प्रोजेक्ट कार्यक्षेत्र", labelEn: "Project Workspace" },
                { key: "showcase", labelHi: "प्रभाव प्रदर्शनी", labelEn: "Impact Showcase" },
              ].map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => handleSelectTab(t.key)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                    activeTab === t.key
                      ? "bg-[#F4A261] text-[#143326] shadow-sm"
                      : "bg-white/10 text-white hover:bg-white/20 border border-white/15"
                  }`}
                >
                  {hi ? t.labelHi : t.labelEn}
                </button>
              ))}
            </div>
          </div>
        </section>

        <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 pt-10 space-y-12">
          {/* Available Problems */}
          {showProblems && (
            <section className="space-y-6">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-[#D97706] block mb-1">
                    {hi ? "नागरिकों द्वारा दर्ज" : "Registered by citizens"}
                  </span>
                  <h2 className="font-editorial text-3xl uppercase text-[#1B4332]">
                    {hi ? "उपलब्ध समस्याएँ" : "Available Problems"}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => void load()}
                  disabled={loading}
                  className="px-4 py-2 rounded-xl bg-white border border-[#E5E1D8] hover:border-[#1B4332] text-[#1B4332] text-xs font-bold inline-flex items-center gap-2 cursor-pointer disabled:opacity-50 self-start"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
                  <span>{hi ? "रिफ्रेश" : "Refresh"}</span>
                </button>
              </div>

              <div className="flex flex-col lg:flex-row gap-3 lg:items-center">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder={hi ? "समस्या खोजें..." : "Search problems..."}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white border border-[#E5E1D8] text-sm outline-none focus:border-[#1B4332]"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-1.5 bg-[#F3F1EC] p-1.5 rounded-xl border border-[#E5E1D8]">
                  {["ALL", ...domains].map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setDomainFilter(d)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                        domainFilter === d
                          ? "bg-[#1B4332] text-white"
                          : "text-stone-600 hover:text-stone-950"
                      }`}
                    >
                      {d === "ALL" ? (hi ? "सभी क्षेत्र" : "All Domains") : d.replace(/_/g, " ")}
                    </button>
                  ))}
                </div>
              </div>

              {loading ? (
                <LoadingBox />
              ) : loadError ? (
                <ErrorBox />
              ) : filteredProblems.length === 0 ? (
                <div className="py-16 text-center bg-white rounded-2xl border border-dashed border-[#E5E1D8] space-y-2">
                  <Layers className="w-8 h-8 mx-auto text-stone-300" />
                  <h3 className="font-editorial text-xl uppercase text-[#1B4332]">
                    {hi ? "अभी कोई खुली समस्या नहीं" : "No open problems yet"}
                  </h3>
                  <p className="text-xs text-stone-500">
                    {openProblems.length > 0
                      ? hi
                        ? "फ़िल्टर बदलकर देखें।"
                        : "No problem matches your filter or search."
                      : hi
                      ? "नागरिकों द्वारा दर्ज नई समस्याएँ यहाँ दिखेंगी।"
                      : "Problems registered by citizens will appear here."}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {filteredProblems.map((ch) => (
                    <div
                      key={ch.challengeId}
                      className="bg-white rounded-2xl border border-[#E5E1D8] overflow-hidden shadow-sm hover:shadow-lg transition-all flex flex-col sm:flex-row"
                    >
                      <div className="sm:w-52 relative shrink-0 min-h-[190px] bg-stone-200">
                        <img
                          src={getChallengeThumbnail(ch)}
                          alt={ch.title}
                          onError={(e) => handleImageError(e, ch.district)}
                          className="w-full h-full object-cover absolute inset-0"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/25" />
                        <div className="relative z-10 h-full p-3.5 flex flex-col justify-end">
                          <div className="text-white text-xs font-semibold flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-[#F4A261]" />
                            <span>
                              {[ch.villageOrWard, ch.district].filter(Boolean).join(", ") || "—"}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex-1 p-5 flex flex-col justify-between space-y-4">
                        <div className="space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="px-2.5 py-0.5 rounded-md bg-[#1B4332]/10 text-[#1B4332] text-[11px] font-bold">
                              {ch.domain.replace(/_/g, " ")}
                            </span>
                            <span className="px-2.5 py-0.5 rounded-md bg-[#F4A261]/25 text-[#9A3412] font-mono text-[11px] font-bold">
                              {ch.priorityScore > 0
                                ? `${hi ? "तात्कालिकता" : "URGENCY"}: ${ch.priorityScore.toFixed(0)}/100`
                                : hi
                                ? "AI स्कोर लंबित"
                                : "Pending AI score"}
                            </span>
                          </div>

                          <h3 className="font-heading-sans text-base sm:text-lg font-bold text-stone-950 leading-snug">
                            {ch.title}
                          </h3>
                          <p className="text-xs text-stone-600 line-clamp-3 leading-relaxed">
                            {ch.description}
                          </p>

                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            {statusBadge(ch.status)}
                            <span className="px-2 py-0.5 rounded bg-[#F9F8F6] border border-[#E5E1D8] text-[10px] font-mono font-semibold text-stone-700 inline-flex items-center gap-1">
                              <Users className="w-3 h-3" />
                              {ch.reportedPopulation.toLocaleString("en-IN")}
                            </span>
                          </div>
                        </div>

                        <div className="pt-3 border-t border-[#E5E1D8] flex items-center justify-between gap-3">
                          <Link
                            to="/challenges/$id"
                            params={{ id: String(ch.challengeId) }}
                            className="text-xs font-bold text-[#1B4332] hover:underline"
                          >
                            {hi ? "विवरण देखें →" : "View details →"}
                          </Link>
                          <button
                            type="button"
                            onClick={() => void handleClaim(ch)}
                            disabled={claimingId !== null}
                            className="px-4 py-2 rounded-xl bg-[#1B4332] hover:bg-[#143326] text-white text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer disabled:opacity-60"
                          >
                            {claimingId === ch.challengeId ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Wrench className="w-3.5 h-3.5 text-[#F4A261]" />
                            )}
                            <span>{hi ? "समस्या अपनाएँ" : "Claim this problem"}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* Project Workspace */}
          {showWorkspace && (
            <section className="space-y-6">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-[#D97706] block mb-1">
                  {hi ? "सक्रिय प्रोजेक्ट" : "Active Projects"}
                </span>
                <h2 className="font-editorial text-3xl uppercase text-[#1B4332]">
                  {hi ? "प्रोजेक्ट कार्यक्षेत्र" : "Project Workspace"}
                </h2>
              </div>

              {loading ? (
                <LoadingBox />
              ) : loadError ? (
                <ErrorBox />
              ) : projects.length === 0 ? (
                <div className="py-16 text-center bg-white rounded-2xl border border-dashed border-[#E5E1D8] space-y-2">
                  <Layers className="w-8 h-8 mx-auto text-stone-300" />
                  <h3 className="font-editorial text-xl uppercase text-[#1B4332]">
                    {hi ? "अभी कोई प्रोजेक्ट नहीं" : "No projects yet"}
                  </h3>
                  <p className="text-xs text-stone-500">
                    {hi
                      ? "किसी समस्या को अपनाने पर प्रोजेक्ट यहाँ दिखेगा।"
                      : "Claim a problem and its project will appear here."}
                  </p>
                </div>
              ) : (
                <div className="space-y-6">
                  {projects.map((p) => {
                    const stageIdx = STAGES.indexOf(p.stage);
                    const mine = isMine(p);
                    const showInstitution =
                      p.institutionName && !p.institutionName.startsWith("Institution #");
                    return (
                      <div
                        key={p.projectId}
                        className="bg-white rounded-2xl border border-[#E5E1D8] p-6 shadow-sm space-y-5"
                      >
                        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              {mine && (
                                <span className="px-2 py-0.5 rounded-md bg-[#F4A261] text-[#143326] text-[11px] font-bold">
                                  {hi ? "आपका" : "Yours"}
                                </span>
                              )}
                              {showInstitution && (
                                <span className="text-[11px] font-mono text-stone-500">
                                  {p.institutionName}
                                </span>
                              )}
                            </div>
                            <Link
                              to="/challenges/$id"
                              params={{ id: String(p.challengeId) }}
                              className="font-editorial text-xl sm:text-2xl uppercase text-[#1B4332] hover:underline block"
                            >
                              {p.challengeTitle}
                            </Link>
                          </div>
                          <button
                            type="button"
                            onClick={() => void handleAdvance(p)}
                            disabled={advancingId !== null || stageIdx >= STAGES.length - 1}
                            className="px-5 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#143326] text-white font-bold text-xs inline-flex items-center gap-2 transition cursor-pointer disabled:opacity-50 self-start"
                          >
                            {advancingId === p.projectId ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <ArrowRight className="w-4 h-4 text-[#F4A261]" />
                            )}
                            <span>
                              {hi ? "अगला चरण" : "Advance stage"} ({stageLabel(p.stage)})
                            </span>
                          </button>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
                          {STAGES.map((s, idx) => {
                            const isCompleted = idx < stageIdx;
                            const isCurrent = idx === stageIdx;
                            return (
                              <div
                                key={s}
                                className={`p-2.5 rounded-xl border text-center transition ${
                                  isCurrent
                                    ? "bg-[#1B4332] border-[#1B4332] text-white font-bold"
                                    : isCompleted
                                    ? "bg-[#F3F1EC] border-[#1B4332]/30 text-[#1B4332] font-semibold"
                                    : "bg-[#F9F8F6] border-[#E5E1D8] text-stone-400"
                                }`}
                              >
                                <div className="text-[10px] font-mono opacity-80">
                                  {hi ? "चरण" : "Stage"} {idx + 1}
                                </div>
                                <div className="text-xs truncate">{stageLabel(s)}</div>
                              </div>
                            );
                          })}
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                          <div className="space-y-3">
                            <h3 className="font-editorial text-lg uppercase text-[#1B4332] flex items-center gap-2">
                              <Users className="w-4 h-4 text-[#D97706]" />
                              <span>{hi ? "टीम" : "Team"}</span>
                            </h3>
                            {p.teamMembers.length === 0 ? (
                              <p className="text-xs text-stone-500">
                                {hi ? "कोई सदस्य नहीं।" : "No team members."}
                              </p>
                            ) : (
                              <ul className="space-y-2">
                                {p.teamMembers.map((m) => (
                                  <li
                                    key={m.memberId}
                                    className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#F9F8F6] border border-[#E5E1D8] text-sm"
                                  >
                                    <span className="font-semibold text-stone-900">{m.name}</span>
                                    <span className="text-[11px] font-mono text-stone-500">
                                      {m.roleInProject}
                                    </span>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>

                          <div className="space-y-3">
                            <h3 className="font-editorial text-lg uppercase text-[#1B4332] flex items-center gap-2">
                              <CheckCircle2 className="w-4 h-4 text-[#D97706]" />
                              <span>{hi ? "माइलस्टोन" : "Milestones"}</span>
                            </h3>
                            {p.milestones.length === 0 ? (
                              <p className="text-xs text-stone-500">
                                {hi ? "कोई माइलस्टोन नहीं।" : "No milestones."}
                              </p>
                            ) : (
                              <ul className="space-y-2">
                                {p.milestones.map((m) => (
                                  <li
                                    key={m.milestoneId}
                                    className="p-3 rounded-xl bg-[#F9F8F6] border border-[#E5E1D8] space-y-1.5"
                                  >
                                    <div className="flex items-start justify-between gap-3">
                                      <span className="text-sm font-semibold text-stone-900">
                                        {m.title}
                                      </span>
                                      {statusBadge(m.status)}
                                    </div>
                                    <div className="flex flex-wrap items-center gap-3">
                                      {m.deliverableUrl && (
                                        <a
                                          href={m.deliverableUrl}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="text-xs font-bold text-[#1B4332] hover:underline inline-flex items-center gap-1"
                                        >
                                          <ExternalLink className="w-3 h-3" />
                                          <span>{hi ? "प्रमाण देखें" : "View proof"}</span>
                                        </a>
                                      )}
                                      {m.status === "PENDING" && (
                                        <button
                                          type="button"
                                          onClick={() => {
                                            setUploadTarget({ projectId: p.projectId, milestone: m });
                                            setDeliverableUrl("");
                                          }}
                                          className="text-xs font-bold text-[#D97706] hover:underline inline-flex items-center gap-1 cursor-pointer"
                                        >
                                          <Upload className="w-3 h-3" />
                                          <span>{hi ? "प्रमाण अपलोड करें" : "Upload proof"}</span>
                                        </button>
                                      )}
                                    </div>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {/* Impact Showcase */}
          {showShowcase && (
            <section className="space-y-6">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-[#D97706] block mb-1">
                  {hi ? "सत्यापित परिणाम" : "Verified outcomes"}
                </span>
                <h2 className="font-editorial text-3xl uppercase text-[#1B4332]">
                  {hi ? "प्रभाव प्रदर्शनी" : "Impact Showcase"}
                </h2>
              </div>

              {loading ? (
                <LoadingBox />
              ) : loadError ? (
                <ErrorBox />
              ) : showcaseProjects.length === 0 ? (
                <div className="py-16 text-center bg-white rounded-2xl border border-dashed border-[#E5E1D8] space-y-2">
                  <Award className="w-8 h-8 mx-auto text-stone-300" />
                  <h3 className="font-editorial text-xl uppercase text-[#1B4332]">
                    {hi ? "अभी कोई लागू प्रोजेक्ट नहीं" : "No deployed projects yet"}
                  </h3>
                  <p className="text-xs text-stone-500">
                    {hi
                      ? "प्रोजेक्ट लागू या पूर्ण होने पर यहाँ दिखेंगे।"
                      : "Projects appear here once they reach Deployed or Completed."}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {showcaseProjects.map((p) => {
                    const challenge = challenges.find((c) => c.challengeId === p.challengeId);
                    const approved = p.milestones.filter((m) => m.status === "APPROVED").length;
                    return (
                      <div
                        key={p.projectId}
                        className="bg-white rounded-2xl border border-[#E5E1D8] overflow-hidden shadow-sm flex flex-col"
                      >
                        {challenge && (
                          <div className="h-40 bg-stone-200 relative">
                            <img
                              src={getChallengeThumbnail(challenge)}
                              alt={p.challengeTitle}
                              onError={(e) => handleImageError(e, challenge.district)}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        )}
                        <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
                          <div className="space-y-2">
                            <span className="px-2.5 py-0.5 rounded-md bg-[#F4A261]/25 text-[#9A3412] text-[11px] font-bold">
                              {stageLabel(p.stage)}
                            </span>
                            <h3 className="font-heading-sans text-base font-bold text-stone-950 leading-snug">
                              {p.challengeTitle}
                            </h3>
                            <p className="text-xs text-stone-600">
                              {approved}/{p.milestones.length} {hi ? "माइलस्टोन स्वीकृत" : "milestones approved"}
                              {" · "}
                              {p.teamMembers.length} {hi ? "सदस्य" : "team members"}
                            </p>
                          </div>
                          <Link
                            to="/challenges/$id"
                            params={{ id: String(p.challengeId) }}
                            className="text-xs font-bold text-[#1B4332] hover:underline"
                          >
                            {hi ? "विवरण देखें →" : "View problem →"}
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          )}
        </div>
      </div>

      {/* Upload proof modal */}
      {uploadTarget && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#E5E1D8] w-full max-w-md p-6 space-y-4 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-editorial text-xl uppercase text-[#1B4332]">
                  {hi ? "प्रमाण अपलोड करें" : "Upload proof"}
                </h3>
                <p className="text-xs text-stone-500 mt-1">{uploadTarget.milestone.title}</p>
              </div>
              <button
                type="button"
                onClick={() => setUploadTarget(null)}
                className="text-stone-400 hover:text-stone-700 cursor-pointer"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <input
              type="url"
              value={deliverableUrl}
              onChange={(e) => setDeliverableUrl(e.target.value)}
              placeholder="https://..."
              className="w-full px-3 py-2.5 rounded-xl border border-[#E5E1D8] text-sm outline-none focus:border-[#1B4332]"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setUploadTarget(null)}
                className="px-4 py-2 rounded-xl border border-[#E5E1D8] text-xs font-bold text-stone-600 cursor-pointer"
              >
                {hi ? "रद्द करें" : "Cancel"}
              </button>
              <button
                type="button"
                onClick={() => void handleSubmitDeliverable()}
                disabled={uploading}
                className="px-4 py-2 rounded-xl bg-[#1B4332] hover:bg-[#143326] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                {uploading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>{hi ? "जमा करें" : "Submit"}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}

export default UniversityDashboardPage;
