"use client";

import React, { useEffect, useState } from "react";
import {
  LayoutDashboard,
  UserCheck,
  CalendarDays,
  FileText,
  MessageSquare,
  AlertCircle,
  ShieldCheck,
  Clock,
  type LucideIcon,
} from "lucide-react";
import DashboardLayout, { NavItem } from "@/components/DashboardLayout";
import CounselorProfilePanel from "@/components/counselor/CounselorProfilePanel";
import CounselorAvailabilityPanel from "@/components/counselor/CounselorAvailabilityPanel";
import { ApiError, authApi } from "@/lib/api/client";
import type { CounselorProfile } from "@/lib/api/types";

type CounselorTab =
  | "overview"
  | "profile"
  | "availability"
  | "appointments"
  | "reviews"
  | "messages";

const navItems: NavItem[] = [
  { id: "overview", label: "Overview", icon: <LayoutDashboard size={18} /> },
  { id: "profile", label: "My Profile", icon: <UserCheck size={18} /> },
  { id: "availability", label: "Availability", icon: <Clock size={18} /> },
  { id: "appointments", label: "Appointments", icon: <CalendarDays size={18} /> },
  { id: "reviews", label: "CV Reviews", icon: <FileText size={18} /> },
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

export default function CounselorDashboardPage() {
  const [activeTab, setActiveTab] = useState<CounselorTab>("overview");
  const [profile, setProfile] = useState<CounselorProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    authApi
      .counselorProfile()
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
            : "Unable to load your counselor profile."
        );
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const displayName = profile ? `Counselor (${profile.employeeId})` : "Counselor";

  return (
    <DashboardLayout
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={(id) => setActiveTab(id as CounselorTab)}
      userRole="Career Counselor"
      userName={displayName}
      portalTitle="Counselor Suite"
      breadcrumb="PACE / Counselor"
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
                aria-label="Loading counselor workspace"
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
                      MSU-IIT Career Counseling
                    </p>
                    <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                      Welcome to your counselor workspace.
                    </h1>
                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      {profile
                        ? `${profile.department} · Employee ID ${profile.employeeId} · ${profile.isAvailable
                          ? "Available for appointments"
                          : "Currently unavailable"
                        }`
                        : "Manage your live counselor profile and availability."}
                    </p>
                  </div>
                  <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#7A0016] text-[#FFD700]">
                    <ShieldCheck size={26} />
                  </span>
                </div>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[
                {
                  tab: "profile" as const,
                  title: "My Profile",
                  desc: "Update your department and contact details.",
                  icon: UserCheck,
                },
                {
                  tab: "availability" as const,
                  title: "Availability",
                  desc: "Control whether students can request new sessions with you.",
                  icon: Clock,
                },
                {
                  tab: "appointments" as const,
                  title: "Appointments",
                  desc: "Manage student counseling requests once booking is connected.",
                  icon: CalendarDays,
                },
                {
                  tab: "reviews" as const,
                  title: "CV Reviews",
                  desc: "Review shared student resumes once CV workflows are connected.",
                  icon: FileText,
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

        {activeTab === "profile" && (
          <CounselorProfilePanel onProfileLoaded={setProfile} />
        )}

        {activeTab === "availability" && (
          <CounselorAvailabilityPanel onProfileLoaded={setProfile} />
        )}

        {activeTab === "appointments" && (
          <EmptyLiveSection
            icon={CalendarDays}
            title="No appointments loaded"
            description="This live workspace does not display sample appointments. Student requests will appear here once connected."
          />
        )}

        {activeTab === "reviews" && (
          <EmptyLiveSection
            icon={FileText}
            title="No CV reviews pending"
            description="Shared student resumes awaiting counselor review will appear here once connected."
          />
        )}

        {activeTab === "messages" && (
          <EmptyLiveSection
            icon={MessageSquare}
            title="No messages yet"
            description="Your live conversations with students and partners will appear here."
          />
        )}
      </div>
    </DashboardLayout>
  );
}
