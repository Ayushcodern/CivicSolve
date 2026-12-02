MISSING:       {/* Photo Lightbox */}
      {/* Photo Lightbox */} import { createFileRoute, Link } from "@tanstack/react-router";
import React, { useEffect, useState, useMemo, useRef } from "react";
import {
  MapPin,
  Calendar,
  Users,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  Building2,
  ChevronRight,
  Share2,
  ExternalLink,
  Layers,
  Activity,
  Loader2,
  Info,
  Maximize2,
  GraduationCap,
  ArrowRight,
  Check,
  Compass,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { api } from "../../lib/api";
import type { Challenge } from "../../lib/store";
import { fetchChallenge, fetchProjects, acceptChallenge, apiErrorMessage, type ApiProject } from "../../lib/data";
import { useAuth } from "../../context/AuthContext";
import { DashboardNav } from "../../components/DashboardNav";
import { useLanguage } from "../../context/LanguageContext";
import { Footer } from "../../components/Footer";
import { getChallengeThumbnail, handleImageError } from "../../lib/media";
import "leaflet/dist/leaflet.css";

export const Route = createFileRoute("/challenges/$id")({
  component: ChallengeDetailPage,
});

interface UniversityRecommendation {
  institutionId: number;
  name: string;
  type: string;
  district: string;
  capabilities: string[];
}

const TIMELINE_STEPS = [
  { key: "SUBMITTED", hi: "1. प्राप्त", en: "1. Received" },
  { key: "AI_ANALYZED", hi: "2. AI व अधिकारी जाँच", en: "2. AI & Officer Check" },
  { key: "MATCHED", hi: "3. कॉलेज लैब कार्यरत", en: "3. College Lab Assigned" },
  { key: "RESOLVED", hi: "4. ज़मीनी समाधान पूर्ण", en: "4. Field Solved" },
];

const TIMELINE_ORDER: Record<string, number> = {
  SUBMITTED: 0,
  AI_ANALYZED: 1,
  VALIDATED: 1,
  MATCHED: 2,
  IN_PROGRESS: 2,
  RESOLVED: 3,
};

export function ChallengeDetailPage({ overrideId }: { overrideId?: string } = {}) {
  const params = Route.useParams() as { id?: string };
  const id = overrideId || params?.id || "1";
  const { user, isAuthenticated, openLoginModal } = useAuth();
  const { lang, getStatusMeta } = useLanguage();

  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [recommendations, setRecommendations] = useState<UniversityRecommendation[]>([]);
  const [project, setProject] = useState<ApiProject | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [accepting, setAccepting] = useState<boolean>(false);
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [formulaModalOpen, setFormulaModalOpen] = useState<boolean>(false);

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);

  const numericId = parseInt(id, 10) || 1;

  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    async function loadData() {
      try {
        const [item, projects] = await Promise.all([
          fetchChallenge(numericId),
          fetchProjects().catch(() => [] as ApiProject[]),
        ]);
        if (!isMounted) return;
        setChallenge(item);
        setProject(projects.find((p) => p.challengeId === numericId) ?? null);
        setLoadError(null);
      } catch (err) {
        if (!isMounted) return;
        setChallenge(null);
        const status = (err as { response?: { status?: number } })?.response?.status;
        setLoadError(
          status === 404
            ? null
            : apiErrorMessage(err, lang === "hi" ? "समस्या लोड नहीं हो सकी।" : "Could not load this problem.")
        );
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    loadData();
    return () => {
      isMounted = false;
    };
  }, [numericId]);

  useEffect(() => {
    async function loadInstitutions() {
      try {
        const res = await api.get("/institutions");
        if (Array.isArray(res.data) && res.data.length > 0) {
          const mapped: UniversityRecommendation[] = res.data.slice(0, 3).map((inst: any) => ({
            institutionId: inst.institutionId,
            name: inst.name,
            type: inst.type || "UNIVERSITY",
            district: inst.district || "",
            capabilities: Array.isArray(inst.capabilities)
              ? inst.capabilities
                  .map((c: any) => c.expertise || c.domain || c.title || c.equipmentName || "")
                  .filter(Boolean)
                  .slice(0, 3)
              : [],
          }));
          setRecommendations(mapped);
        }
      } catch {}
    }
    loadInstitutions();
  }, []);

  useEffect(() => {
    if (!challenge || !mapContainerRef.current) return;
    let isSubscribed = true;

    import("leaflet")
      .then((L) => {
        if (!isSubscribed || !mapContainerRef.current) return;
        const leafletLib = (L as any).default || L;
        if (mapInstanceRef.current) {
          mapInstanceRef.current.remove();
          mapInstanceRef.current = null;
        }
        if (!leafletLib.map) return;

        const map = leafletLib.map(mapContainerRef.current, {
          center: [challenge.lat, challenge.lon],
          zoom: 14,
          zoomControl: true,
          scrollWheelZoom: false,
        });

        leafletLib
          .tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
            attribution: "&copy; OpenStreetMap contributors",
            maxZoom: 19,
          })
          .addTo(map);

        const pinIcon = leafletLib.divIcon({
          className: "custom-leaflet-marker",
          html: `<div style="width:28px;height:28px;border-radius:50%;background:#1B4332;border:3px solid #F4A261;box-shadow:0 4px 12px rgba(0,0,0,0.35);"></div>`,
          iconSize: [28, 28],
          iconAnchor: [14, 14],
        });

        const marker = leafletLib.marker([challenge.lat, challenge.lon], { icon: pinIcon }).addTo(map);
        marker.bindPopup(
          `<div style="font-size:13px;"><b>${challenge.villageOrWard}</b><br/>${challenge.district}, MP</div>`
        );
        mapInstanceRef.current = map;
      })
      .catch(() => {});

    return () => {
      isSubscribed = false;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [challenge]);

  const priorityBreakdown = useMemo(() => {
    if (!challenge) return { popFactor: 0.88 };
    const pop = challenge.reportedPopulation || 100;
    return {
      popFactor: Number(Math.min(1.0, Math.log10(pop + 1) / 4).toFixed(3)),
    };
  }, [challenge]);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    toast.success("Challenge link copied!");
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const isUniversityAffiliated =
    isAuthenticated &&
    (user?.role === "STUDENT" ||
      user?.role === "FACULTY" ||
      user?.role === "UNIVERSITY" ||
      user?.role === "ADMIN");

  const handleAcceptChallenge = async () => {
    if (!challenge) return;
    if (!isUniversityAffiliated) {
      openLoginModal();
      return;
    }

    setAccepting(true);
    try {
      const created = await acceptChallenge(challenge.challengeId);
      setProject(created);
      setChallenge((prev) => (prev ? { ...prev, status: "MATCHED" } : prev));
      toast.success(
        lang === "hi"
          ? "समस्या स्वीकार की गई। कॉलेज लैब कार्यक्षेत्र में खोलें।"
          : "Problem accepted. Open it in the College Lab workspace."
      );
    } catch (err) {
      toast.error(
        apiErrorMessage(err, lang === "hi" ? "समस्या स्वीकार नहीं हो सकी।" : "Could not accept this problem.")
      );
    } finally {
      setAccepting(false);
    }
  };
  if (loading) {
    return (
      <div className="min-h-screen bg-[#F9F8F6] flex flex-col items-center justify-center p-6 text-center">
        <Loader2 className="w-8 h-8 text-[#1B4332] animate-spin mb-3" />
        <p className="text-sm font-bold text-stone-700">
          {lang === "hi" ? "समस्या फ़ाइल लोड हो रही है..." : "Loading issue dossier..."}
        </p>
      </div>
    );
  }

  if (!challenge) {
    return (
      <div className="min-h-screen bg-[#F9F8F6] flex flex-col justify-between">
        <DashboardNav />
        <div className="max-w-md mx-auto my-auto text-center px-4 py-16 space-y-4">
          <AlertTriangle className="w-10 h-10 text-[#D97706] mx-auto" />
          <h2 className="font-editorial text-2xl uppercase text-[#1B4332]">
            {lang === "hi" ? "समस्या नहीं मिली (404)" : "Problem Not Found (404)"}
          </h2>
          <Link
            to="/challenges"
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-[#1B4332] text-white text-sm font-bold"
          >
            {lang === "hi" ? "समस्या सूची देखें" : "Browse Problems"}
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  const bannerPhoto = getChallengeThumbnail(challenge);
  const currentTimelineIdx = TIMELINE_ORDER[challenge.status] ?? 1;
  const sm = getStatusMeta(challenge.status);
  const priorityScore = challenge.priorityScore || 0;

  return (
    <div className="min-h-screen bg-[#F9F8F6] text-stone-900 font-sans antialiased flex flex-col justify-between">
      <div>
        <DashboardNav />

        {/* =========================================================
            1. LARGE ISSUE PHOTO BANNER HERO
        ========================================================= */}
        <section className="relative min-h-[340px] sm:min-h-[380px] flex items-end overflow-hidden bg-[#143326]">
          <img
            src={bannerPhoto}
            alt={challenge.title}
            onError={(e) => handleImageError(e, challenge.district)}
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(16,38,28,0.45) 0%, rgba(16,38,28,0.72) 55%, rgba(12,28,21,0.95) 100%)",
            }}
          />

          <div className="relative z-10 w-full px-4 sm:px-8 lg:px-12 xl:px-16 py-8 sm:py-10 text-white">
            {/* Breadcrumb */}
            <nav className="flex items-center gap-2 text-xs text-stone-300 mb-4 overflow-x-auto">
              <Link to="/" className="hover:text-[#F4A261] font-semibold">
                Home
              </Link>
              <ChevronRight className="w-3.5 h-3.5 opacity-60" />
              <Link to="/challenges" className="hover:text-[#F4A261] font-semibold">
                Challenges
              </Link>
              <ChevronRight className="w-3.5 h-3.5 opacity-60" />
              <span className="text-[#F4A261] font-mono font-bold">
                #MP-CIVIC-{String(challenge.challengeId).padStart(4, "0")}
              </span>
            </nav>

            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div className="space-y-3 max-w-4xl">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-3 py-1 rounded-md bg-[#F4A261] text-[#143326] text-xs font-bold uppercase tracking-wider">
                    {challenge.villageOrWard}, {challenge.district}
                  </span>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold border ${sm.badgeClass}`}>
                    {lang === "hi" ? sm.labelHi : sm.labelEn}
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-xs font-semibold border border-white/20">
                    <Users className="w-3.5 h-3.5 text-[#F4A261]" />
                    {challenge.reportedPopulation.toLocaleString("en-IN")} Citizens Impacted
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs text-stone-300 font-mono">
                    <Calendar className="w-3.5 h-3.5" />
                    {new Date(challenge.createdAt).toLocaleDateString("en-IN", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </span>
                </div>

                <h1 className="font-editorial text-3xl sm:text-5xl uppercase tracking-tight leading-[1.08] text-white">
                  {challenge.title}
                </h1>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <div className="px-4 py-2.5 rounded-2xl bg-black/50 backdrop-blur-md border border-[#F4A261]/50 text-center">
                  <span className="text-[10px] font-mono uppercase text-[#F4A261] block">
                    AI Urgency
                  </span>
                  <span className="font-editorial text-3xl text-white leading-none">
                    {priorityScore.toFixed(0)}
                    <span className="text-sm text-stone-300">/100</span>
                  </span>
                </div>
                <button
                  onClick={handleCopyLink}
                  className="px-4 py-3 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/25 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedLink ? <Check className="w-4 h-4 text-[#F4A261]" /> : <Share2 className="w-4 h-4" />}
                  <span>{copiedLink ? "Copied" : "Share"}</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================
            2. LIVE STATUS TIMELINE BAR
        ========================================================= */}
        <section className="bg-white border-b border-[#E5E1D8]">
          <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 py-5">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {TIMELINE_STEPS.map((st, idx) => {
                const done = idx < currentTimelineIdx;
                const current = idx === currentTimelineIdx;
                return (
                  <div
                    key={st.key}
                    className={`p-3 rounded-xl border flex items-center gap-3 ${
                      current
                        ? "bg-[#1B4332] border-[#1B4332] text-white shadow-sm"
                        : done
                        ? "bg-[#F3F1EC] border-[#1B4332]/30 text-[#1B4332]"
                        : "bg-[#F9F8F6] border-[#E5E1D8] text-stone-400"
                    }`}
                  >
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                        current
                          ? "bg-[#F4A261] text-[#143326]"
                          : done
                          ? "bg-[#1B4332] text-white"
                          : "bg-stone-200 text-stone-500"
                      }`}
                    >
                      {done ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
                    </div>
                    <span className="text-xs font-bold leading-tight">
                      {lang === "hi" ? st.hi : st.en}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* =========================================================
            3. MAIN DOSSIER GRID
        ========================================================= */}
        <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 pt-8 pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* LEFT PANE */}
            <div className="lg:col-span-7 space-y-6">
              {/* Narrative & Metadata */}
              <div className="bg-white rounded-2xl border border-[#E5E1D8] p-6 shadow-sm space-y-5">
                <div className="flex items-center justify-between pb-3 border-b border-[#E5E1D8]">
                  <h2 className="font-editorial text-xl uppercase text-[#1B4332] flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-[#D97706]" />
                    {lang === "hi" ? "ज़मीनी समस्या का विवरण" : "Field Narrative & Ground Context"}
                  </h2>
                  <span className="font-mono text-xs px-2.5 py-1 rounded-md bg-[#F3F1EC] text-stone-700 font-bold">
                    {challenge.domain.replace(/_/g, " ")}
                  </span>
                </div>

                <p className="text-stone-700 leading-relaxed text-sm sm:text-base whitespace-pre-line">
                  {challenge.description}
                </p>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-4 bg-[#F9F8F6] rounded-xl border border-[#E5E1D8] text-xs">
                  <div>
                    <span className="text-stone-500 block font-mono text-[10px] uppercase">Domain</span>
                    <span className="font-bold text-stone-900">{challenge.domain.replace(/_/g, " ")}</span>
                  </div>
                  <div>
                    <span className="text-stone-500 block font-mono text-[10px] uppercase">Engineering Focus</span>
                    <span className="font-bold text-stone-900">{challenge.subDomain || "General Civic"}</span>
                  </div>
                  <div>
                    <span className="text-stone-500 block font-mono text-[10px] uppercase">Ward / Village</span>
                    <span className="font-bold text-stone-900">{challenge.villageOrWard}</span>
                  </div>
                  <div>
                    <span className="text-stone-500 block font-mono text-[10px] uppercase">District</span>
                    <span className="font-bold text-stone-900">{challenge.district}, MP</span>
                  </div>
                  <div>
                    <span className="text-stone-500 block font-mono text-[10px] uppercase">Citizens Impacted</span>
                    <span className="font-bold text-[#1B4332] font-mono">
                      {challenge.reportedPopulation.toLocaleString("en-IN")}
                    </span>
                  </div>
                  <div>
                    <span className="text-stone-500 block font-mono text-[10px] uppercase">Verification</span>
                    <span className="font-bold text-[#1B4332]">AI & Field Verified</span>
                  </div>
                </div>
              </div>

              {/* Photo Evidence Gallery */}
              <div className="bg-white rounded-2xl border border-[#E5E1D8] p-6 shadow-sm space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-[#E5E1D8]">
                  <h2 className="font-editorial text-xl uppercase text-[#1B4332] flex items-center gap-2">
                    <Layers className="w-5 h-5 text-[#D97706]" />
                    {lang === "hi" ? "स्थल के फ़ोटो प्रमाण" : "Photographic Site Evidence"}
                  </h2>
                  <span className="font-mono text-xs px-2.5 py-0.5 rounded-md bg-[#F3F1EC] text-stone-700 font-bold">
                    {(challenge.evidenceUrls?.length || 1)} Photo(s)
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {(challenge.evidenceUrls && challenge.evidenceUrls.length > 0
                    ? challenge.evidenceUrls
                    : [bannerPhoto]
                  ).map((url, idx) => (
                    <div
                      key={idx}
                      onClick={() => setSelectedPhoto(url)}
                      className="group relative aspect-video rounded-xl overflow-hidden bg-stone-100 border border-[#E5E1D8] cursor-pointer"
                    >
                      <img
                        src={url}
                        alt={`Evidence ${idx + 1}`}
                        onError={(e) => handleImageError(e, challenge.district)}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                      />
                      <div className="absolute inset-0 bg-black/35 opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
                        <Maximize2 className="w-5 h-5 text-white" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Pinned Leaflet Map */}
              <div className="bg-white rounded-2xl border border-[#E5E1D8] p-6 shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-[#E5E1D8] gap-2">
                  <div>
                    <h2 className="font-editorial text-xl uppercase text-[#1B4332] flex items-center gap-2">
                      <MapPin className="w-5 h-5 text-[#D97706]" />
                      {lang === "hi" ? "सत्यापित जीपीएस मानचित्र" : "Pinned GPS Site Map"}
                    </h2>
                    <p className="text-xs text-stone-500 mt-0.5 font-mono">
                      {challenge.lat.toFixed(4)}° N, {challenge.lon.toFixed(4)}° E
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <a
                      href={`https://www.google.com/maps?q=${challenge.lat},${challenge.lon}`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3 py-1.5 rounded-lg border border-[#E5E1D8] bg-[#F9F8F6] hover:bg-[#F3F1EC] text-xs font-bold inline-flex items-center gap-1"
                    >
                      <ExternalLink className="w-3 h-3" />
                      Google Maps
                    </a>
                    <a
                      href={`https://www.openstreetmap.org/?mlat=${challenge.lat}&mlon=${challenge.lon}#map=15/${challenge.lat}/${challenge.lon}`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3 py-1.5 rounded-lg border border-[#E5E1D8] bg-[#F9F8F6] hover:bg-[#F3F1EC] text-xs font-bold inline-flex items-center gap-1"
                    >
                      <Compass className="w-3 h-3" />
                      OSM
                    </a>
                  </div>
                </div>
                <div
                  ref={mapContainerRef}
                  className="w-full h-[300px] rounded-xl overflow-hidden border border-[#E5E1D8] z-0"
                />
              </div>
            </div>

            {/* RIGHT PANE: AI TECHNICAL SUMMARY + ASSIGNED ENGINEERING TEAM */}
            <div className="lg:col-span-5 space-y-6">
              {/* Assigned Engineering Team Card */}
              <div className="bg-[#1B4332] text-white rounded-2xl p-6 shadow-md space-y-4">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-1 rounded-md bg-[#F4A261] text-[#143326] text-[11px] font-bold uppercase tracking-wider">
                    {challenge.matchedUniversity
                      ? lang === "hi"
                        ? "आवंटित इंजीनियरिंग टीम"
                        : "Assigned Engineering Team"
                      : lang === "hi"
                      ? "कॉलेज लैब मिलान तैयार"
                      : "College Lab Match Ready"}
                  </span>
                  <GraduationCap className="w-5 h-5 text-[#F4A261]" />
                </div>

                {project ? (
                  <div className="space-y-3">
                    <h3 className="font-editorial text-2xl leading-tight">
                      {project.institutionName && !project.institutionName.startsWith("Institution #")
                        ? project.institutionName
                        : lang === "hi"
                        ? "कॉलेज लैब ने स्वीकार किया"
                        : "Accepted by a College Lab"}
                    </h3>
                    <p className="text-xs text-stone-200">
                      {lang === "hi" ? "चरण" : "Stage"}: {project.stage.replace("_", " ")}
                      {project.teamMembers.find((m) => m.roleInProject === "FACULTY_LEAD")
                        ? ` · ${lang === "hi" ? "प्रमुख" : "Lead"}: ${
                            project.teamMembers.find((m) => m.roleInProject === "FACULTY_LEAD")?.name
                          }`
                        : ""}
                    </p>
                    <Link
                      to="/dashboard/university"
                      search={{ tab: "solutions" } as any}
                      className="w-full py-2.5 px-4 rounded-xl bg-[#F4A261] hover:bg-[#ef9248] text-[#143326] font-bold text-xs flex items-center justify-center gap-2 transition"
                    >
                      <span>{lang === "hi" ? "कॉलेज लैब कार्यक्षेत्र खोलें →" : "Open College Lab Workspace →"}</span>
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <h3 className="font-editorial text-2xl leading-tight">
                      {lang === "hi" ? "कॉलेज लैब का इंतज़ार" : "Waiting for a College Lab"}
                    </h3>
                    <p className="text-xs text-stone-200">
                      {lang === "hi"
                        ? "कोई भी पंजीकृत फैकल्टी इस समस्या को स्वीकार कर सकता है।"
                        : "Any registered faculty member can accept this problem."}
                    </p>
                    {challenge.status !== "REJECTED" && challenge.status !== "MERGED" && challenge.status !== "RESOLVED" && (
                      <button
                        onClick={() => handleAcceptChallenge()}
                        disabled={accepting}
                        className="w-full py-3 px-4 rounded-xl bg-[#F4A261] hover:bg-[#ef9248] text-[#143326] font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer"
                      >
                        {accepting ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <>
                            <Building2 className="w-4 h-4" />
                            <span>
                              {isUniversityAffiliated
                                ? lang === "hi"
                                  ? "स्वीकार करें और समाधान प्रस्तावित करें →"
                                  : "Accept & Propose Engineering Solution →"
                                : lang === "hi"
                                ? "फैकल्टी लॉगिन करके स्वीकार करें"
                                : "Sign in as faculty to accept"}
                            </span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                )}
              </div>
              {/* AI Technical Summary Card */}
              <div className="bg-white rounded-2xl border border-[#E5E1D8] p-6 shadow-sm space-y-5">
                <div className="flex items-center justify-between pb-3 border-b border-[#E5E1D8]">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-[#1B4332]/10 flex items-center justify-center text-[#1B4332]">
                      <Activity className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-editorial text-lg uppercase text-[#1B4332]">
                        {lang === "hi" ? "AI तकनीकी सारांश" : "AI Technical Summary"}
                      </h3>
                      <p className="text-[11px] text-stone-500 font-medium">
                        {lang === "hi" ? "तात्कालिकता व लैब विश्लेषण" : "Automated Priority & Diagnostics"}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setFormulaModalOpen(true)}
                    className="text-[11px] text-[#1B4332] font-bold inline-flex items-center gap-1 hover:underline cursor-pointer"
                  >
                    <Info className="w-3.5 h-3.5" />
                    Formula
                  </button>
                </div>

                <div className="p-4 rounded-xl bg-[#F9F8F6] border border-[#E5E1D8] space-y-3">
                  <div className="flex items-baseline justify-between">
                    <span className="font-editorial text-3xl text-[#1B4332]">
                      {priorityScore.toFixed(1)}
                      <span className="text-xs font-mono text-stone-500"> / 100</span>
                    </span>
                    <span className="px-2.5 py-1 rounded-md bg-[#F4A261]/25 text-[#9A3412] text-[11px] font-bold uppercase">
                      {priorityScore >= 85 ? "Critical" : priorityScore >= 70 ? "High Priority" : "Moderate"}
                    </span>
                  </div>

                  <div className="w-full bg-stone-200 rounded-full h-2 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#1B4332] to-[#F4A261]"
                      style={{ width: `${Math.min(100, Math.max(5, priorityScore))}%` }}
                    />
                  </div>

                  {challenge.priorityExplanation && (
                    <p className="text-xs text-stone-700 border-l-2 border-[#F4A261] pl-3 leading-relaxed">
                      "{challenge.priorityExplanation}"
                    </p>
                  )}
                </div>

                {recommendations.length > 0 && (
                  <div className="space-y-2.5 pt-2 border-t border-[#E5E1D8]">
                    <span className="text-xs font-bold text-stone-800 block">
                      {lang === "hi" ? "पंजीकृत कॉलेज लैब" : "Registered College Labs"}
                    </span>
                    {recommendations.map((uni) => (
                      <div
                        key={uni.institutionId}
                        className="p-3.5 rounded-xl bg-[#F9F8F6] border border-[#E5E1D8] space-y-1.5"
                      >
                        <h4 className="text-xs font-bold text-stone-950">{uni.name}</h4>
                        <p className="text-[11px] text-stone-500">{uni.district}</p>
                        <div className="flex flex-wrap gap-1 pt-1">
                          {uni.capabilities.map((cap, cIdx) => (
                            <span
                              key={cIdx}
                              className="px-2 py-0.5 bg-white rounded border border-[#E5E1D8] text-[10px] text-stone-600 font-mono"
                            >
                              {cap}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Photo Lightbox */}      {/* Photo Lightbox */}
      {selectedPhoto && (
        <div
          onClick={() => setSelectedPhoto(null)}
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-4xl w-full bg-stone-950 rounded-2xl overflow-hidden border border-stone-800"
          >
            <button
              onClick={() => setSelectedPhoto(null)}
              className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-black/70 text-white flex items-center justify-center cursor-pointer"
            >
              ✕
            </button>
            <img src={selectedPhoto} alt="Full preview" className="w-full max-h-[82vh] object-contain" />
          </div>
        </div>
      )}

      {/* Formula Modal */}
      {formulaModalOpen && (
        <div
          onClick={() => setFormulaModalOpen(false)}
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-[#E5E1D8] space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#E5E1D8]">
              <h3 className="font-editorial text-xl uppercase text-[#1B4332]">
                Explainable Priority Formula
              </h3>
              <button
                onClick={() => setFormulaModalOpen(false)}
                className="w-8 h-8 rounded-lg bg-[#F3F1EC] text-stone-600 flex items-center justify-center cursor-pointer"
              >
                ✕
              </button>
            </div>
            <div className="p-3 bg-[#143326] text-[#F4A261] rounded-xl font-mono text-xs text-center">
              Priority = min(100, 100 * [0.35*S + 0.25*(log10(P+1)/4) + 0.20*R + 0.20*H])
            </div>
            <div className="space-y-2 text-xs text-stone-700">
              <p><b>Severity (S, 35%):</b> Physical hazard & urgency evaluated from report.</p>
              <p><b>Population (P, 25%):</b> Logarithmic scaling over impacted residents.</p>
              <p><b>Recurrence (R, 20%):</b> Persistence and repeat disruption factor.</p>
              <p><b>Hazard (H, 20%):</b> Public health / safety vulnerability multiplier.</p>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}

export default ChallengeDetailPage;
