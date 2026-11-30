"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import {
  Building2,
  CalendarDays,
  CheckCircle2,
  Copy,
  LoaderCircle,
  Mail,
  RefreshCw,
  UserRound,
  XCircle,
} from "lucide-react";
import { adminApi, ApiError, authApi } from "@/lib/api/client";
import type {
  AccountApprovalDecision,
  PendingCounselorApproval,
  PendingMentorApproval,
  PendingRecruiterApproval,
} from "@/lib/api/types";

type ApprovalKind = "recruiter" | "mentor" | "counselor";

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof ApiError ? error.message : fallback;
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-PH", { dateStyle: "medium" }).format(new Date(value));
}

function DecisionButtons({
  busy,
  onDecision,
}: {
  busy: boolean;
  onDecision: (decision: AccountApprovalDecision) => void;
}) {
  return (
    <div className="flex gap-2 border-t border-slate-200 pt-4">
      <button
        type="button"
        disabled={busy}
        onClick={() => onDecision("rejected")}
        className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-lg border border-rose-200 bg-white px-3 text-xs font-semibold text-rose-700 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {busy ? <LoaderCircle size={15} className="animate-spin" /> : <XCircle size={15} />}
        Reject
      </button>
      <button
        type="button"
        disabled={busy}
        onClick={() => onDecision("approved")}
        className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-[#7A0016] px-3 text-xs font-semibold text-white transition hover:bg-[#5C0011] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {busy ? <LoaderCircle size={15} className="animate-spin" /> : <CheckCircle2 size={15} />}
        Approve
      </button>
    </div>
  );
}

export default function AccountApprovalsPanel() {
  const [recruiters, setRecruiters] = useState<PendingRecruiterApproval[]>([]);
  const [mentors, setMentors] = useState<PendingMentorApproval[]>([]);
  const [counselors, setCounselors] = useState<PendingCounselorApproval[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [actionError, setActionError] = useState("");
  const [actionMessage, setActionMessage] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [isInviting, setIsInviting] = useState(false);
  const [inviteError, setInviteError] = useState("");
  const [invitation, setInvitation] = useState<{ email: string; token: string; expiresAt: string } | null>(null);
  const [copyMessage, setCopyMessage] = useState("");

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setLoadError("");

    Promise.all([
      adminApi.pendingRecruiters(),
      adminApi.pendingMentors(),
      adminApi.pendingCounselors(),
    ])
      .then(([recruiterResponse, mentorResponse, counselorResponse]) => {
        if (!active) return;
        setRecruiters(recruiterResponse.recruiters);
        setMentors(mentorResponse.mentors);
        setCounselors(counselorResponse.counselors);
      })
      .catch((error: unknown) => {
        if (active) setLoadError(getErrorMessage(error, "Unable to load pending account approvals."));
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [refreshKey]);

  async function decide(kind: ApprovalKind, id: string, name: string, decision: AccountApprovalDecision) {
    const actionId = `${kind}:${id}`;
    setBusyAction(actionId);
    setActionError("");
    setActionMessage("");

    try {
      if (kind === "recruiter") {
        await adminApi.approveRecruiter(id, decision);
        setRecruiters((current) => current.filter((recruiter) => recruiter.id !== id));
      } else if (kind === "mentor") {
        await adminApi.approveMentor(id, decision);
        setMentors((current) => current.filter((mentor) => mentor.id !== id));
      } else {
        await adminApi.approveCounselor(id, decision);
        setCounselors((current) => current.filter((counselor) => counselor.id !== id));
      }
      setActionMessage(`${name} was ${decision}.`);
    } catch (error) {
      setActionError(getErrorMessage(error, `Unable to ${decision} this account. Please try again.`));
    } finally {
      setBusyAction(null);
    }
  }

  async function createRecruiterInvitation(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsInviting(true);
    setInviteError("");
    setInvitation(null);
    setCopyMessage("");

    try {
      const { invitation: created } = await authApi.createInvitation({
        email: inviteEmail.trim(),
        role: "recruiter",
      });
      setInvitation({
        email: created.email,
        token: created.token,
        expiresAt: created.expiresAt,
      });
      setInviteEmail("");
    } catch (error) {
      setInviteError(getErrorMessage(error, "Unable to create the recruiter invitation."));
    } finally {
      setIsInviting(false);
    }
  }

  async function copyInvitationToken() {
    if (!invitation) return;
    try {
      await navigator.clipboard.writeText(invitation.token);
      setCopyMessage("Invitation token copied.");
    } catch {
      setCopyMessage("Copy failed. Select the token and copy it manually.");
    }
  }

  const pendingCount = recruiters.length + mentors.length + counselors.length;

  return (
    <section className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#9A6A20]">Live backend workflow</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">Account approvals</h1>
          <p className="mt-1 text-sm text-slate-600">Review counselor, recruiter, and Industry Mentor applications before account access is enabled.</p>
        </div>
        <button
          type="button"
          onClick={() => setRefreshKey((current) => current + 1)}
          disabled={isLoading}
          className="inline-flex min-h-10 items-center justify-center gap-2 self-start rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 sm:self-auto"
        >
          <RefreshCw size={14} className={isLoading ? "animate-spin" : ""} />
          Refresh queue
        </button>
      </header>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Pending applications</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{isLoading ? "—" : pendingCount}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Recruiters</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{isLoading ? "—" : recruiters.length}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Industry Mentors</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{isLoading ? "—" : mentors.length}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Counselors</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{isLoading ? "—" : counselors.length}</p>
        </div>
      </div>

      {loadError && (
        <div role="alert" className="flex items-start justify-between gap-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          <span>{loadError}</span>
          <button type="button" onClick={() => setRefreshKey((current) => current + 1)} className="shrink-0 font-semibold underline">
            Retry
          </button>
        </div>
      )}
      {actionError && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">{actionError}</p>}
      {actionMessage && <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{actionMessage}</p>}

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="max-w-2xl">
          <h2 className="text-base font-bold text-slate-900">Invite a recruiter</h2>
          <p className="mt-1 text-xs leading-5 text-slate-600">
            Generate a real registration token. The invited recruiter must finish registration with this email, the token, and an existing company UUID before appearing in the approval queue.
          </p>
        </div>
        <form onSubmit={createRecruiterInvitation} className="mt-4 flex flex-col gap-2 sm:flex-row">
          <label htmlFor="recruiter-invite-email" className="sr-only">Recruiter email</label>
          <div className="relative min-w-0 flex-1">
            <Mail size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              id="recruiter-invite-email"
              type="email"
              required
              value={inviteEmail}
              onChange={(event) => setInviteEmail(event.target.value)}
              placeholder="recruiter@company.com"
              className="h-10 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#7A0016] focus:ring-2 focus:ring-[#7A0016]/10"
            />
          </div>
          <button
            type="submit"
            disabled={isInviting || !inviteEmail.trim()}
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-[#7A0016] px-4 text-xs font-semibold text-white transition hover:bg-[#5C0011] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isInviting && <LoaderCircle size={14} className="animate-spin" />}
            {isInviting ? "Creating invite…" : "Create invitation"}
          </button>
        </form>
        {inviteError && <p role="alert" className="mt-3 text-xs text-rose-700">{inviteError}</p>}
        {invitation && (
          <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-emerald-900">Invitation created for {invitation.email}</p>
                <p className="mt-1 text-xs text-emerald-800">Expires {formatDate(invitation.expiresAt)}. Share the token securely; it is shown only in this view.</p>
              </div>
              <button type="button" onClick={copyInvitationToken} className="inline-flex items-center gap-1.5 rounded-md border border-emerald-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-emerald-900 hover:bg-emerald-100">
                <Copy size={13} /> Copy token
              </button>
            </div>
            <code className="mt-3 block break-all rounded-lg border border-emerald-200 bg-white p-3 text-xs text-slate-800">{invitation.token}</code>
            {copyMessage && <p role="status" className="mt-2 text-xs text-emerald-800">{copyMessage}</p>}
            <Link href="/auth/register" className="mt-3 inline-block text-xs font-semibold text-[#7A0016] underline">Open recruiter registration</Link>
          </div>
        )}
      </section>

      {isLoading ? (
        <div className="flex min-h-40 items-center justify-center rounded-2xl border border-slate-200 bg-white text-sm text-slate-600">
          <LoaderCircle size={18} className="mr-2 animate-spin text-[#7A0016]" /> Loading approval queue…
        </div>
      ) : (
        <div className="grid gap-5 xl:grid-cols-2">
          <section aria-labelledby="pending-recruiters-heading">
            <div className="mb-3 flex items-center justify-between">
              <h2 id="pending-recruiters-heading" className="text-sm font-bold text-slate-900">Recruiter applications</h2>
              <span className="rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-semibold text-amber-900">{recruiters.length} pending</span>
            </div>
            {recruiters.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-300 bg-white px-4 py-8 text-center text-sm text-slate-500">No recruiter applications are waiting for review.</p>
            ) : (
              <div className="space-y-3">
                {recruiters.map((recruiter) => {
                  const name = `${recruiter.firstName} ${recruiter.lastName}`;
                  const isBusy = busyAction === `recruiter:${recruiter.id}`;
                  return (
                    <article key={recruiter.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="font-semibold text-slate-900">{name}</h3>
                          <p className="mt-0.5 text-xs text-slate-600">{recruiter.jobTitle}</p>
                        </div>
                        <span className="rounded-full border border-amber-200 bg-amber-50 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-amber-900">Pending</span>
                      </div>
                      <dl className="mt-4 grid gap-2 text-xs sm:grid-cols-2">
                        <div className="flex items-start gap-2 text-slate-600"><Building2 size={14} className="mt-0.5 shrink-0 text-slate-400" /><span>{recruiter.company.name} · {recruiter.company.industry}</span></div>
                        <div className="flex items-start gap-2 text-slate-600"><Mail size={14} className="mt-0.5 shrink-0 text-slate-400" /><span className="break-all">{recruiter.user.email}</span></div>
                        <div className="flex items-start gap-2 text-slate-600"><UserRound size={14} className="mt-0.5 shrink-0 text-slate-400" /><span>{recruiter.phone}</span></div>
                        <div className="flex items-start gap-2 text-slate-600"><CalendarDays size={14} className="mt-0.5 shrink-0 text-slate-400" /><span>Registered {formatDate(recruiter.user.createdAt)}</span></div>
                      </dl>
                      <div className="mt-4">
                        <DecisionButtons
                          busy={isBusy}
                          onDecision={(decision) => void decide("recruiter", recruiter.id, name, decision)}
                        />
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          <section aria-labelledby="pending-mentors-heading">
            <div className="mb-3 flex items-center justify-between">
              <h2 id="pending-mentors-heading" className="text-sm font-bold text-slate-900">Industry Mentor applications</h2>
              <span className="rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-semibold text-amber-900">{mentors.length} pending</span>
            </div>
            {mentors.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-300 bg-white px-4 py-8 text-center text-sm text-slate-500">No mentor applications are waiting for review.</p>
            ) : (
              <div className="space-y-3">
                {mentors.map((mentor) => {
                  const name = `${mentor.firstName} ${mentor.lastName}`;
                  const isBusy = busyAction === `mentor:${mentor.id}`;
                  return (
                    <article key={mentor.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="font-semibold text-slate-900">{name}</h3>
                          <p className="mt-0.5 text-xs text-slate-600">{mentor.professionalTitle}</p>
                        </div>
                        <span className="rounded-full border border-amber-200 bg-amber-50 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-amber-900">Pending</span>
                      </div>
                      <dl className="mt-4 grid gap-2 text-xs sm:grid-cols-2">
                        <div className="flex items-start gap-2 text-slate-600"><Building2 size={14} className="mt-0.5 shrink-0 text-slate-400" /><span>{mentor.companyName} · {mentor.industry}</span></div>
                        <div className="flex items-start gap-2 text-slate-600"><Mail size={14} className="mt-0.5 shrink-0 text-slate-400" /><span className="break-all">{mentor.user.email}</span></div>
                        <div className="flex items-start gap-2 text-slate-600"><UserRound size={14} className="mt-0.5 shrink-0 text-slate-400" /><span>{mentor.phone}</span></div>
                        <div className="flex items-start gap-2 text-slate-600"><CalendarDays size={14} className="mt-0.5 shrink-0 text-slate-400" /><span>Registered {formatDate(mentor.createdAt)}</span></div>
                      </dl>
                      <p className="mt-3 rounded-lg bg-slate-50 p-3 text-xs leading-5 text-slate-700">{mentor.expertise}</p>
                      <div className="mt-4">
                        <DecisionButtons
                          busy={isBusy}
                          onDecision={(decision) => void decide("mentor", mentor.id, name, decision)}
                        />
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          <section aria-labelledby="pending-counselors-heading" className="xl:col-span-2">
            <div className="mb-3 flex items-center justify-between">
              <h2 id="pending-counselors-heading" className="text-sm font-bold text-slate-900">Counselor applications</h2>
              <span className="rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-semibold text-amber-900">{counselors.length} pending</span>
            </div>
            {counselors.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-300 bg-white px-4 py-8 text-center text-sm text-slate-500">No counselor applications are waiting for review.</p>
            ) : (
              <div className="grid gap-3 md:grid-cols-2">
                {counselors.map((counselor) => {
                  const isBusy = busyAction === `counselor:${counselor.id}`;
                  return (
                    <article key={counselor.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="font-semibold text-slate-900">{counselor.user.email}</h3>
                          <p className="mt-0.5 text-xs text-slate-600">Employee ID: {counselor.employeeId}</p>
                        </div>
                        <span className="rounded-full border border-amber-200 bg-amber-50 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-amber-900">Pending</span>
                      </div>
                      <dl className="mt-4 grid gap-2 text-xs sm:grid-cols-2">
                        <div className="flex items-start gap-2 text-slate-600"><Building2 size={14} className="mt-0.5 shrink-0 text-slate-400" /><span>{counselor.department}</span></div>
                        <div className="flex items-start gap-2 text-slate-600"><UserRound size={14} className="mt-0.5 shrink-0 text-slate-400" /><span>{counselor.phone}</span></div>
                        <div className="flex items-start gap-2 text-slate-600"><CalendarDays size={14} className="mt-0.5 shrink-0 text-slate-400" /><span>Registered {formatDate(counselor.user.createdAt)}</span></div>
                      </dl>
                      <div className="mt-4">
                        <DecisionButtons
                          busy={isBusy}
                          onDecision={(decision) => void decide("counselor", counselor.id, counselor.user.email, decision)}
                        />
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}
    </section>
  );
}
