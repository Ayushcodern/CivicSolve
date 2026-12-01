import { createFileRoute, Link, useLocation } from "@tanstack/react-router";
import React, { useEffect, useState } from "react";
import {
  GraduationCap,
  Briefcase,
  CheckCircle2,
  ArrowRight,
  Upload,
  Users,
  Award,
  Sparkles,
  Loader2,
  ExternalLink,
  MapPin,
  FileCode2,
  IndianRupee,
  Calendar,
  Volume2,
  Wrench,
  Plus,
  Layers,
} from "lucide-react";
import { toast } from "sonner";
import { api } from "../../lib/api";
import { CivicStore } from "../../lib/store";
import { useAuth } from "../../context/AuthContext";
import { useLanguage } from "../../context/LanguageContext";
import { DashboardNav } from "../../components/DashboardNav";
import { Footer } from "../../components/Footer";
import {
  CIVIC_PHOTOS,
  EDITORIAL_CASE_STUDIES,
  getCategoryImage,
  handleImageError,
} from "../../lib/media";

export const Route = createFileRoute("/dashboard/university")({
  component: UniversityDashboardPage,
});

interface MilestoneItem {
  milestoneId: number;
  title: string;
  description?: string;
  dueDate: string;
  status: "PENDING" | "SUBMITTED" | "APPROVED" | "REJECTED";
  deliverableUrl?: string;
}

interface ProjectData {
  projectId: number;
  challengeId: number;
  title: string;
  domain: string;
  villageOrWard: string;
  district: string;
  stage: string;
  institutionName: string;
  leadFaculty: string;
  startDate: string;
  transcript: string;
  photos: string[];
  techSpecs: string[];
  milestones: MilestoneItem[];
  teamMembers: string[];
}

interface MatchedChallengeItem {
  challengeId: number;
  title: string;
  description: string;
  domain: string;
  discipline: "Environmental" | "Civil" | "Mechanical" | "CS / IoT" | "Agricultural";
  district: string;
  villageOrWard: string;
  priorityScore: number;
  matchScore: number;
  distanceKm: number;
  reportedPopulation: number;
  status: string;
  photo: string;
  techSpecs: string[];
}

const STAGES = [
  "PROPOSAL",
  "PROTOTYPE",
  "FIELD_TEST",
  "PILOT",
  "DEPLOYED",
  "COMPLETED",
];

const SEED_ACTIVE_PROJECT: ProjectData = {
  projectId: 101,
  challengeId: 1,
  title: "Sanwer Ward 4 Arsenic Bio-Filtration & Mobile Purification Unit",
  domain: "WATER",
  villageOrWard: "Sanwer Ward 4",
  district: "Indore",
  stage: "PROTOTYPE",
  institutionName: "IIT Indore · Center of Excellence in Water & Rural Engineering",
  leadFaculty: "Dr. Amit Sharma",
  startDate: "2026-10-15",
  transcript:
    "\"हमारे सांवेर वार्ड 4 के दोनों सरकारी हैंडपंप और बोरवेल से पिछले दो महीने से पीला और कसैला पानी आ रहा है। बच्चों को पेट दर्द और चमड़ी की बीमारी हो रही है।\" (Voice transcript translated & verified by AI)",
  photos: [CIVIC_PHOTOS.WATER, CIVIC_PHOTOS.WATER_ALT, CIVIC_PHOTOS.CLEAN_WATER_AFTER],
  techSpecs: [
    "Arsenic: 0.08 mg/L (8x limit)",
    "Target Flow: 5,000 LPH",
    "Power: Solar DC Off-Grid",
    "Impacted: 3,500 Villagers",
  ],
  teamMembers: [
    "Dr. Amit Sharma (Faculty Lead)",
    "Rahul Verma (B.Tech Civil Lead)",
    "Priya Soni (Environmental Researcher)",
    "Er. Alok Jain (Industry Mentor)",
  ],
  milestones: [
    {
      milestoneId: 1,
      title: "Aquifer Baseline Water Sampling & Heavy Metal Spectrometry",
      description: "Tested arsenic and fluoride concentration across 12 borewell sites.",
      dueDate: "2026-10-20",
      status: "APPROVED",
      deliverableUrl: "https://zenodo.org/record/civicsolve-sanwer-water-lab-report-01.pdf",
    },
    {
      milestoneId: 2,
      title: "Graphene-Oxide Adsorption Membrane Prototype Assembly",
      description: "Fabrication of 250 L/hr modular filtration chamber.",
      dueDate: "2026-11-05",
      status: "SUBMITTED",
      deliverableUrl: "https://github.com/civicsolve/prototype-filtration-cad-v2",
    },
    {
      milestoneId: 3,
      title: "On-Site Community Field Pilot and Turbidity Testing",
      description: "Deploy pilot cart at Sanwer Ward 4 main well for 14-day continuous operation.",
      dueDate: "2026-11-25",
      status: "PENDING",
    },
  ],
};

const SEED_INBOX: MatchedChallengeItem[] = [
  {
    challengeId: 8,
    title: "High Fluoride Content in Tap Water Causing Dental Fluorosis in Children",
    description:
      "Water samples from three piped supply handpumps in Ghatiya Tehsil showed fluoride levels of 3.4 mg/L (limit 1.5 mg/L), impacting 2,800 residents.",
    domain: "WATER",
    discipline: "Environmental",
    district: "Ujjain",
    villageOrWard: "Ghatiya Tehsil",
    priorityScore: 89.2,
    matchScore: 94,
    distanceKm: 28.4,
    reportedPopulation: 2800,
    status: "AI_ANALYZED",
    photo: CIVIC_PHOTOS.WATER_ALT,
    techSpecs: ["Fluoride: 3.4 mg/L", "Activated Alumina / Nalgonda", "3 Handpumps"],
  },
  {
    challengeId: 3,
    title: "Unsegregated Organic & Plastic Waste Dumping at Weekly Haat Bazaar",
    description:
      "Bi-weekly haat bazaar generates 4.5 metric tons of mixed agro-waste and polythene leaching into the adjacent minor irrigation pond.",
    domain: "SANITATION",
    discipline: "Mechanical",
    district: "Indore",
    villageOrWard: "Mhow Haat Ground",
    priorityScore: 79.5,
    matchScore: 91,
    distanceKm: 14.5,
    reportedPopulation: 4200,
    status: "VALIDATED",
    photo: CIVIC_PHOTOS.SANITATION,
    techSpecs: ["4.5 MT/wk Waste", "Rotary Composter Design", "Leachate Barrier"],
  },
  {
    challengeId: 2,
    title: "Seasonal Flash Washout of Earthen Approach Causeway & Culvert",
    description:
      "Primary approach road connecting Gram Badnawar gets severed during heavy monsoon showers, isolating 2,100 villagers and ambulances.",
    domain: "ROAD_INFRASTRUCTURE",
    discipline: "Civil",
    district: "Dhar",
    villageOrWard: "Gram Badnawar",
    priorityScore: 84.0,
    matchScore: 95,
    distanceKm: 41.2,
    reportedPopulation: 2100,
    status: "VALIDATED",
    photo: CIVIC_PHOTOS.ROAD_INFRASTRUCTURE,
    techSpecs: ["Peak Discharge Culvert", "Precast Box Slab", "Slope Gabion"],
  },
  {
    challengeId: 7,
    title: "Low Voltage Fluctuations Damaging Deep Tubewell Submersible Motors",
    description:
      "Agricultural distribution transformers drop to 160V during peak irrigation hours, burning out 42 submersible pump motors across Sehore farms.",
    domain: "POWER",
    discipline: "CS / IoT",
    district: "Sehore",
    villageOrWard: "Gram Shyampur",
    priorityScore: 86.4,
    matchScore: 92,
    distanceKm: 36.0,
    reportedPopulation: 1200,
    status: "SUBMITTED",
    photo: CIVIC_PHOTOS.POWER,
    techSpecs: ["160V Drop Telemetry", "IoT Smart Relay", "Solar VAR Booster"],
  },
];

export function UniversityDashboardPage() {
  const { user, role, login } = useAuth();
  const { lang } = useLanguage();

  let locSearch = "";
  try {
    const loc = typeof useLocation === "function" ? useLocation() : null;
    locSearch =
      (loc as any)?.searchStr ||
      (typeof window !== "undefined" ? window.location.search : "");
  } catch {
    locSearch = "";
  }

  const parsedTab = new URLSearchParams(locSearch).get("tab") || "overview";
  const [activeTab, setActiveTab] = useState<string>(parsedTab);

  // Sync only when the router location search string changes (navbar links)
  useEffect(() => {
    const next = new URLSearchParams(locSearch).get("tab") || "overview";
    setActiveTab(next);
  }, [locSearch]);

  const handleSelectTab = (tabKey: string) => {
    setActiveTab(tabKey);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("tab", tabKey);
      window.history.replaceState(null, "", url.toString());
    }
  };

  const [project, setProject] = useState<ProjectData>(SEED_ACTIVE_PROJECT);
  const [inbox, setInbox] = useState<MatchedChallengeItem[]>(SEED_INBOX);
  const [disciplineFilter, setDisciplineFilter] = useState<string>("ALL");
  const [advancingStage, setAdvancingStage] = useState<boolean>(false);
  const [claimingId, setClaimingId] = useState<number | null>(null);

  // Solution Submission Form State
  const [solutionTitle, setSolutionTitle] = useState<string>(
    "Modular Solar Electro-Coagulation & Bio-Sand Filter Unit"
  );
  const [solutionCost, setSolutionCost] = useState<string>("₹1,85,000");
  const [solutionTimeline, setSolutionTimeline] = useState<string>("6 Weeks (Lab + Field Pilot)");
  const [solutionNotes, setSolutionNotes] = useState<string>(
    "24V DC solar-powered iron electrode coagulation chamber paired with multi-grade gravel & activated alumina polishing column. Reduces arsenic from 0.08 mg/L to <0.005 mg/L."
  );
  const [cadFileName, setCadFileName] = useState<string>("Sanwer_Filter_CAD_Blueprint_v2.pdf");
  const [newMember, setNewMember] = useState<string>("");
  const [submittingProposal, setSubmittingProposal] = useState<boolean>(false);

  // Showcase Before/After toggle state
  const [afterViewIds, setAfterViewIds] = useState<Record<number, boolean>>({ 1: true, 2: true, 3: true });

  // Milestone modals
  const [uploadModalOpen, setUploadModalOpen] = useState<boolean>(false);
  const [selectedMilestone, setSelectedMilestone] = useState<MilestoneItem | null>(null);
  const [viewProofMilestone, setViewProofMilestone] = useState<MilestoneItem | null>(null);
  const [deliverableUrl, setDeliverableUrl] = useState<string>("");

  const stageIdx = STAGES.indexOf(project.stage);

  const filteredInbox =
    disciplineFilter === "ALL"
      ? inbox
      : inbox.filter((item) => item.discipline === disciplineFilter);

  const handleClaimChallenge = async (ch: MatchedChallengeItem) => {
    setClaimingId(ch.challengeId);
    try {
      await api
        .post(`/projects/${ch.challengeId}/accept`, {
          institutionId: user?.institutionId || 1,
          facultyUserId: user?.userId || 2,
        })
        .catch(() => {});

      CivicStore.claimChallenge(
        ch.challengeId,
        "Indian Institute of Technology (IIT) Indore",
        `${ch.discipline} Engineering Lab`
      );

      setProject((prev) => ({
        ...prev,
        challengeId: ch.challengeId,
        title: ch.title,
        domain: ch.domain,
        villageOrWard: ch.villageOrWard,
        district: ch.district,
        stage: "PROPOSAL",
        transcript: `"${ch.description}"`,
        photos: [ch.photo, getCategoryImage(ch.domain)],
        techSpecs: ch.techSpecs,
      }));
      setSolutionTitle(`${ch.discipline} Field Prototype for ${ch.villageOrWard}`);
      setInbox((prev) => prev.filter((item) => item.challengeId !== ch.challengeId));
      setActiveTab("solutions");
      toast.success(`Challenge #${ch.challengeId} loaded into Problem Workspace!`);
    } finally {
      setClaimingId(null);
    }
  };

  const handleSubmitSolutionProposal = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingProposal(true);
    try {
      await api
        .post(`/projects/${project.projectId}/milestones/1/submit`, {
          deliverableUrl: cadFileName || "https://github.com/civicsolve/solution-blueprint",
          notes: solutionNotes,
          cost: solutionCost,
          timeline: solutionTimeline,
        })
        .catch(() => {});

      CivicStore.addProjectDeliverable(project.projectId, cadFileName || "Engineering_Solution.pdf");
      toast.success(
        lang === "hi"
          ? "✅ इंजीनियरिंग प्रोटोटाइप समाधान सफलतापूर्वक जमा हुआ!"
          : "✅ Engineering prototype & field proposal submitted to district review!"
      );
    } finally {
      setSubmittingProposal(false);
    }
  };

  const handleSubmitDeliverable = async () => {
    if (!selectedMilestone || !deliverableUrl) {
      toast.error("Please enter a deliverable URL or document proof link.");
      return;
    }
    await api
      .post(`/projects/${project.projectId}/milestones/${selectedMilestone.milestoneId}/submit`, {
        deliverableUrl,
      })
      .catch(() => {});

    CivicStore.addProjectDeliverable(project.projectId, selectedMilestone.title + "_Report.pdf");
    setProject((prev) => ({
      ...prev,
      milestones: prev.milestones.map((m) =>
        m.milestoneId === selectedMilestone.milestoneId
          ? { ...m, status: "SUBMITTED", deliverableUrl }
          : m
      ),
    }));
    setUploadModalOpen(false);
    setDeliverableUrl("");
    toast.success(`Deliverable submitted for "${selectedMilestone.title}".`);
  };

  const handleAdvanceStage = async () => {
    if (stageIdx >= STAGES.length - 1) return;
    setAdvancingStage(true);
    const nextStage = STAGES[stageIdx + 1] ?? "COMPLETED";
    await api.post(`/projects/${project.projectId}/advance-stage`).catch(() => {});
    CivicStore.advanceProjectStage(project.projectId, nextStage as any);
    setProject((prev) => ({ ...prev, stage: nextStage }));
    toast.success(`Stage advanced to: ${nextStage}`);
    setAdvancingStage(false);
  };

  const handleAddTeamMember = () => {
    if (!newMember.trim()) return;
    setProject((prev) => ({ ...prev, teamMembers: [...prev.teamMembers, newMember.trim()] }));
    setNewMember("");
  };

  const showProblems = activeTab === "overview" || activeTab === "problems";
  const showWorkspace = activeTab === "overview" || activeTab === "solutions";
  const showShowcase = activeTab === "overview" || activeTab === "showcase";

  return (
    <div className="min-h-screen bg-[#F9F8F6] text-stone-900 font-sans antialiased pb-24 flex flex-col justify-between">
      <div>
        <DashboardNav portalMode="college" />

        {/* ====================================================================
            A. TOP HERO / LAB OVERVIEW BANNER (Photo-Textured Dark Forest Green)
            ==================================================================== */}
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
                    {lang === "hi"
                      ? "इंजीनियरिंग छात्र एवं कॉलेज नवाचार लैब"
                      : "Engineering Student & College Lab Portal"}
                  </span>
                </div>
                <h1 className="font-editorial text-3xl sm:text-5xl uppercase tracking-tight leading-none">
                  {project.institutionName}
                </h1>
                <p className="text-sm sm:text-base text-stone-200 max-w-2xl">
                  {lang === "hi"
                    ? "मध्य प्रदेश के गाँवों की AI-सत्यापित समस्याओं को अपनाएँ, प्रोटोटाइप CAD/PDF अपलोड करें और ज़मीनी बदलाव दर्ज करें।"
                    : "Adopt AI-matched rural challenges aligned with your lab capabilities, submit engineering prototypes, and publish verified field outcomes."}
                </p>
              </div>

              {/* Lab Profile / Switch Pill */}
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                {role === "CITIZEN" && (
                  <button
                    type="button"
                    onClick={() =>
                      login("civicsolve_faculty_jwt_token", {
                        userId: 2,
                        name: "Dr. Amit Sharma",
                        email: "faculty@aitr.ac.in",
                        role: "FACULTY",
                        institutionId: 1,
                      })
                    }
                    className="px-4 py-2.5 rounded-xl bg-[#F4A261] hover:bg-[#ef9248] text-[#143326] text-xs font-bold inline-flex items-center gap-2 cursor-pointer shadow-md"
                  >
                    <GraduationCap className="w-4 h-4" />
                    <span>Sign In as Dr. Amit Sharma (Lab Lead)</span>
                  </button>
                )}
                <Link
                  to="/institutions"
                  className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-bold inline-flex items-center gap-1.5 transition"
                >
                  <span>{lang === "hi" ? "45 सहयोगी कॉलेज" : "Partner Labs Directory"}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#F4A261]" />
                </Link>
              </div>
            </div>

            {/* 4 Impact Stat Cards inside Banner */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                {
                  label: lang === "hi" ? "सक्रिय क्षेत्रीय समस्याएँ" : "Active Field Problems",
                  val: String(inbox.length + 12),
                  sub: "Across 6 MP Districts",
                },
                {
                  label: lang === "hi" ? "जमा किए गए समाधान" : "Solutions Submitted",
                  val: "24",
                  sub: "14 Field Verified",
                },
                {
                  label: lang === "hi" ? "प्रभावित गाँव" : "Villages Impacted",
                  val: "38+",
                  sub: "42,500+ Citizens Served",
                },
                {
                  label: lang === "hi" ? "AI लैब मिलान स्कोर" : "AI Match Score",
                  val: "94.5%",
                  sub: "Environmental & Civil Fit",
                },
              ].map((stat, idx) => (
                <div
                  key={idx}
                  className="p-5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 space-y-1"
                >
                  <div className="text-[11px] font-bold uppercase tracking-wider text-stone-300">
                    {stat.label}
                  </div>
                  <div className="font-editorial text-3xl sm:text-4xl text-[#F4A261] leading-tight">
                    {stat.val}
                  </div>
                  <div className="text-xs text-stone-300">{stat.sub}</div>
                </div>
              ))}
            </div>

            {/* Sub-Navigation Pills */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {[
                { key: "overview", labelHi: "सभी अनुभाग", labelEn: "Full Lab Overview" },
                { key: "problems", labelHi: "AI-मिलान समस्याएँ", labelEn: "Available Problems" },
                { key: "solutions", labelHi: "समाधान कार्यक्षेत्र", labelEn: "Solution Workspace" },
                { key: "showcase", labelHi: "कैंपस प्रभाव प्रदर्शनी", labelEn: "Impact Showcase" },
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
                  {lang === "hi" ? t.labelHi : t.labelEn}
                </button>
              ))}
            </div>
          </div>
        </section>

        <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 pt-10 space-y-12">
          {/* ====================================================================
              B. AI-MATCHED PROBLEM FEED (Available Problems)
              ==================================================================== */}
          {showProblems && (
            <section className="space-y-6">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-[#D97706] block mb-1">
                    {lang === "hi" ? "इंजीनियरिंग विभाग अनुसार मिलान" : "Discipline-Aligned Field Queue"}
                  </span>
                  <h2 className="font-editorial text-3xl uppercase text-[#1B4332]">
                    {lang === "hi" ? "AI-सत्यापित उपलब्ध समस्याएँ" : "AI-Matched Village Problems"}
                  </h2>
                </div>

                {/* Discipline Filters */}
                <div className="flex flex-wrap items-center gap-1.5 bg-[#F3F1EC] p-1.5 rounded-xl border border-[#E5E1D8]">
                  {["ALL", "Environmental", "Civil", "Mechanical", "CS / IoT"].map((disc) => (
                    <button
                      key={disc}
                      type="button"
                      onClick={() => setDisciplineFilter(disc)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                        disciplineFilter === disc
                          ? "bg-[#1B4332] text-white"
                          : "text-stone-600 hover:text-stone-950"
                      }`}
                    >
                      {disc === "ALL" ? "All Disciplines" : disc}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {filteredInbox.map((ch) => (
                  <div
                    key={ch.challengeId}
                    className="bg-white rounded-2xl border border-[#E5E1D8] overflow-hidden shadow-sm hover:shadow-lg transition-all flex flex-col sm:flex-row"
                  >
                    {/* Site Photo */}
                    <div className="sm:w-52 relative shrink-0 min-h-[190px] bg-stone-200">
                      <img
                        src={ch.photo}
                        alt={ch.title}
                        onError={(e) => handleImageError(e, ch.district)}
                        className="w-full h-full object-cover absolute inset-0"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/25" />
                      <div className="relative z-10 h-full p-3.5 flex flex-col justify-between">
                        <span className="self-start px-2.5 py-1 rounded-md bg-[#F4A261] text-[#143326] text-[11px] font-mono font-bold shadow">
                          AI MATCH: {ch.matchScore}%
                        </span>
                        <div className="text-white text-xs font-semibold flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-[#F4A261]" />
                          <span>
                            {ch.villageOrWard}, {ch.district}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Problem Details */}
                    <div className="flex-1 p-5 flex flex-col justify-between space-y-4">
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="px-2.5 py-0.5 rounded-md bg-[#1B4332]/10 text-[#1B4332] text-[11px] font-bold">
                            {ch.discipline} Engineering
                          </span>
                          <span className="px-2.5 py-0.5 rounded-md bg-[#F4A261]/25 text-[#9A3412] font-mono text-[11px] font-bold">
                            URGENCY: {ch.priorityScore.toFixed(0)}/100
                          </span>
                        </div>

                        <h3 className="font-heading-sans text-base sm:text-lg font-bold text-stone-950 leading-snug">
                          {ch.title}
                        </h3>
                        <p className="text-xs text-stone-600 line-clamp-2 leading-relaxed">
                          {ch.description}
                        </p>

                        {/* AI Technical Specs */}
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {ch.techSpecs.map((spec, idx) => (
                            <span
                              key={idx}
                              className="px-2 py-0.5 rounded bg-[#F9F8F6] border border-[#E5E1D8] text-[10px] font-mono font-semibold text-stone-700"
                            >
                              {spec}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="pt-3 border-t border-[#E5E1D8] flex items-center justify-between gap-3">
                        <span className="text-[11px] font-mono text-stone-500">
                          {ch.distanceKm} km from campus
                        </span>
                        <button
                          type="button"
                          onClick={() => handleClaimChallenge(ch)}
                          disabled={claimingId === ch.challengeId}
                          className="px-4 py-2 rounded-xl bg-[#1B4332] hover:bg-[#143326] text-white text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer"
                        >
                          {claimingId === ch.challengeId ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Wrench className="w-3.5 h-3.5 text-[#F4A261]" />
                          )}
                          <span>Accept & Propose Solution →</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* ====================================================================
              C. PROBLEM WORKSPACE & SOLUTION SUBMISSION SPLIT-VIEW
              ==================================================================== */}
          {showWorkspace && (
            <section className="space-y-6">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-[#D97706] block mb-1">
                    {lang === "hi" ? "सक्रिय इंजीनियरिंग कार्यक्षेत्र" : "Active Field Engineering Workspace"}
                  </span>
                  <h2 className="font-editorial text-3xl uppercase text-[#1B4332]">
                    {project.title}
                  </h2>
                </div>

                <button
                  onClick={handleAdvanceStage}
                  disabled={advancingStage || stageIdx >= STAGES.length - 1}
                  className="px-5 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#143326] text-white font-bold text-xs inline-flex items-center gap-2 transition cursor-pointer disabled:opacity-50 self-start"
                >
                  {advancingStage ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <ArrowRight className="w-4 h-4 text-[#F4A261]" />
                  )}
                  <span>Advance Stage ({project.stage})</span>
                </button>
              </div>

              {/* 6-Stage Progression Bar */}
              <div className="bg-white rounded-2xl border border-[#E5E1D8] p-4 shadow-2xs">
                <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
                  {STAGES.map((s, idx) => {
                    const isCompleted = idx < stageIdx;
                    const isCurrent = idx === stageIdx;
                    return (
                      <div
                        key={s}
                        className={`p-2.5 rounded-xl border text-center transition ${
                          isCurrent
                            ? "bg-[#1B4332] border-[#1B4332] text-white font-bold shadow-xs"
                            : isCompleted
                            ? "bg-[#F3F1EC] border-[#1B4332]/30 text-[#1B4332] font-semibold"
                            : "bg-[#F9F8F6] border-[#E5E1D8] text-stone-400"
                        }`}
                      >
                        <div className="text-[10px] font-mono opacity-80">Stage {idx + 1}</div>
                        <div className="text-xs truncate">{s.replace("_", " ")}</div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Split-View: Left Diagnostics / Right Proposal Form */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* LEFT: Citizen Evidence, Voice Transcript & AI Diagnostics */}
                <div className="lg:col-span-6 space-y-5">
                  <div className="bg-white rounded-2xl border border-[#E5E1D8] p-6 shadow-sm space-y-5">
                    <div className="flex items-center justify-between pb-3 border-b border-[#E5E1D8]">
                      <h3 className="font-editorial text-xl uppercase text-[#1B4332] flex items-center gap-2">
                        <Layers className="w-5 h-5 text-[#D97706]" />
                        <span>Citizen Site Diagnostics</span>
                      </h3>
                      <Link
                        to="/challenges/$id"
                        params={{ id: String(project.challengeId) }}
                        className="text-xs font-bold text-[#1B4332] hover:underline"
                      >
                        Full Dossier #{project.challengeId} →
                      </Link>
                    </div>

                    {/* Photos Grid */}
                    <div className="grid grid-cols-3 gap-2.5">
                      {project.photos.map((src, i) => (
                        <div
                          key={i}
                          className="aspect-video rounded-xl overflow-hidden border border-[#E5E1D8] bg-stone-100"
                        >
                          <img
                            src={src}
                            alt={`Site ${i + 1}`}
                            onError={(e) => handleImageError(e, project.district)}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ))}
                    </div>

                    {/* Citizen Voice Transcript */}
                    <div className="p-4 rounded-xl bg-[#F9F8F6] border border-[#E5E1D8] space-y-1.5">
                      <div className="flex items-center gap-2 text-xs font-bold text-[#1B4332]">
                        <Volume2 className="w-4 h-4 text-[#D97706]" />
                        <span>Citizen Voice Transcript & AI Translation</span>
                      </div>
                      <p className="text-xs sm:text-sm text-stone-700 leading-relaxed">
                        {project.transcript}
                      </p>
                    </div>

                    {/* AI Technical Diagnostics */}
                    <div className="space-y-2">
                      <div className="text-xs font-bold uppercase tracking-wider text-stone-500">
                        AI-Extracted Engineering Parameters
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        {project.techSpecs.map((spec, idx) => (
                          <div
                            key={idx}
                            className="p-2.5 rounded-xl bg-[#F3F1EC] border border-[#E5E1D8] text-xs font-mono font-semibold text-[#1B4332]"
                          >
                            {spec}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Milestones Checklist */}
                    <div className="pt-3 border-t border-[#E5E1D8] space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="text-sm font-bold text-stone-900 flex items-center gap-1.5">
                          <Briefcase className="w-4 h-4 text-[#1B4332]" />
                          <span>Lab Milestones</span>
                        </h4>
                        <span className="text-xs font-mono text-stone-500">
                          {project.milestones.filter((m) => m.status === "APPROVED").length}/
                          {project.milestones.length} Approved
                        </span>
                      </div>

                      <div className="space-y-2">
                        {project.milestones.map((m) => (
                          <div
                            key={m.milestoneId}
                            className="p-3 rounded-xl bg-[#F9F8F6] border border-[#E5E1D8] flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                          >
                            <div className="space-y-0.5">
                              <div className="flex items-center gap-2">
                                <span
                                  className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                                    m.status === "APPROVED"
                                      ? "bg-[#1B4332] text-white"
                                      : m.status === "SUBMITTED"
                                      ? "bg-[#F4A261]/30 text-[#9A3412]"
                                      : "bg-white border border-[#E5E1D8] text-stone-600"
                                  }`}
                                >
                                  {m.status}
                                </span>
                                <span className="text-xs font-bold text-stone-900">{m.title}</span>
                              </div>
                              {m.deliverableUrl && (
                                <button
                                  type="button"
                                  onClick={() => setViewProofMilestone(m)}
                                  className="text-[11px] font-bold text-[#1B4332] hover:underline inline-flex items-center gap-1 cursor-pointer"
                                >
                                  <ExternalLink className="w-3 h-3" />
                                  View Lab Certificate
                                </button>
                              )}
                            </div>

                            {m.status === "PENDING" && (
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedMilestone(m);
                                  setUploadModalOpen(true);
                                }}
                                className="px-3 py-1.5 rounded-lg bg-[#1B4332] text-white text-xs font-bold inline-flex items-center gap-1 shrink-0 cursor-pointer"
                              >
                                <Upload className="w-3 h-3 text-[#F4A261]" />
                                Upload Proof
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* RIGHT: Submit Engineering Prototype / Field Solution Form */}
                <div className="lg:col-span-6">
                  <form
                    onSubmit={handleSubmitSolutionProposal}
                    className="bg-white rounded-2xl border border-[#E5E1D8] p-6 shadow-sm space-y-5"
                  >
                    <div className="flex items-center justify-between pb-3 border-b border-[#E5E1D8]">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-widest text-[#D97706]">
                          College Lab Submission
                        </span>
                        <h3 className="font-editorial text-2xl uppercase text-[#1B4332]">
                          Submit Engineering Prototype / Field Solution
                        </h3>
                      </div>
                      <Sparkles className="w-6 h-6 text-[#F4A261]" />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-stone-800 mb-1.5">
                        Solution / Prototype Title
                      </label>
                      <input
                        type="text"
                        value={solutionTitle}
                        onChange={(e) => setSolutionTitle(e.target.value)}
                        className="w-full p-3 rounded-xl border border-[#DDD8CE] bg-[#F9F8F6] focus:bg-white text-sm font-semibold text-stone-900 outline-none focus:border-[#1B4332]"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-stone-800 mb-1.5 flex items-center gap-1">
                          <IndianRupee className="w-3.5 h-3.5 text-[#1B4332]" />
                          Estimated Deployment Cost
                        </label>
                        <input
                          type="text"
                          value={solutionCost}
                          onChange={(e) => setSolutionCost(e.target.value)}
                          className="w-full p-3 rounded-xl border border-[#DDD8CE] bg-[#F9F8F6] text-sm font-mono font-semibold text-stone-900 outline-none focus:border-[#1B4332]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-stone-800 mb-1.5 flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-[#1B4332]" />
                          Field Timeline
                        </label>
                        <input
                          type="text"
                          value={solutionTimeline}
                          onChange={(e) => setSolutionTimeline(e.target.value)}
                          className="w-full p-3 rounded-xl border border-[#DDD8CE] bg-[#F9F8F6] text-sm font-semibold text-stone-900 outline-none focus:border-[#1B4332]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-stone-800 mb-1.5">
                        Technical Methodology & Bill of Materials
                      </label>
                      <textarea
                        rows={3}
                        value={solutionNotes}
                        onChange={(e) => setSolutionNotes(e.target.value)}
                        className="w-full p-3 rounded-xl border border-[#DDD8CE] bg-[#F9F8F6] focus:bg-white text-sm text-stone-800 outline-none focus:border-[#1B4332] leading-relaxed"
                      />
                    </div>

                    {/* CAD / PDF Upload Dropzone */}
                    <label className="block p-4 rounded-xl border-2 border-dashed border-[#CFC8BA] hover:border-[#1B4332] bg-[#F9F8F6] cursor-pointer transition">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-10 h-10 rounded-xl bg-[#1B4332] text-[#F4A261] flex items-center justify-center shrink-0">
                            <FileCode2 className="w-5 h-5" />
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-stone-900 truncate">
                              {cadFileName || "Upload CAD / Schematic / Lab PDF"}
                            </div>
                            <div className="text-[11px] text-stone-500">
                              Supports .PDF, .DWG, .STEP, .ZIP blueprints
                            </div>
                          </div>
                        </div>
                        <span className="px-3 py-1.5 rounded-lg bg-white border border-[#E5E1D8] text-xs font-bold text-[#1B4332] shrink-0">
                          Attach File
                        </span>
                      </div>
                      <input
                        type="file"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) {
                            setCadFileName(f.name);
                            toast.success(`Attached blueprint: ${f.name}`);
                          }
                        }}
                      />
                    </label>

                    {/* Team Members */}
                    <div className="space-y-2">
                      <label className="block text-xs font-bold text-stone-800 flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-[#1B4332]" />
                        Student & Faculty Field Team
                      </label>
                      <div className="flex flex-wrap gap-1.5">
                        {project.teamMembers.map((m, i) => (
                          <span
                            key={i}
                            className="px-2.5 py-1 rounded-lg bg-[#F3F1EC] border border-[#E5E1D8] text-xs font-medium text-stone-800"
                          >
                            {m}
                          </span>
                        ))}
                      </div>
                      <div className="flex items-center gap-2 pt-1">
                        <input
                          type="text"
                          value={newMember}
                          onChange={(e) => setNewMember(e.target.value)}
                          placeholder="Add student researcher (e.g. Ankit Patel - Mech)"
                          className="flex-1 px-3 py-2 rounded-xl border border-[#DDD8CE] bg-[#F9F8F6] text-xs outline-none focus:border-[#1B4332]"
                        />
                        <button
                          type="button"
                          onClick={handleAddTeamMember}
                          className="px-3 py-2 rounded-xl bg-[#F3F1EC] hover:bg-[#E5E1D8] text-xs font-bold text-[#1B4332] inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          Add
                        </button>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={submittingProposal}
                      className="w-full py-3.5 px-6 rounded-xl bg-[#1B4332] hover:bg-[#143326] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md transition cursor-pointer min-h-[50px]"
                    >
                      {submittingProposal ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <>
                          <CheckCircle2 className="w-5 h-5 text-[#F4A261]" />
                          <span>Submit Engineering Prototype / Field Solution →</span>
                        </>
                      )}
                    </button>
                  </form>
                </div>
              </div>
            </section>
          )}

          {/* ====================================================================
              D. SOLVED PROJECTS & CAMPUS IMPACT SHOWCASE (Plan India-Style Cards)
              ==================================================================== */}
          {showShowcase && (
            <section className="space-y-6 pb-8">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-[#D97706] block mb-1">
                    {lang === "hi" ? "प्रमाणित कैंपस प्रभाव" : "Verified Campus Field Deployments"}
                  </span>
                  <h2 className="font-editorial text-3xl uppercase text-[#1B4332]">
                    {lang === "hi"
                      ? "सफल छात्र प्रोजेक्ट्स एवं प्रभाव प्रदर्शनी"
                      : "Solved Projects & Campus Impact Showcase"}
                  </h2>
                </div>
                <Link
                  to="/impact"
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1B4332] hover:underline"
                >
                  <span>Full Public Impact Ledger</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {EDITORIAL_CASE_STUDIES.map((story) => {
                  const showAfter = afterViewIds[story.id] ?? true;
                  return (
                    <article
                      key={story.id}
                      className="group relative h-[450px] rounded-2xl overflow-hidden shadow-lg border border-[#E5E1D8]"
                    >
                      <img
                        src={showAfter ? story.afterImage : story.image}
                        alt={story.titleEn}
                        onError={(e) => handleImageError(e, story.tagEn)}
                        className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      />
                      <div className="editorial-photo-overlay absolute inset-0" />

                      <div className="relative z-10 h-full p-6 flex flex-col justify-between text-white">
                        <div className="flex items-center justify-between gap-2">
                          <span className="px-3 py-1 rounded-md bg-[#F4A261] text-[#143326] text-[11px] font-bold uppercase tracking-wider">
                            {lang === "hi" ? story.tagHi : story.tagEn}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setAfterViewIds((prev) => ({ ...prev, [story.id]: !showAfter }))
                            }
                            className="px-2.5 py-1 rounded-md bg-black/55 backdrop-blur-md border border-white/25 text-[11px] font-bold text-white hover:bg-black/80 cursor-pointer"
                          >
                            {showAfter ? "After Solution ✓" : "Before Photo"}
                          </button>
                        </div>

                        <div className="space-y-3">
                          <div className="inline-block px-2.5 py-0.5 rounded bg-emerald-400/20 border border-emerald-300/30 text-emerald-200 text-[11px] font-mono font-bold">
                            {story.metricBadge}
                          </div>
                          <h3 className="font-editorial text-2xl leading-tight">
                            {lang === "hi" ? story.titleHi : story.titleEn}
                          </h3>
                          <p className="text-xs text-stone-200 line-clamp-2 leading-relaxed">
                            {lang === "hi" ? story.summaryHi : story.summaryEn}
                          </p>
                          <div className="pt-3 border-t border-white/15 flex items-center justify-between text-xs">
                            <div className="min-w-0 pr-2">
                              <div className="font-bold text-[#F4A261] truncate">{story.college}</div>
                              <div className="text-[11px] text-stone-300 truncate">
                                Team: {story.studentTeam}
                              </div>
                            </div>
                            <Link
                              to="/challenges/$id"
                              params={{ id: String(story.challengeId) }}
                              className="px-3 py-1.5 rounded-lg bg-white text-[#143326] hover:bg-[#F4A261] font-bold text-xs shrink-0 transition"
                            >
                              Case Study →
                            </Link>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      </div>

      {/* Milestone Upload Modal */}
      {uploadModalOpen && selectedMilestone && (
        <div
          onClick={() => setUploadModalOpen(false)}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-md w-full bg-white rounded-2xl p-6 shadow-2xl border border-[#E5E1D8] space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#E5E1D8]">
              <h3 className="font-editorial text-xl uppercase text-[#1B4332]">
                Upload Milestone Proof
              </h3>
              <button
                onClick={() => setUploadModalOpen(false)}
                className="w-8 h-8 rounded-lg bg-[#F3F1EC] text-stone-600 flex items-center justify-center cursor-pointer"
              >
                ✕
              </button>
            </div>
            <p className="text-xs font-bold text-stone-900">{selectedMilestone.title}</p>
            <input
              type="url"
              placeholder="https://github.com/civicsolve/... or lab report URL"
              value={deliverableUrl}
              onChange={(e) => setDeliverableUrl(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-[#DDD8CE] rounded-xl text-xs outline-none focus:border-[#1B4332]"
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setUploadModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-[#E5E1D8] text-xs font-bold text-stone-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmitDeliverable}
                className="px-4 py-2 rounded-xl bg-[#1B4332] text-white text-xs font-bold cursor-pointer"
              >
                Submit Proof
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Certificate Modal */}
      {viewProofMilestone && (
        <div
          onClick={() => setViewProofMilestone(null)}
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-lg w-full bg-white rounded-2xl p-6 shadow-2xl border border-[#E5E1D8] space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#E5E1D8]">
              <h3 className="font-editorial text-xl uppercase text-[#1B4332] flex items-center gap-2">
                <Award className="w-5 h-5 text-[#F4A261]" />
                Audited Laboratory Certificate
              </h3>
              <button
                onClick={() => setViewProofMilestone(null)}
                className="w-8 h-8 rounded-lg bg-[#F3F1EC] text-stone-600 flex items-center justify-center cursor-pointer"
              >
                ✕
              </button>
            </div>
            <div className="p-3.5 bg-[#F9F8F6] rounded-xl border border-[#E5E1D8] space-y-1">
              <div className="text-[11px] font-mono text-stone-500">
                Milestone #{viewProofMilestone.milestoneId} · {viewProofMilestone.status}
              </div>
              <div className="text-sm font-bold text-stone-900">{viewProofMilestone.title}</div>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl border border-[#E5E1D8] bg-[#F3F1EC]">
                <div className="text-stone-500 text-[11px]">Arsenic (As) Level</div>
                <div className="font-mono font-bold text-[#1B4332]">0.004 mg/L (Safe)</div>
              </div>
              <div className="p-3 rounded-xl border border-[#E5E1D8] bg-[#F3F1EC]">
                <div className="text-stone-500 text-[11px]">Turbidity</div>
                <div className="font-mono font-bold text-[#1B4332]">1.2 NTU (Clear)</div>
              </div>
            </div>
            <button
              onClick={() => setViewProofMilestone(null)}
              className="w-full py-2.5 rounded-xl bg-[#1B4332] text-white text-xs font-bold cursor-pointer"
            >
              Close Certificate
            </button>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}

export default UniversityDashboardPage;
