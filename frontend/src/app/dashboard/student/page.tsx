"use client";

import React, { useEffect, useState } from "react";
import {
  LayoutDashboard,
  UserRound,
  Briefcase,
  CalendarDays,
  FileText,
  MessageSquare,
  AlertCircle,
  GraduationCap,
  type LucideIcon,
} from "lucide-react";
import DashboardLayout, { NavItem } from "@/components/DashboardLayout";
import StudentProfilePanel from "@/components/student/StudentProfilePanel";
import { ApiError, authApi } from "@/lib/api/client";
import type { StudentProfile } from "@/lib/api/types";

type StudentTab =
  | "overview"
  | "profile"
  | "jobs"
  | "appointments"
  | "resumes"
  | "messages";

const navItems: NavItem[] = [
  { id: "overview", label: "Overview", icon: <LayoutDashboard size={18} /> },
  { id: "profile", label: "My Profile", icon: <UserRound size={18} /> },
  { id: "jobs", label: "Job Opportunities", icon: <Briefcase size={18} /> },
  { id: "appointments", label: "Appointments", icon: <CalendarDays size={18} /> },
  { id: "resumes", label: "Resume & CV", icon: <FileText size={18} /> },
  { id: "messages", label: "Messages", icon: <MessageSquare size={18} /> },
];

function EmptyLiveSection({
  title,
  description,
  icon: Icon,
}: {
  title: string;
  description: string;
  icon: LucideIcon;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xs">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-rose-50 text-[#7A0016]">
        <Icon size={22} />
      </div>
      <h2 className="mt-4 text-base font-bold text-slate-900">{title}</h2>
      <p className="mx-auto mt-1.5 max-w-md text-xs leading-5 text-slate-500">
        {description}
      </p>
    </div>
  );
}

export default function StudentDashboardPage() {
  const [activeTab, setActiveTab] = useState<StudentTab>("overview");
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    authApi
      .studentProfile()
      .then(({ profile: current }) => {
        if (!active) return;
        setProfile(current);
        setLoading(false);
      })
      .catch((requestError: unknown) => {
        if (!active) return;
        setError(
          requestError instanceof ApiError
            ? requestError.message
            : "Unable to load your student profile."
        );
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const displayName = profile
    ? `${profile.firstName} ${profile.lastName}`
    : "Student";

  return (
    <DashboardLayout
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={(id) => setActiveTab(id as StudentTab)}
      userRole="Student"
      userName={displayName}
      portalTitle="Student Career Portal"
      breadcrumb="PACE / Student"
    >
      <div className="mx-auto w-full max-w-[1440px] space-y-6 p-4 sm:p-6 lg:p-8">
        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-700"
          >
            <AlertCircle size={16} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {activeTab === "overview" && (
          <div className="space-y-6">
            {loading ? (
              <div
                className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-3"
                aria-busy="true"
                aria-label="Loading student workspace"
              >
                <div className="h-3 w-28 animate-pulse rounded bg-slate-200" />
                <div className="h-7 w-72 animate-pulse rounded bg-slate-200" />
                <div className="h-4 w-96 max-w-full animate-pulse rounded bg-slate-100" />
              </div>
            ) : (
              <div className="rounded-2xl border border-[#E8D7B2] bg-gradient-to-br from-[#FFFDF8] to-white p-6 sm:p-8">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="max-w-2xl">
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#9A6A20]">
                      MSU-IIT Student Workspace
                    </p>
                    <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                      Welcome, {displayName}.
                    </h1>
                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      {profile
                        ? `${profile.course} · Year ${profile.yearLevel} · Student No. ${profile.studentNumber}`
                        : "Manage your live student profile and career readiness."}
                    </p>
                  </div>
                  <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#7A0016] text-[#FFD700]">
                    <GraduationCap size={26} />
                  </span>
                </div>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[
                {
                  tab: "profile" as const,
                  title: "My Profile",
                  desc: "View and update your live student contact and academic details.",
                  icon: UserRound,
                },
                {
                  tab: "jobs" as const,
                  title: "Job Opportunities",
                  desc: "Browse verified partner postings once the job feed is connected.",
                  icon: Briefcase,
                },
                {
                  tab: "appointments" as const,
                  title: "Counseling Appointments",
                  desc: "Schedule sessions with MSU-IIT career counselors.",
                  icon: CalendarDays,
                },
              ].map((card) => (
                <button
                  key={card.tab}
                  type="button"
                  onClick={() => setActiveTab(card.tab)}
                  className="rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-xs transition hover:border-[#7A0016]/40"
                >
                  <card.icon size={20} className="text-[#7A0016]" />
                  <h3 className="mt-3 text-sm font-bold text-slate-900">{card.title}</h3>
                  <p className="mt-1 text-xs leading-5 text-slate-500">{card.desc}</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {activeTab === "profile" && <StudentProfilePanel />}

        {activeTab === "jobs" && (
          <EmptyLiveSection
            icon={Briefcase}
            title="No job listings loaded"
            description="This live workspace does not display sample job postings. Verified partner listings will appear here once connected."
          />
        )}

        {activeTab === "appointments" && (
          <EmptyLiveSection
            icon={CalendarDays}
            title="No appointments scheduled"
            description="Your live counseling appointments will appear here once appointment booking is connected."
          />
        )}

        {activeTab === "resumes" && (
          <EmptyLiveSection
            icon={FileText}
            title="No resume versions uploaded"
            description="Uploaded resumes and counselor feedback will appear here once resume storage is connected."
          />
        )}

        {activeTab === "messages" && (
          <EmptyLiveSection
            icon={MessageSquare}
            title="No conversations yet"
            description="Your live messages with connected counselors and recruiters will appear here."
          />
        )}
      </div>
    </DashboardLayout>
  );
}
