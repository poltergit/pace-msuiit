"use client";

import { useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, Clock, LoaderCircle } from "lucide-react";
import { ApiError, authApi } from "@/lib/api/client";
import type { CounselorProfile } from "@/lib/api/types";

export default function CounselorAvailabilityPanel({
  onProfileLoaded,
}: {
  onProfileLoaded?: (profile: CounselorProfile) => void;
}) {
  const [profile, setProfile] = useState<CounselorProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    let active = true;
    authApi
      .counselorProfile()
      .then(({ profile: current }) => {
        if (!active) return;
        setProfile(current);
        onProfileLoaded?.(current);
        setLoading(false);
      })
      .catch((requestError: unknown) => {
        if (!active) return;
        setError(
          requestError instanceof ApiError
            ? requestError.message
            : "Unable to load your availability status."
        );
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [onProfileLoaded]);

  async function handleToggleAvailability(nextAvailable: boolean) {
    if (!profile) return;
    setSaving(true);
    setError("");
    setSaved(false);
    try {
      const { profile: updated } = await authApi.updateCounselorProfile({
        isAvailable: nextAvailable,
      });
      setProfile(updated);
      onProfileLoaded?.(updated);
      setSaved(true);
    } catch (requestError) {
      setError(
        requestError instanceof ApiError
          ? requestError.message
          : "Unable to update availability."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="space-y-5">
      <div className="rounded-xl border border-[#E2E8F0] border-l-4 border-l-[#7A0016] bg-white p-6 shadow-xs">
        <p className="text-[11px] font-bold uppercase tracking-wider text-[#7A0016]">
          Counselor schedule
        </p>
        <h2 className="mt-1 flex items-center gap-2 text-lg font-bold text-[#0F172A]">
          <Clock size={18} className="text-[#7A0016]" /> Availability status
        </h2>
        <p className="mt-1 text-xs text-[#64748B]">
          Control whether students can request new counseling sessions with you.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-700"
        >
          <AlertCircle size={16} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {saved && (
        <div className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-medium text-emerald-800">
          <CheckCircle2 size={16} className="shrink-0" />
          <span>Availability status updated.</span>
        </div>
      )}

      {loading && (
        <div
          className="space-y-4 rounded-xl border border-slate-200 bg-white p-6"
          aria-busy="true"
          aria-label="Loading counselor availability"
        >
          <div className="h-5 w-48 animate-pulse rounded bg-slate-200" />
          <div className="h-14 w-full animate-pulse rounded-xl bg-slate-100" />
        </div>
      )}

      {!loading && profile && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="space-y-1">
              <p className="text-sm font-semibold text-slate-900">
                Accepting new student appointments
              </p>
              <p className="text-xs text-slate-500">
                Current status:{" "}
                <span
                  className={
                    profile.isAvailable
                      ? "font-semibold text-emerald-700"
                      : "font-semibold text-rose-700"
                  }
                >
                  {profile.isAvailable ? "Available" : "Unavailable"}
                </span>
              </p>
            </div>

            <button
              type="button"
              onClick={() => handleToggleAvailability(!profile.isAvailable)}
              disabled={saving}
              className={`inline-flex h-10 items-center justify-center gap-2 rounded-lg px-4 text-xs font-semibold transition-colors disabled:opacity-60 ${
                profile.isAvailable
                  ? "border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
                  : "bg-[#7A0016] text-white hover:bg-[#5E0011]"
              }`}
            >
              {saving && <LoaderCircle size={14} className="animate-spin" />}
              {profile.isAvailable ? "Set as Unavailable" : "Set as Available"}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
