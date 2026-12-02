/**
 * CivicSolve - shared data types.
 * All data comes from the Spring Boot backend (see lib/data.ts).
 */

export interface Challenge {
  challengeId: number;
  userId: number;
  title: string;
  description: string;
  domain: string;
  subDomain?: string;
  priorityScore: number;
  priorityExplanation?: string;
  status:
  | "SUBMITTED"
  | "AI_ANALYZED"
  | "VALIDATED"
  | "MATCHED"
  | "IN_PROGRESS"
  | "RESOLVED"
  | "REJECTED"
  | "MERGED";
  lat: number;
  lon: number;
  district: string;
  villageOrWard: string;
  reportedPopulation: number;
  duplicateOfId?: number | null;
  createdAt: string;
  updatedAt?: string;
  evidenceUrls: string[];
  matchedUniversity?: {
    institutionId?: number;
    name: string;
    department: string;
    matchScore: number;
  };
}

export interface Institution {
  institutionId: number;
  name: string;
  shortName: string;
  type: string;
  city: string;
  district: string;
  lat: number;
  lon: number;
  departments: string[];
  capabilities: string[];
  activeProjects: number;
  completedProjects: number;
  contactEmail: string;
  website: string;
  accentColor: string;
}

export interface ImpactLedgerEntry {
  id: number;
  challengeId: number;
  title: string;
  district: string;
  domain: string;
  partnerUniversity: string;
  baselineMetric: string;
  outcomeMetric: string;
  improvementPercentage: string;
  beneficiaries: number;
  verifiedBy: string;
  verificationDate: string;
  status: "VERIFIED_AUDITED" | "PILOT_DEPLOYED";
  notes: string;
  photoBefore?: string;
  photoAfter?: string;
}

export interface UniversityProject {
  projectId: number;
  challengeId: number;
  title: string;
  university: string;
  leadResearcher: string;
  department: string;
  district: string;
  currentStage: "DISCOVERY" | "PROTOTYPE" | "PILOT_TESTING" | "FIELD_DEPLOYMENT" | "IMPACT_VERIFIED";
  progressPercent: number;
  milestones: { id: number; title: string; completed: boolean; dueDate: string }[];
  deliverables: { name: string; url: string; uploadedAt: string }[];
}
