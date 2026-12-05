/**
 * PACE API contract types.
 *
 * Keep property names aligned with backend/src/schemas/auth.schemas.js and
 * backend/src/controllers/auth.controller.js. Do not rename these fields to
 * match UI labels; map UI labels at the component boundary instead.
 */
export type BackendRole = "student" | "counselor" | "recruiter" | "mentor" | "admin" | "superadmin";

export interface AuthUser {
  id: string;
  email: string;
  role: BackendRole;
  createdAt?: string;
}

export interface AuthUserResponse {
  user: AuthUser;
}

export interface CurrentUserResponse {
  user: AuthUser | null;
}

export interface ApiErrorBody {
  error?: string;
  message?: string;
  issues?: Array<{
    code?: string;
    path?: Array<string | number>;
    message?: string;
  }>;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export type InvitationRole = "recruiter" | "admin";

export interface CreateInvitationPayload {
  email: string;
  role: InvitationRole;
}

export interface CreatedInvitation {
  email: string;
  role: InvitationRole;
  token: string;
  expiresAt: string;
}

export interface StudentRegistrationPayload extends LoginPayload {
  firstName: string;
  lastName: string;
  studentNumber: string;
  course: string;
  yearLevel: number;
  phone: string;
  address: string;
}

export interface CounselorRegistrationPayload extends LoginPayload {
  employeeId: string;
  department: string;
  phone: string;
}

export interface RecruiterRegistrationPayload extends LoginPayload {
  token: string;
  firstName: string;
  lastName: string;
  companyId: string;
  jobTitle: string;
  phone: string;
}

export interface StudentProfile {
  id: string;
  userId: string;
  studentNumber: string;
  firstName: string;
  lastName: string;
  course: string;
  yearLevel: number;
  gpa?: string | number | null;
  phone: string;
  address: string;
  bio?: string | null;
  location?: string | null;
  careerStatus?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export type StudentProfileUpdate = Partial<Pick<
  StudentProfile,
  "firstName" | "lastName" | "studentNumber" | "course" | "yearLevel" | "phone" | "address"
>>;

export interface CounselorProfile {
  id: string;
  userId: string;
  employeeId: string;
  department: string;
  phone: string;
  isAvailable: boolean;
  approvalStatus: "pending" | "approved" | "rejected";
}

export type CounselorProfileUpdate = Partial<Pick<
  CounselorProfile,
  "department" | "phone" | "isAvailable"
>>;

export interface CompanyProfile {
  id: string;
  name: string;
  industry: string;
  description?: string | null;
  website?: string | null;
  location?: string | null;
  verificationStatus: string;
  createdAt?: string;
}

export interface RecruiterProfile {
  id: string;
  userId: string;
  companyId: string;
  firstName: string;
  lastName: string;
  jobTitle: string;
  phone: string;
  approvalStatus: string;
  company: CompanyProfile;
}

export type AccountApprovalDecision = "approved" | "rejected";

interface ApprovalUserSummary {
  id: string;
  email: string;
  isActive: boolean;
  createdAt: string;
}

export interface PendingRecruiterApproval {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  jobTitle: string;
  phone: string;
  approvalStatus: "pending";
  company: CompanyProfile;
  user: ApprovalUserSummary;
}

export type RecruiterProfileUpdate = Partial<Pick<
  RecruiterProfile,
  "firstName" | "lastName" | "jobTitle" | "phone"
>>;

export interface MentorProfile {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  professionalTitle: string;
  companyName: string;
  industry: string;
  biography: string;
  expertise: string;
  phone: string;
  maxMentees: number;
  availabilityNotes?: string | null;
}

export interface PendingMentorApproval {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  professionalTitle: string;
  companyName: string;
  industry: string;
  biography: string;
  expertise: string;
  phone: string;
  maxMentees: number;
  availabilityNotes?: string | null;
  approvalStatus: "pending";
  createdAt: string;
  user: ApprovalUserSummary;
}

export interface PendingCounselorApproval {
  id: string;
  userId: string;
  employeeId: string;
  department: string;
  phone: string;
  approvalStatus: "pending";
  user: ApprovalUserSummary;
}

export type MentorProfileUpdate = Partial<Pick<
  MentorProfile,
  "firstName" | "lastName" | "professionalTitle" | "companyName" | "industry" |
  "biography" | "expertise" | "phone" | "maxMentees" | "availabilityNotes"
>>;

export interface AdminAnalyticsResponse {
  metrics: {
    totalStudents: number;
    totalCounselors: number;
    totalRecruiters: number;
    totalMentors: number;
    totalJobs: number;
    openJobs: number;
    totalApplications: number;
    candidatesHired: number;
    appointments: {
      scheduled: number;
      completed: number;
      pending: number;
      total: number;
    };
  };
}

export interface AdminActivityLog {
  id: string;
  userId: string | null;
  action: string;
  entityType: string;
  entityId: string | null;
  metadata?: Record<string, unknown> | null;
  createdAt: string;
  user?: {
    id: string;
    email: string;
    role: { name: BackendRole };
  } | null;
}

export interface AdminUserItem {
  id: string;
  email: string;
  isActive: boolean;
  createdAt: string;
  role: { name: BackendRole };
  studentProfile?: StudentProfile | null;
  counselorProfile?: CounselorProfile | null;
  recruiterProfile?: RecruiterProfile | null;
  mentorProfile?: MentorProfile | null;
}

export interface AdminUsersResponse {
  users: AdminUserItem[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}
