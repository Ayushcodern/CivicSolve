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
import type { Challenge } from "../../lib/store";
import {
  fetchModerationQueue,
  fetchChallenges,
  validateChallenge,
  rejectChallenge,
  mergeChallenge,
  apiErrorMessage,
} from "../../lib/data";
import { useAuth } from "../../context/AuthContext";
import { DashboardNav } from "../../components/DashboardNav";
import { Footer } from "../../components/Footer";
import { getChallengeThumbnail, handleImageError } from "../../lib/media";

export const Route = createFileRoute("/dashboard/moderator")({
  component: ModeratorDashboardPage,
});

type QueueItem = Challenge;

function ModeratorDashboardPage() {
  const { role } = useAuth();
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionLoadingId, setActionLoadingId] = useState<number | null>(null);

  const [mergeModalOpen, setMergeModalOpen] = useState<boolean>(false);
  const [activeDuplicate, setActiveDuplicate] = useState<QueueItem | null>(null);
  const [parentOptions, setParentOptions] = useState<QueueItem[]>([]);
  const [parentId, setParentId] = useState<number | null>(null);
  const [mergeReason, setMergeReason] = useState<string>("");

  const activeParent = parentOptions.find((p) => p.challengeId === parentId) ?? null;

  const loadQueue = () => {
    setLoading(true);
    setLoadError(null);
    fetchModerationQueue()
      .then(setQueue)
      .catch((err) => setLoadError(apiErrorMessage(err, "Could not load the moderation queue.")))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadQueue();
  }, []);

  const handleValidate = async (id: number) => {
    setActionLoadingId(id);
    try {
      await validateChallenge(id, "Field report verified by state moderation team.");
      setQueue((prev) => prev.filter((item) => item.challengeId !== id));
      setMergeModalOpen(false);
      toast.success(`Challenge #${id} approved and moved to VALIDATED state.`);
    } catch (err) {
      toast.error(apiErrorMessage(err, `Could not validate challenge #${id}.`));
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleReject = async (id: number) => {
    const reason = window.prompt("Reason for rejection:", "Insufficient field evidence or non-civic matter.");
    if (!reason) return;

    setActionLoadingId(id);
    try {
      await rejectChallenge(id, reason);
      setQueue((prev) => prev.filter((item) => item.challengeId !== id));
      toast.success(`Challenge #${id} rejected.`);
    } catch (err) {
      toast.error(apiErrorMessage(err, `Could not reject challenge #${id}.`));
    } finally {
      setActionLoadingId(null);
    }
  };

  const openMergeModal = async (duplicateItem: QueueItem) => {
    setActiveDuplicate(duplicateItem);
    setParentOptions([]);
    setParentId(null);
    setMergeReason("");
    setMergeModalOpen(true);
    try {
      const all = await fetchChallenges();
      const options = all.filter(
        (c) => c.challengeId !== duplicateItem.challengeId && c.status !== "REJECTED" && c.status !== "MERGED"
      );
      setParentOptions(options);
      setParentId(options[0]?.challengeId ?? null);
    } catch (err) {
      toast.error(apiErrorMessage(err, "Could not load challenges to merge into."));
    }
  };

  const confirmMerge = async () => {
    if (!activeDuplicate || !activeParent) return;
    if (!mergeReason.trim()) {
      toast.error("Please enter a reason for the audit trail.");
      return;
    }

    setActionLoadingId(activeDuplicate.challengeId);
    try {
      await mergeChallenge(activeDuplicate.challengeId, activeParent.challengeId, mergeReason.trim());
      setQueue((prev) => prev.filter((item) => item.challengeId !== activeDuplicate.challengeId));
      setMergeModalOpen(false);
      toast.success(`Merged Challenge #${activeDuplicate.challengeId} into #${activeParent.challengeId}.`);
    } catch (err) {
      toast.error(apiErrorMessage(err, "Could not merge these challenges."));
    } finally {
      setActionLoadingId(null);
    }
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
          ) : loadError ? (
            <div className="max-w-md mx-auto rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center space-y-3">
              <p className="text-sm font-medium text-rose-800">{loadError}</p>
              <button
                type="button"
                onClick={loadQueue}
                className="px-4 py-2 rounded-xl bg-[#1B4332] text-white text-xs font-bold cursor-pointer"
              >
                Retry
              </button>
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
                            {item.priorityScore > 0 ? item.priorityScore.toFixed(1) : "—"}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => openMergeModal(item)}
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#F4A261] hover:bg-[#ef9248] text-[#143326] font-bold text-xs transition cursor-pointer"
                          >
                            <GitMerge className="w-3.5 h-3.5" />
                            Mark Duplicate
                          </button>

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
      {mergeModalOpen && activeDuplicate && (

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
              <div className="md:col-span-2 space-y-1">
                <label className="text-xs font-bold text-stone-800">Merge into (parent challenge)</label>
                <select
                  value={parentId ?? ""}
                  onChange={(e) => setParentId(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 border border-[#DDD8CE] rounded-xl text-xs outline-none focus:border-[#1B4332] bg-white"
                >
                  {parentOptions.length === 0 && <option value="">No other open challenges</option>}
                  {parentOptions.map((p) => (
                    <option key={p.challengeId} value={p.challengeId}>
                      #{p.challengeId} - {p.title} ({p.district})
                    </option>
                  ))}
                </select>
              </div>
              {[
                ...(activeParent ? [{ label: `Parent Challenge (Anchor #${activeParent.challengeId})`, data: activeParent }] : []),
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
                placeholder="Reason for merging (required, saved in the audit trail)"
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
                  disabled={!activeParent || actionLoadingId === activeDuplicate.challengeId}
                  className="px-4 py-2 rounded-xl bg-[#1B4332] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <GitMerge className="w-3.5 h-3.5 text-[#F4A261]" />
                  Confirm Merge{activeParent ? ` into Parent #${activeParent.challengeId}` : ""}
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
