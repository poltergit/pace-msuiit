"use client";

import React, { useEffect, useState } from "react";
import {
  Briefcase,
  Users,
  MessageSquare,
  Building2,
  AlertCircle,
  type LucideIcon,
} from "lucide-react";
import DashboardLayout, { NavItem } from "@/components/DashboardLayout";
import RecruiterProfilePanel from "@/components/recruiter/RecruiterProfilePanel";
import { ApiError, authApi } from "@/lib/api/client";
import type { RecruiterProfile } from "@/lib/api/types";

type RecruiterTab = "company" | "jobs" | "talent" | "messages";

const navItems: NavItem[] = [
  { id: "company", label: "Company & Profile", icon: <Building2 size={18} /> },
  { id: "jobs", label: "Job Postings", icon: <Briefcase size={18} /> },
  { id: "talent", label: "Talent Discovery", icon: <Users size={18} /> },
  { id: "messages", label: "Candidate Messages", icon: <MessageSquare size={18} /> },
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

export default function RecruiterDashboardPage() {
  const [activeTab, setActiveTab] = useState<RecruiterTab>("company");
  const [profile, setProfile] = useState<RecruiterProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    authApi
      .recruiterProfile()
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
            : "Unable to load your recruiter profile."
        );
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const displayName = profile
    ? `${profile.firstName} ${profile.lastName}`
    : "Recruiter";

  return (
    <DashboardLayout
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={(id) => setActiveTab(id as RecruiterTab)}
      userRole="Industry Partner"
      userName={profile?.company?.name || displayName}
      portalTitle="Recruiter Hub"
      breadcrumb="PACE / Recruiter"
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

        {loading ? (
          <div
            className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-3"
            aria-busy="true"
            aria-label="Loading recruiter workspace"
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
                  Industry Partner Workspace
                </p>
                <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                  {profile?.company?.name ?? "Recruiter Hub"}
                </h1>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {profile
                    ? `${displayName} · ${profile.jobTitle} · Account status: ${profile.approvalStatus}`
                    : "Manage your live recruiter contact details and company affiliation."}
                </p>
              </div>
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#7A0016] text-[#FFD700]">
                <Building2 size={26} />
              </span>
            </div>
          </div>
        )}

        {activeTab === "company" && <RecruiterProfilePanel />}

        {activeTab === "jobs" && (
          <EmptyLiveSection
            icon={Briefcase}
            title="No job postings loaded"
            description="This live workspace does not display sample job listings. Your company's postings will appear here once job management is connected."
          />
        )}

        {activeTab === "talent" && (
          <EmptyLiveSection
            icon={Users}
            title="No talent records loaded"
            description="Verified MSU-IIT candidate profiles will appear here once talent discovery is connected."
          />
        )}

        {activeTab === "messages" && (
          <EmptyLiveSection
            icon={MessageSquare}
            title="No candidate messages yet"
            description="Your live conversations with applicants and counselors will appear here."
          />
        )}
      </div>
    </DashboardLayout>
  );
}
