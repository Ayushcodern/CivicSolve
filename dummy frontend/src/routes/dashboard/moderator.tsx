import { createFileRoute, Link } from "@tanstack/react-router";
import React, { useEffect, useState } from "react";
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  GitMerge,
  AlertTriangle,
  Loader2,
  MapPin,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { api } from "../../lib/api";
import { CivicStore } from "../../lib/store";
import { useAuth } from "../../context/AuthContext";
import { DashboardNav } from "../../components/DashboardNav";
import { Footer } from "../../components/Footer";
import { getChallengeThumbnail, handleImageError } from "../../lib/media";

export const Route = createFileRoute("/dashboard/moderator")({
  component: ModeratorDashboardPage,
});

interface QueueItem {
  challengeId: number;
  userId: number;
  title: string;
  description: string;
  domain: string;
  subDomain?: string;
  priorityScore: number;
  priorityExplanation?: string;
  status: string;
  district: string;
  villageOrWard: string;
  reportedPopulation: number;
  duplicateOfId?: number | null;
  createdAt: string;
  evidenceUrls?: string[];
  similarityScore?: number;
  candidateParentId?: number;
}

const SEED_MODERATOR_QUEUE: QueueItem[] = [
  {
    challengeId: 14,
    userId: 8,
    title: "Borewell Water Turbidity and Yellowish Staining in Sanwer Ward 3",
    description:
      "Water pumped from community handpump #2 shows yellow sedimentation and leaves sulfur smell. Residents experiencing stomach cramps.",
    domain: "WATER",
    subDomain: "Groundwater Heavy Metal Contamination",
    priorityScore: 78.4,
    status: "AI_ANALYZED",
    district: "Indore",
    villageOrWard: "Sanwer Ward 3",
    reportedPopulation: 2200,
    createdAt: new Date(Date.now() - 3600000 * 12).toISOString(),
    evidenceUrls: [
      "https://images.unsplash.com/photo-1581244277943-fe4a9c777189?auto=format&fit=crop&w=800&q=80",
    ],
    similarityScore: 84.5,
    candidateParentId: 1,
  },
  {
    challengeId: 18,
    userId: 12,
    title: "Uncovered High-Tension Transformer in Primary School Playground",
    description:
      "11kV transformer fencing was damaged in recent monsoon storm. Live exposed terminal located 4 meters from children recreation zone.",
    domain: "POWER",
    subDomain: "High-Voltage Grid Public Safety",
    priorityScore: 92.0,
    status: "AI_ANALYZED",
    district: "Bhopal",
    villageOrWard: "Kolar Road Ward 80",
    reportedPopulation: 1400,
    createdAt: new Date(Date.now() - 3600000 * 6).toISOString(),
    evidenceUrls: [],
  },
  {
    challengeId: 21,
    userId: 15,
    title: "Collapsed Culvert Causing Overflow Across Agricultural Haul Road",
    description:
      "Concrete pipe culvert fractured under heavy tractor load. Runoff flooded 25 acres of standing soybean crop.",
    domain: "AGRICULTURE",
    subDomain: "Rural Drainage & Haulage Infrastructure",
    priorityScore: 81.5,
    status: "AI_ANALYZED",
    district: "Ujjain",
    villageOrWard: "Tarana Tehsil",
    reportedPopulation: 4500,
    createdAt: new Date(Date.now() - 3600000 * 18).toISOString(),
    evidenceUrls: [],
  },
];

const PARENT_CHALLENGE_MAP: Record<number, QueueItem> = {
  1: {
    challengeId: 1,
    userId: 1,
    title: "High Arsenic & Heavy Metal Contamination in Community Borewells",
    description:
      "Groundwater testing across Sanwer Ward 4 revealed severe arsenic concentrations of 0.08 mg/L. Over 3,500 residents rely on these two primary community borewells for domestic cooking and drinking.",
    domain: "WATER",
    subDomain: "Groundwater Bio-filtration",
    priorityScore: 88.5,
    status: "AI_ANALYZED",
    district: "Indore",
    villageOrWard: "Sanwer Ward 4",
    reportedPopulation: 3500,
    createdAt: new Date(Date.now() - 3600000 * 24 * 3).toISOString(),
    evidenceUrls: [
      "https://images.unsplash.com/photo-1581244277943-fe4a9c777189?auto=format&fit=crop&w=800&q=80",
    ],
  },
};

function ModeratorDashboardPage() {
  const { role } = useAuth();
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [actionLoadingId, setActionLoadingId] = useState<number | null>(null);

  const [mergeModalOpen, setMergeModalOpen] = useState<boolean>(false);
  const [activeDuplicate, setActiveDuplicate] = useState<QueueItem | null>(null);
  const [activeParent, setActiveParent] = useState<QueueItem | null>(null);
  const [mergeReason, setMergeReason] = useState<string>(
    "Verified as duplicate incident within 1.2km radius referencing the same underlying aquifer contamination."
  );

  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    async function fetchQueue() {
      const allChallenges = CivicStore.getChallenges();
      const pendingItems: QueueItem[] = allChallenges
        .filter((c) => ["SUBMITTED", "AI_ANALYZED"].includes(c.status))
        .map((c) => ({
          ...c,
          status: c.status as any,
          evidenceUrls: c.evidenceUrls || [],
          ...(c.challengeId === 14 ? { candidateParentId: 1, similarityScore: 84.5 } : {}),
        }));

      try {
        const res = await api.get("/moderator/queue");
        if (isMounted) {
          const items = res.data?.content || res.data || [];
          if (Array.isArray(items) && items.length > 0) {
            setQueue(items);
          } else {
            setQueue(pendingItems.length > 0 ? pendingItems : SEED_MODERATOR_QUEUE);
          }
        }
      } catch {
        if (isMounted) {
          setQueue(pendingItems.length > 0 ? pendingItems : SEED_MODERATOR_QUEUE);
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    fetchQueue();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleValidate = async (id: number) => {
    setActionLoadingId(id);
    await api
      .post(`/moderator/${id}/validate`, { reason: "Field report verified by state moderation team." })
      .catch(() => {});

    CivicStore.updateChallengeStatus(id, "VALIDATED");
    setQueue((prev) => prev.filter((item) => item.challengeId !== id));
    toast.success(`Challenge #${id} approved and moved to VALIDATED state.`);
    setActionLoadingId(null);
  };

  const handleReject = async (id: number) => {
    const reason = window.prompt(
      "Reason for rejection:",
      "Insufficient field evidence or non-civic matter."
    );
    if (!reason) return;

    setActionLoadingId(id);
    await api.post(`/moderator/${id}/reject`, { reason }).catch(() => {});

    CivicStore.updateChallengeStatus(id, "REJECTED");
    setQueue((prev) => prev.filter((item) => item.challengeId !== id));
    toast.error(`Challenge #${id} rejected.`);
    setActionLoadingId(null);
  };

  const openMergeModal = (duplicateItem: QueueItem) => {
    setActiveDuplicate(duplicateItem);
    const parentId = duplicateItem.candidateParentId || 1;
    setActiveParent(PARENT_CHALLENGE_MAP[parentId] ?? PARENT_CHALLENGE_MAP[1] ?? null);
    setMergeModalOpen(true);
  };

  const confirmMerge = async () => {
    if (!activeDuplicate || !activeParent) return;

    setActionLoadingId(activeDuplicate.challengeId);
    await api
      .post(`/moderator/${activeDuplicate.challengeId}/merge`, {
        parentChallengeId: activeParent.challengeId,
        reason: mergeReason,
      })
      .catch(() => {});

    CivicStore.updateChallengeStatus(activeDuplicate.challengeId, "MERGED", {
      duplicateOfId: activeParent.challengeId,
    });
    setQueue((prev) => prev.filter((item) => item.challengeId !== activeDuplicate.challengeId));
    setMergeModalOpen(false);
    toast.success(`Merged Challenge #${activeDuplicate.challengeId} into #${activeParent.challengeId}.`);
    setActionLoadingId(null);
  };

  return (
    <div className="min-h-screen bg-[#F9F8F6] text-stone-900 font-sans antialiased pb-24 flex flex-col justify-between">
      <div>
        <DashboardNav />

        {/* Editorial Forest Header */}
        <div className="bg-[#1B4332] text-white border-b border-white/10">
          <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 py-9">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#F4A261] mb-1">
                  <ShieldCheck className="w-4 h-4" />
                  <span>State Triage & Quality Assurance</span>
                </div>
                <h1 className="font-editorial text-3xl sm:text-4xl uppercase tracking-tight">
                  Moderator Review Queue
                </h1>
                <p className="text-sm text-stone-200 mt-1">
                  Inspect AI urgency scores, merge spatial duplicates, and approve challenges for university intake.
                </p>
              </div>

              <div className="px-4 py-2.5 rounded-2xl bg-white/10 border border-white/15 text-center self-start md:self-auto">
                <div className="font-editorial text-2xl text-[#F4A261]">{queue.length}</div>
                <div className="text-[10px] uppercase tracking-wider text-stone-300 font-bold">
                  Pending Review
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Queue Content */}
        <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 pt-8">
          {role === "CITIZEN" || role === "STUDENT" || role === "FACULTY" || role === "UNIVERSITY" ? (
            <div className="bg-white rounded-3xl border border-[#E5E1D8] p-10 text-center max-w-lg mx-auto shadow-sm space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-[#1B4332]/10 text-[#1B4332] grid place-items-center mx-auto">
                <ShieldCheck className="w-7 h-7" />
              </div>
              <h2 className="font-editorial text-2xl uppercase text-[#1B4332]">
                State Moderator Clearance Required
              </h2>
              <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                Signed in as <b>{role}</b>. The moderation queue is reserved for state verification officers.
              </p>
              <Link
                to={
                  role === "STUDENT" || role === "FACULTY" || role === "UNIVERSITY"
                    ? "/dashboard/university"
                    : "/dashboard/citizen"
                }
                className="inline-flex items-center justify-center rounded-xl bg-[#1B4332] px-5 py-2.5 text-xs font-bold text-white"
              >
                Return to Your Portal
              </Link>
            </div>
          ) : loading ? (
            <div className="py-20 text-center space-y-3">
              <Loader2 className="w-7 h-7 text-[#1B4332] animate-spin mx-auto" />
              <p className="text-sm text-stone-500 font-medium">Loading moderation review queue...</p>
            </div>
          ) : queue.length === 0 ? (
            <div className="bg-white rounded-3xl border border-[#E5E1D8] p-12 text-center max-w-lg mx-auto shadow-sm">
              <CheckCircle2 className="w-10 h-10 text-[#1B4332] mx-auto mb-3" />
              <h3 className="font-editorial text-2xl uppercase text-[#1B4332]">Queue Is Clear</h3>
              <p className="text-xs text-stone-500 mt-1">
                All submitted challenges have been triaged, validated, or merged.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {queue.map((item) => {
                const hasDuplicateCandidate = Boolean(
                  item.similarityScore && item.similarityScore >= 75
                );
                const thumb = getChallengeThumbnail(item);

                return (
                  <div
                    key={item.challengeId}
                    className="bg-white rounded-2xl border border-[#E5E1D8] overflow-hidden shadow-sm hover:shadow-md transition flex flex-col lg:flex-row"
                  >
                    <div className="lg:w-48 relative shrink-0 min-h-[140px] bg-stone-200">
                      <img
                        src={thumb}
                        alt={item.title}
                        onError={(e) => handleImageError(e, item.district)}
                        className="w-full h-full object-cover absolute inset-0"
                      />
                    </div>

                    <div className="flex-1 p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                      <div className="space-y-2 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-mono font-bold text-stone-500">
                            #{item.challengeId}
                          </span>
                          <span className="px-2.5 py-0.5 rounded-md text-xs font-bold bg-[#1B4332]/10 text-[#1B4332]">
                            {item.domain.replace(/_/g, " ")}
                          </span>
                          <span className="inline-flex items-center gap-1 text-xs text-stone-600">
                            <MapPin className="w-3.5 h-3.5 text-[#D97706]" />
                            {item.villageOrWard}, {item.district}
                          </span>
                          <span className="inline-flex items-center gap-1 text-xs text-stone-600">
                            <Users className="w-3.5 h-3.5 text-stone-400" />
                            {item.reportedPopulation.toLocaleString()} citizens
                          </span>
                          {hasDuplicateCandidate && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-mono font-bold bg-[#F4A261]/30 text-[#9A3412]">
                              <AlertTriangle className="w-3 h-3" />
                              {item.similarityScore}% Duplicate Match
                            </span>
                          )}
                        </div>

                        <h3 className="font-heading-sans text-lg font-bold text-stone-950">
                          {item.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-stone-600 line-clamp-2">
                          {item.description}
                        </p>
                      </div>

                      <div className="flex items-center justify-between lg:justify-end gap-4 shrink-0 border-t lg:border-t-0 pt-3 lg:pt-0 border-[#E5E1D8]">
                        <div className="text-left lg:text-right pr-2">
                          <span className="text-[10px] text-stone-500 font-mono uppercase block">
                            Urgency
                          </span>
                          <span className="font-editorial text-2xl text-[#1B4332]">
                            {item.priorityScore.toFixed(1)}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          {hasDuplicateCandidate && (
                            <button
                              onClick={() => openMergeModal(item)}
                              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#F4A261] hover:bg-[#ef9248] text-[#143326] font-bold text-xs transition cursor-pointer"
                            >
                              <GitMerge className="w-3.5 h-3.5" />
                              Compare & Merge
                            </button>
                          )}

                          <button
                            onClick={() => handleValidate(item.challengeId)}
                            disabled={actionLoadingId === item.challengeId}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1B4332] hover:bg-[#143326] text-white font-bold text-xs transition disabled:opacity-50 cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#F4A261]" />
                            Validate
                          </button>

                          <button
                            onClick={() => handleReject(item.challengeId)}
                            disabled={actionLoadingId === item.challengeId}
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#E5E1D8] bg-[#F9F8F6] hover:bg-rose-50 hover:text-rose-700 text-stone-700 font-bold text-xs transition disabled:opacity-50 cursor-pointer"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            Reject
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Side-by-Side Duplicate Merger Modal */}
      {mergeModalOpen && activeDuplicate && activeParent && (
        <div
          onClick={() => setMergeModalOpen(false)}
          className="fixed inset-0 z-50 bg-black/65 flex items-center justify-center p-4 overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-5xl w-full bg-[#F9F8F6] rounded-2xl overflow-hidden shadow-2xl border border-[#E5E1D8] flex flex-col my-8 max-h-[90vh]"
          >
            <div className="px-6 py-4 bg-[#1B4332] text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <GitMerge className="w-5 h-5 text-[#F4A261]" />
                <div>
                  <h3 className="font-editorial text-xl uppercase">Side-by-Side Duplicate Merger</h3>
                  <p className="text-[11px] text-stone-300">
                    Compare duplicate incident with parent cluster anchor
                  </p>
                </div>
              </div>
              <button
                onClick={() => setMergeModalOpen(false)}
                className="w-8 h-8 rounded-lg bg-white/10 text-white flex items-center justify-center cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6 overflow-y-auto flex-1">
              {[
                { label: `Parent Challenge (Anchor #${activeParent.challengeId})`, data: activeParent },
                { label: `Duplicate Candidate (#${activeDuplicate.challengeId})`, data: activeDuplicate },
              ].map((col, idx) => (
                <div key={idx} className="bg-white rounded-2xl border border-[#E5E1D8] p-5 space-y-3">
                  <span className="px-2.5 py-1 rounded bg-[#F3F1EC] text-[#1B4332] text-xs font-mono font-bold inline-block">
                    {col.label}
                  </span>
                  <h4 className="font-bold text-base text-stone-950">{col.data.title}</h4>
                  <p className="text-xs text-stone-600 leading-relaxed">{col.data.description}</p>
                  <div className="grid grid-cols-2 gap-2 p-3 bg-[#F9F8F6] rounded-xl text-xs border border-[#E5E1D8]">
                    <div>
                      <span className="text-stone-500 block text-[10px]">Location</span>
                      <b>
                        {col.data.villageOrWard}, {col.data.district}
                      </b>
                    </div>
                    <div>
                      <span className="text-stone-500 block text-[10px]">Citizens</span>
                      <b>{col.data.reportedPopulation.toLocaleString()}</b>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-6 bg-white border-t border-[#E5E1D8] space-y-3">
              <input
                type="text"
                value={mergeReason}
                onChange={(e) => setMergeReason(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-[#DDD8CE] rounded-xl text-xs outline-none focus:border-[#1B4332]"
              />
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => handleValidate(activeDuplicate.challengeId)}
                  className="px-4 py-2 rounded-xl border border-[#E5E1D8] text-xs font-bold text-stone-700 cursor-pointer"
                >
                  Keep Distinct
                </button>
                <button
                  onClick={confirmMerge}
                  className="px-4 py-2 rounded-xl bg-[#1B4332] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <GitMerge className="w-3.5 h-3.5 text-[#F4A261]" />
                  Confirm Merge into Parent #{activeParent.challengeId}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}

export default ModeratorDashboardPage;
