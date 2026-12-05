"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ShieldCheck,
  Users,
  Briefcase,
  BarChart3,
  UserCheck,
  Clock,
  TrendingUp,
  Award,
  ChevronRight,
  LogOut,
  RefreshCw,
  Search,
  Layers,
  Activity,
  AlertCircle,
} from "lucide-react";
import PaceLogo from "@/components/PaceLogo";
import DashboardAuthGuard from "@/components/DashboardAuthGuard";
import AccountApprovalsPanel from "@/components/admin/AccountApprovalsPanel";
import { adminApi, ApiError, authApi } from "@/lib/api/client";
import type {
  AdminActivityLog,
  AdminAnalyticsResponse,
  AdminUserItem,
  BackendRole,
} from "@/lib/api/types";

type AdminTab = "overview" | "users" | "approvals" | "analytics";

function SkeletonBlock({ className }: { className: string }) {
  return <div className={`animate-pulse rounded-xl bg-slate-200/80 ${className}`} />;
}

function getDisplayName(user: AdminUserItem): string {
  if (user.studentProfile) {
    return `${user.studentProfile.firstName} ${user.studentProfile.lastName}`;
  }
  if (user.recruiterProfile) {
    return `${user.recruiterProfile.firstName} ${user.recruiterProfile.lastName}`;
  }
  if (user.mentorProfile) {
    return `${user.mentorProfile.firstName} ${user.mentorProfile.lastName}`;
  }
  if (user.counselorProfile) {
    return `Counselor (${user.counselorProfile.employeeId})`;
  }
  return user.email;
}

function getSubtitle(user: AdminUserItem): string {
  if (user.studentProfile) {
    return `${user.studentProfile.course} · Year ${user.studentProfile.yearLevel}`;
  }
  if (user.counselorProfile) {
    return `${user.counselorProfile.department} · ${user.counselorProfile.approvalStatus}`;
  }
  if (user.recruiterProfile) {
    return `${user.recruiterProfile.jobTitle} · ${user.recruiterProfile.company?.name ?? "Company"} (${user.recruiterProfile.approvalStatus})`;
  }
  if (user.mentorProfile) {
    return `${user.mentorProfile.professionalTitle} · ${user.mentorProfile.companyName}`;
  }
  return "Administrator";
}

function SuperadminDashboardContent() {
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState("");
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");

  const [analytics, setAnalytics] = useState<AdminAnalyticsResponse["metrics"] | null>(null);
  const [logs, setLogs] = useState<AdminActivityLog[]>([]);
  const [loadingOverview, setLoadingOverview] = useState(true);
  const [overviewError, setOverviewError] = useState("");

  const [users, setUsers] = useState<AdminUserItem[]>([]);
  const [usersTotal, setUsersTotal] = useState(0);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [usersError, setUsersError] = useState("");
  const [roleFilter, setRoleFilter] = useState<BackendRole | "">("");
  const [searchQuery, setSearchQuery] = useState("");
  const [togglingUserId, setTogglingUserId] = useState<string | null>(null);

  const loadOverviewData = useCallback(async () => {
    setLoadingOverview(true);
    setOverviewError("");
    try {
      const [analyticsRes, logsRes] = await Promise.all([
        adminApi.analytics(),
        adminApi.logs(20),
      ]);
      setAnalytics(analyticsRes.metrics);
      setLogs(logsRes.logs);
    } catch (error) {
      setOverviewError(
        error instanceof ApiError
          ? error.message
          : "Unable to load live system analytics and activity logs."
      );
    } finally {
      setLoadingOverview(false);
    }
  }, []);

  const loadUsers = useCallback(async () => {
    setLoadingUsers(true);
    setUsersError("");
    try {
      const res = await adminApi.users({
        role: roleFilter || undefined,
        search: searchQuery.trim() || undefined,
        limit: 50,
      });
      const visibleUsers = res.users.filter(
        (u) => u.role.name !== "admin" && u.role.name !== "superadmin"
      );
      setUsers(visibleUsers);
      setUsersTotal(visibleUsers.length);
    } catch (error) {
      setUsersError(
        error instanceof ApiError ? error.message : "Unable to load user directory."
      );
    } finally {
      setLoadingUsers(false);
    }
  }, [roleFilter, searchQuery]);

  useEffect(() => {
    loadOverviewData();
  }, [loadOverviewData]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  async function handleToggleUserStatus(user: AdminUserItem) {
    setTogglingUserId(user.id);
    setUsersError("");
    try {
      const { user: updated } = await adminApi.updateUserStatus(user.id, !user.isActive);
      setUsers((prev) =>
        prev.map((item) =>
          item.id === user.id ? { ...item, isActive: updated.isActive } : item
        )
      );
      loadOverviewData();
    } catch (error) {
      setUsersError(
        error instanceof ApiError ? error.message : "Unable to update user status."
      );
    } finally {
      setTogglingUserId(null);
    }
  }

  async function handleSignOut() {
    setSigningOut(true);
    setSignOutError("");
    try {
      await authApi.logout();
      router.replace("/auth/login");
    } catch {
      setSignOutError("Unable to confirm sign out. Please try again.");
      setSigningOut(false);
    }
  }

  return (
    <div className="superadmin-page min-h-screen bg-[#EEF2F6] text-[#0F172A] flex flex-col selection:bg-[#F5A623] selection:text-white">
      <header className="myiit-header-gradient h-16 text-white sticky top-0 z-40 px-4 lg:px-8 flex items-center justify-between shadow-md">
        <div className="flex items-center gap-4">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-10 h-10 rounded-xl bg-white p-1 flex items-center justify-center shadow-lg shadow-[#7A0016]/30 group-hover:scale-105 transition-transform">
              <PaceLogo size={32} showText={false} />
            </div>
            <div>
              <div className="text-sm font-black tracking-wider flex items-center gap-1.5">
                <span className="text-[#FFD700]">P.A.C.E.</span>
                <span className="text-xs px-1.5 py-0.5 rounded bg-[#7A0016]/80 text-rose-200 border border-[#7A0016] font-mono">
                  ADMIN
                </span>
              </div>
              <p className="text-[11px] text-stone-300 font-mono">
                MSU-IIT Career Center Administration
              </p>
            </div>
          </Link>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-stone-900/90 border border-stone-800 text-xs text-stone-300">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-mono text-emerald-300">Live Workspace</span>
          </div>

          <div className="flex items-center gap-2 pl-2 border-l border-stone-800">
            <div className="w-9 h-9 rounded-xl bg-[#7A0016] border border-[#F5A623]/40 flex items-center justify-center text-amber-300 font-bold text-xs">
              AD
            </div>
            <div className="hidden sm:block text-left">
              <p className="text-xs font-semibold leading-tight text-stone-200">
                PACE Administrator
              </p>
              <p className="text-[10px] text-stone-400 font-mono">Live session</p>
            </div>
            <button
              type="button"
              onClick={handleSignOut}
              disabled={signingOut}
              aria-label="Sign out"
              title="Sign out"
              className="ml-2 rounded-lg p-1.5 text-stone-300 hover:bg-stone-900 hover:text-white disabled:opacity-50"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {signOutError && (
        <div
          role="alert"
          className="border-b border-red-200 bg-red-50 px-5 py-2 text-xs text-red-700"
        >
          {signOutError}
        </div>
      )}

      <div className="flex-1 flex overflow-hidden">
        <aside className="w-64 border-r border-[#D1D5DB] bg-white p-4 flex-col justify-between hidden md:flex shrink-0">
          <div className="space-y-6">
            <div>
              <p className="text-[10px] font-mono uppercase tracking-wider text-slate-400 px-3 mb-2">
                Platform Hub
              </p>
              <nav className="space-y-1">
                <button
                  onClick={() => setActiveTab("overview")}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${activeTab === "overview"
                      ? "bg-gradient-to-r from-[#7A0016] to-[#5C0011] text-amber-300 border border-[#F5A623]/30 shadow-md shadow-[#7A0016]/20"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                    }`}
                >
                  <BarChart3 className="w-4 h-4" />
                  Executive Overview
                </button>

                <button
                  onClick={() => setActiveTab("users")}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${activeTab === "users"
                      ? "bg-gradient-to-r from-[#7A0016] to-[#5C0011] text-amber-300 border border-[#F5A623]/30 shadow-md shadow-[#7A0016]/20"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                    }`}
                >
                  <div className="flex items-center gap-3">
                    <Users className="w-4 h-4" />
                    Users & Counselors
                  </div>
                  <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-700 font-mono">
                    {loadingUsers ? "…" : usersTotal}
                  </span>
                </button>

                <button
                  onClick={() => setActiveTab("approvals")}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${activeTab === "approvals"
                      ? "bg-gradient-to-r from-[#7A0016] to-[#5C0011] text-amber-300 border border-[#F5A623]/30 shadow-md shadow-[#7A0016]/20"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                    }`}
                >
                  <div className="flex items-center gap-3">
                    <UserCheck className="w-4 h-4" />
                    Account Approvals
                  </div>
                </button>

                <button
                  onClick={() => setActiveTab("analytics")}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${activeTab === "analytics"
                      ? "bg-gradient-to-r from-[#7A0016] to-[#5C0011] text-amber-300 border border-[#F5A623]/30 shadow-md shadow-[#7A0016]/20"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                    }`}
                >
                  <TrendingUp className="w-4 h-4" />
                  Institutional Analytics
                </button>
              </nav>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="flex items-center gap-2 text-[11px] font-bold text-[#7A0016] uppercase tracking-wider">
                <Layers className="w-3.5 h-3.5" /> Portal routes
              </div>
              <p className="text-[11px] text-slate-500">
                Role-restricted portal entry points:
              </p>
              <div className="grid grid-cols-1 gap-1 text-[11px]">
                <Link
                  href="/dashboard/student"
                  className="flex items-center justify-between p-1.5 rounded-lg text-slate-700 hover:bg-slate-200/60"
                >
                  <span>Student View</span>
                  <ChevronRight className="w-3 h-3 text-slate-400" />
                </Link>
                <Link
                  href="/dashboard/counselor"
                  className="flex items-center justify-between p-1.5 rounded-lg text-slate-700 hover:bg-slate-200/60"
                >
                  <span>Counselor Suite</span>
                  <ChevronRight className="w-3 h-3 text-slate-400" />
                </Link>
                <Link
                  href="/dashboard/recruiter"
                  className="flex items-center justify-between p-1.5 rounded-lg text-slate-700 hover:bg-slate-200/60"
                >
                  <span>Recruiter Hub</span>
                  <ChevronRight className="w-3 h-3 text-slate-400" />
                </Link>
                <Link
                  href="/dashboard/mentor"
                  className="flex items-center justify-between p-1.5 rounded-lg text-slate-700 hover:bg-slate-200/60"
                >
                  <span>Industry Mentor</span>
                  <ChevronRight className="w-3 h-3 text-slate-400" />
                </Link>
              </div>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-slate-600 text-[11px]">
            <p className="font-semibold text-[#7A0016] mb-1 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#7A0016]" />
              MSU-IIT PACE
            </p>
            Live administrative governance and account approvals.
          </div>
        </aside>

        <main className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6">
          <div className="flex md:hidden overflow-x-auto gap-2 pb-2 border-b border-slate-200">
            {(["overview", "users", "approvals", "analytics"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap capitalize ${activeTab === tab
                    ? "bg-[#7A0016] text-amber-300"
                    : "bg-white text-slate-600 border border-slate-200"
                  }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {activeTab === "overview" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
              <div className="superadmin-hero relative overflow-hidden rounded-3xl p-6 md:p-8 bg-gradient-to-r from-[#7A0016] via-[#5C0011] to-[#2B0007] border border-[#F5A623]/30 shadow-xl">
                <div className="relative z-10 max-w-2xl space-y-3">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/40 border border-amber-400/30 text-[11px] text-amber-300 font-mono">
                    PACE · LIVE ADMINISTRATION
                  </div>
                  <h1 className="text-2xl md:text-3xl font-black text-white tracking-tight">
                    MSU-IIT PACE Administration Workspace
                  </h1>
                  <p className="text-sm text-stone-200 leading-relaxed">
                    Monitor live institutional counts, review recent activity logs, manage user account status, and process pending counselor, recruiter, and mentor approvals.
                  </p>
                  <div className="flex flex-wrap gap-3 pt-2">
                    <button
                      onClick={() => setActiveTab("approvals")}
                      className="px-4 py-2 rounded-xl bg-[#F5A623] text-stone-950 font-bold text-xs hover:bg-[#FFD700] transition-colors"
                    >
                      Review Account Approvals
                    </button>
                    <button
                      onClick={loadOverviewData}
                      disabled={loadingOverview}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-black/40 hover:bg-black/60 border border-stone-500 text-stone-100 text-xs font-semibold transition-colors disabled:opacity-60"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${loadingOverview ? "animate-spin" : ""}`} />
                      Refresh Metrics
                    </button>
                  </div>
                </div>
              </div>

              {overviewError && (
                <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{overviewError}</span>
                </div>
              )}

              {loadingOverview ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {[0, 1, 2, 3].map((idx) => (
                    <div key={idx} className="p-5 rounded-2xl bg-white border border-slate-200 space-y-3">
                      <SkeletonBlock className="h-4 w-32" />
                      <SkeletonBlock className="h-8 w-20" />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    {
                      label: "Registered Students",
                      value: analytics?.totalStudents ?? 0,
                      sub: `${analytics?.appointments.total ?? 0} total appointments`,
                      icon: Users,
                    },
                    {
                      label: "Candidates Hired",
                      value: analytics?.candidatesHired ?? 0,
                      sub: `${analytics?.totalApplications ?? 0} total applications`,
                      icon: Award,
                    },
                    {
                      label: "Open Job Postings",
                      value: analytics?.openJobs ?? 0,
                      sub: `${analytics?.totalJobs ?? 0} total postings`,
                      icon: Briefcase,
                    },
                    {
                      label: "Registered Counselors",
                      value: analytics?.totalCounselors ?? 0,
                      sub: `${analytics?.totalRecruiters ?? 0} recruiters · ${analytics?.totalMentors ?? 0} mentors`,
                      icon: ShieldCheck,
                    },
                  ].map((stat) => (
                    <div
                      key={stat.label}
                      className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-slate-500 font-medium">{stat.label}</span>
                        <stat.icon className="w-4 h-4 text-[#7A0016]" />
                      </div>
                      <p className="text-2xl font-black text-slate-900">{stat.value}</p>
                      <p className="text-[11px] text-slate-500">{stat.sub}</p>
                    </div>
                  ))}
                </div>
              )}

              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <Clock className="w-4 h-4 text-[#7A0016]" /> Recent Institutional Activity
                  </h3>
                  <span className="text-[11px] text-slate-500 font-mono">
                    {loadingOverview ? "Loading..." : `${logs.length} recent events`}
                  </span>
                </div>

                {loadingOverview ? (
                  <div className="space-y-3">
                    {[0, 1, 2, 3].map((idx) => (
                      <SkeletonBlock key={idx} className="h-12 w-full" />
                    ))}
                  </div>
                ) : logs.length === 0 ? (
                  <p className="text-xs text-slate-500 py-4">
                    No activity logs recorded yet.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {logs.map((log) => (
                      <div
                        key={log.id}
                        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                      >
                        <div className="space-y-0.5">
                          <p className="font-semibold text-slate-800">
                            {log.action}{" "}
                            <span className="font-normal text-slate-500">
                              ({log.entityType})
                            </span>
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {log.user
                              ? `${log.user.email} · ${log.user.role.name}`
                              : "System"}
                          </p>
                        </div>
                        <span className="text-[11px] text-slate-400 font-mono whitespace-nowrap">
                          {new Date(log.createdAt).toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {activeTab === "users" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <Users className="w-5 h-5 text-[#7A0016]" /> User & Counselor Directory
                  </h2>
                  <p className="text-xs text-slate-500">
                    Manage active status across live registered accounts.
                  </p>
                </div>
                <button
                  onClick={loadUsers}
                  disabled={loadingUsers}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loadingUsers ? "animate-spin" : ""}`} />
                  Refresh
                </button>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by email or name..."
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-white text-xs text-slate-900 focus:outline-none focus:border-[#7A0016]"
                  />
                </div>
                <select
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value as BackendRole | "")}
                  className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs text-slate-700 focus:outline-none focus:border-[#7A0016]"
                >
                  <option value="">All roles</option>
                  <option value="student">Student</option>
                  <option value="counselor">Counselor</option>
                  <option value="recruiter">Recruiter</option>
                  <option value="mentor">Mentor</option>
                </select>
              </div>

              {usersError && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
                  {usersError}
                </div>
              )}

              <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                {loadingUsers ? (
                  <div className="p-5 space-y-3">
                    {[0, 1, 2, 3, 4].map((idx) => (
                      <SkeletonBlock key={idx} className="h-14 w-full" />
                    ))}
                  </div>
                ) : users.length === 0 ? (
                  <p className="p-6 text-xs text-slate-500">
                    No users match your current filters.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {users.map((u) => (
                      <div
                        key={u.id}
                        className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-semibold text-slate-900">
                              {getDisplayName(u)}
                            </span>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase bg-slate-100 text-slate-700">
                              {u.role.name}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${u.isActive
                                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                  : "bg-rose-50 text-rose-700 border border-rose-200"
                                }`}
                            >
                              {u.isActive ? "Active" : "Inactive"}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500">
                            {u.email} · {getSubtitle(u)}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleToggleUserStatus(u)}
                          disabled={togglingUserId === u.id}
                          className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors disabled:opacity-50 ${u.isActive
                              ? "border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
                              : "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                            }`}
                        >
                          {togglingUserId === u.id
                            ? "Updating..."
                            : u.isActive
                              ? "Deactivate"
                              : "Activate"}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {activeTab === "approvals" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <AccountApprovalsPanel />
            </motion.div>
          )}

          {activeTab === "analytics" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
              <div>
                <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <Activity className="w-5 h-5 text-[#7A0016]" /> Institutional Analytics
                </h2>
                <p className="text-xs text-slate-500">
                  Live counts aggregated directly from the PACE backend database.
                </p>
              </div>

              {loadingOverview ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {[0, 1, 2, 3, 4, 5].map((idx) => (
                    <div key={idx} className="p-5 rounded-2xl bg-white border border-slate-200 space-y-3">
                      <SkeletonBlock className="h-4 w-28" />
                      <SkeletonBlock className="h-8 w-16" />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {[
                    { label: "Total Students", value: analytics?.totalStudents ?? 0 },
                    { label: "Total Counselors", value: analytics?.totalCounselors ?? 0 },
                    { label: "Total Recruiters", value: analytics?.totalRecruiters ?? 0 },
                    { label: "Total Industry Mentors", value: analytics?.totalMentors ?? 0 },
                    { label: "Open / Total Jobs", value: `${analytics?.openJobs ?? 0} / ${analytics?.totalJobs ?? 0}` },
                    { label: "Applications / Hired", value: `${analytics?.totalApplications ?? 0} / ${analytics?.candidatesHired ?? 0}` },
                    { label: "Scheduled Appointments", value: analytics?.appointments.scheduled ?? 0 },
                    { label: "Pending Appointments", value: analytics?.appointments.pending ?? 0 },
                    { label: "Completed Appointments", value: analytics?.appointments.completed ?? 0 },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-1"
                    >
                      <p className="text-xs text-slate-500 font-medium">{item.label}</p>
                      <p className="text-2xl font-black text-slate-900">{item.value}</p>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </main>
      </div>
    </div>
  );
}

export default function SuperadminDashboardPage() {
  return (
    <DashboardAuthGuard allowedRoles={["admin", "superadmin"]}>
      <SuperadminDashboardContent />
    </DashboardAuthGuard>
  );
}
