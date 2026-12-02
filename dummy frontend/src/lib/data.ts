/**
 * CivicSolve - backend data access.
 * Every page reads and writes through these functions. There is no local or
 * fallback data: if the backend is unreachable the call rejects and the page
 * shows an error.
 */
import { api } from "./api";
import type { Challenge } from "./store";

const API_BASE_URL: string =
  import.meta.env["VITE_API_BASE_URL"] || "http://localhost:8080/api/v1";

/** Backend origin without the /api/v1 suffix, used to resolve /uploads/... paths. */
const API_ORIGIN = API_BASE_URL.replace(/\/api\/v1\/?$/, "");

export function resolveMediaUrl(path: string): string {
  if (!path) return path;
  if (/^(https?:|data:|blob:)/i.test(path)) return path;
  return `${API_ORIGIN}/${path.replace(/^\/+/, "")}`;
}

/** Message from a failed API call, if the backend sent one. */
export function apiErrorMessage(err: unknown, fallback: string): string {
  const e = err as { response?: { data?: { message?: string } } };
  return e?.response?.data?.message || fallback;
}

// ---------------------------------------------------------------- challenges

export function normalizeChallenge(dto: any): Challenge {
  return {
    challengeId: Number(dto.challengeId),
    userId: Number(dto.userId),
    title: dto.title ?? "",
    description: dto.description ?? "",
    domain: dto.domain ?? "OTHER",
    subDomain: dto.subDomain ?? undefined,
    priorityScore: dto.priorityScore != null ? Number(dto.priorityScore) : 0,
    priorityExplanation: dto.priorityExplanation ?? undefined,
    status: dto.status ?? "SUBMITTED",
    lat: dto.lat != null ? Number(dto.lat) : 0,
    lon: dto.lon != null ? Number(dto.lon) : 0,
    district: dto.district ?? "",
    villageOrWard: dto.villageOrWard ?? "",
    reportedPopulation: Number(dto.reportedPopulation ?? 0),
    duplicateOfId: dto.duplicateOfId ?? null,
    createdAt: dto.createdAt ?? new Date().toISOString(),
    updatedAt: dto.updatedAt ?? undefined,
    evidenceUrls: Array.isArray(dto.evidenceUrls) ? dto.evidenceUrls.map(resolveMediaUrl) : [],
  };
}

export async function fetchChallenges(params: { status?: string; domain?: string; district?: string } = {}): Promise<Challenge[]> {
  const res = await api.get("/challenges", {
    params: { ...params, size: 200, sort: "createdAt,desc" },
  });
  const items = res.data?.content ?? res.data ?? [];
  return (items as any[]).map(normalizeChallenge);
}

export async function fetchChallenge(id: number): Promise<Challenge> {
  const res = await api.get(`/challenges/${id}`);
  return normalizeChallenge(res.data);
}

export interface NewChallengeInput {
  title: string;
  description: string;
  domain: string;
  subDomain?: string | undefined;
  district: string;
  villageOrWard?: string | undefined;
  lat: number;
  lon: number;
  reportedPopulation: number;
}

/** Registers a new problem. Photos are optional (max 5). */
export async function submitChallenge(input: NewChallengeInput, photos: File[] = []): Promise<Challenge> {
  const form = new FormData();
  form.append("challenge", new Blob([JSON.stringify(input)], { type: "application/json" }));
  photos.slice(0, 5).forEach((file) => form.append("photos", file));
  // axios drops this header for FormData so the browser adds the multipart boundary.
  const res = await api.post("/challenges", form, { headers: { "Content-Type": "multipart/form-data" } });
  return normalizeChallenge(res.data);
}

// ---------------------------------------------------------------- moderation

export async function fetchModerationQueue(): Promise<Challenge[]> {
  const res = await api.get("/moderator/queue", { params: { size: 100 } });
  const items = res.data?.content ?? res.data ?? [];
  return (items as any[]).map(normalizeChallenge);
}

export async function validateChallenge(id: number, reason: string): Promise<void> {
  await api.post(`/moderator/${id}/validate`, { reason });
}

export async function rejectChallenge(id: number, reason: string): Promise<void> {
  await api.post(`/moderator/${id}/reject`, { reason });
}

export async function mergeChallenge(id: number, parentChallengeId: number, reason: string): Promise<void> {
  await api.post(`/moderator/${id}/merge`, { parentChallengeId, reason });
}

// ------------------------------------------------------------------ projects

export interface ApiMilestone {
  milestoneId: number;
  projectId: number;
  title: string;
  description?: string | null;
  dueDate?: string | null;
  status: "PENDING" | "SUBMITTED" | "APPROVED" | "REJECTED";
  deliverableUrl?: string | null;
}

export interface ApiTeamMember {
  memberId: number;
  userId: number;
  name: string;
  email?: string | null;
  roleInProject: string;
}

export interface ApiProject {
  projectId: number;
  challengeId: number;
  challengeTitle: string;
  institutionId: number;
  institutionName: string;
  stage: "PROPOSAL" | "PROTOTYPE" | "FIELD_TEST" | "PILOT" | "DEPLOYED" | "COMPLETED";
  startDate?: string | null;
  endDate?: string | null;
  createdAt?: string | null;
  teamMembers: ApiTeamMember[];
  milestones: ApiMilestone[];
}

export async function fetchProjects(): Promise<ApiProject[]> {
  const res = await api.get("/projects");
  return res.data as ApiProject[];
}

/** A faculty member claims a problem. The backend creates the project and marks the challenge MATCHED. */
export async function acceptChallenge(challengeId: number): Promise<ApiProject> {
  const res = await api.post(`/projects/${challengeId}/accept`, {});
  return res.data as ApiProject;
}

export async function submitMilestone(projectId: number, milestoneId: number, deliverableUrl: string): Promise<void> {
  await api.post(`/projects/${projectId}/milestones/${milestoneId}/submit`, { deliverableUrl });
}

export async function advanceProjectStage(projectId: number): Promise<ApiProject> {
  const res = await api.post(`/projects/${projectId}/advance-stage`);
  return res.data as ApiProject;
}
