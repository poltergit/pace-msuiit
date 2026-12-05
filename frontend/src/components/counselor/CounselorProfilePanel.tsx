"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import {
  AlertCircle,
  CheckCircle2,
  LoaderCircle,
  Pencil,
  Save,
  ShieldCheck,
  UserCheck,
  X,
} from "lucide-react";
import ProfileAvatarPlaceholder from "@/components/ProfileAvatarPlaceholder";
import { ApiError, authApi } from "@/lib/api/client";
import type { CounselorProfile } from "@/lib/api/types";

type CounselorForm = {
  department: string;
  phone: string;
};

const fieldClass =
  "mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm font-normal text-slate-900 outline-none transition focus:border-[#7A0016] focus:ring-2 focus:ring-[#7A0016]/10";

export default function CounselorProfilePanel({
  onProfileLoaded,
}: {
  onProfileLoaded?: (profile: CounselorProfile) => void;
}) {
  const [profile, setProfile] = useState<CounselorProfile | null>(null);
  const [form, setForm] = useState<CounselorForm>({
    department: "",
    phone: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  const [editModalOpen, setEditModalOpen] = useState(false);
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    let active = true;
    authApi
      .counselorProfile()
      .then(({ profile: current }) => {
        if (!active) return;
        setProfile(current);
        setForm({
          department: current.department,
          phone: current.phone,
        });
        onProfileLoaded?.(current);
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
  }, [onProfileLoaded]);

  function openEditModal() {
    if (profile) {
      setForm({
        department: profile.department,
        phone: profile.phone,
      });
    }
    setError("");
    setSaved(false);
    setVerifying(false);
    setEditModalOpen(true);
  }

  function closeEditModal() {
    if (saving) return;
    setEditModalOpen(false);
    setVerifying(false);
  }

  function handleFormSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setVerifying(true);
  }

  async function handleConfirmSave() {
    setSaving(true);
    setError("");
    setSaved(false);
    try {
      const { profile: updated } = await authApi.updateCounselorProfile({
        department: form.department.trim(),
        phone: form.phone.trim(),
      });
      setProfile(updated);
      onProfileLoaded?.(updated);
      setSaved(true);
      setVerifying(false);
      setEditModalOpen(false);
    } catch (requestError) {
      setVerifying(false);
      setError(
        requestError instanceof ApiError
          ? requestError.message
          : "Unable to save your counselor profile."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="space-y-5">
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
          <span>Counselor profile updated and verified.</span>
        </div>
      )}

      {loading && (
        <div
          className="space-y-5 rounded-xl border border-slate-200 bg-white p-6"
          aria-busy="true"
          aria-label="Loading counselor profile"
        >
          <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-5">
            <div className="space-y-2">
              <div className="h-3 w-28 animate-pulse rounded bg-slate-200" />
              <div className="h-6 w-44 animate-pulse rounded bg-slate-200" />
            </div>
            <div className="h-16 w-16 animate-pulse rounded-2xl bg-slate-100" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {[0, 1, 2, 3].map((idx) => (
              <div key={idx} className="space-y-2">
                <div className="h-3 w-24 animate-pulse rounded bg-slate-200" />
                <div className="h-10 w-full animate-pulse rounded-lg bg-slate-100" />
              </div>
            ))}
          </div>
          <div className="h-10 w-32 animate-pulse rounded-lg bg-slate-200" />
        </div>
      )}

      {!loading && profile && (
        <div className="rounded-xl border border-[#E2E8F0] border-l-4 border-l-[#7A0016] bg-white p-6 shadow-xs space-y-6">
          <div className="flex flex-col gap-4 border-b border-slate-100 pb-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#7A0016]">
                Counselor account
              </p>
              <h2 className="mt-1 flex items-center gap-2 text-lg font-bold text-[#0F172A]">
                <UserCheck size={18} className="text-[#7A0016]" /> Counselor profile
              </h2>
              <p className="mt-1 text-xs text-[#64748B]">
                Your live counselor details retrieved from your PACE account.
              </p>
            </div>
            <ProfileAvatarPlaceholder name={profile.department} />
          </div>

          <dl className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
              <dt className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Employee ID
              </dt>
              <dd className="mt-1 text-sm font-semibold text-slate-900">
                {profile.employeeId}
              </dd>
            </div>
            <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
              <dt className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Approval Status
              </dt>
              <dd className="mt-1 text-sm font-semibold capitalize text-slate-900">
                {profile.approvalStatus}
              </dd>
            </div>
            <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
              <dt className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Department
              </dt>
              <dd className="mt-1 text-sm font-semibold text-slate-900">
                {profile.department}
              </dd>
            </div>
            <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
              <dt className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Phone
              </dt>
              <dd className="mt-1 text-sm font-semibold text-slate-900">
                {profile.phone}
              </dd>
            </div>
          </dl>

          <div className="flex justify-end border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={openEditModal}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#7A0016] px-4 text-xs font-semibold text-white transition hover:bg-[#5E0011]"
            >
              <Pencil size={14} /> Edit profile
            </button>
          </div>
        </div>
      )}

      {editModalOpen && profile && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-counselor-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl space-y-5">
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <h3
                  id="edit-counselor-modal-title"
                  className="text-base font-bold text-slate-900"
                >
                  {verifying ? "Verify counselor changes" : "Edit counselor profile"}
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  {verifying
                    ? "Please confirm these updated details before saving."
                    : "Update your department and contact phone."}
                </p>
              </div>
              <button
                type="button"
                onClick={closeEditModal}
                disabled={saving}
                aria-label="Close modal"
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
              >
                <X size={16} />
              </button>
            </div>

            {!verifying ? (
              <form onSubmit={handleFormSubmit} className="space-y-4">
                <label className="block text-xs font-semibold text-slate-700">
                  Department
                  <input
                    type="text"
                    value={form.department}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, department: e.target.value }))
                    }
                    required
                    className={fieldClass}
                  />
                </label>

                <label className="block text-xs font-semibold text-slate-700">
                  Phone
                  <input
                    type="text"
                    value={form.phone}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, phone: e.target.value }))
                    }
                    required
                    className={fieldClass}
                  />
                </label>

                <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
                  <button
                    type="button"
                    onClick={closeEditModal}
                    className="h-10 rounded-lg border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#7A0016] px-4 text-xs font-semibold text-white hover:bg-[#5E0011]"
                  >
                    <Save size={14} /> Save changes
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-4">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2 text-xs">
                  <div className="flex items-center gap-2 font-semibold text-[#7A0016]">
                    <ShieldCheck size={15} /> Confirm updated details
                  </div>
                  <p className="text-slate-700">
                    <span className="font-semibold">Department:</span> {form.department.trim()}
                  </p>
                  <p className="text-slate-700">
                    <span className="font-semibold">Phone:</span> {form.phone.trim()}
                  </p>
                </div>

                <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
                  <button
                    type="button"
                    onClick={() => setVerifying(false)}
                    disabled={saving}
                    className="h-10 rounded-lg border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmSave}
                    disabled={saving}
                    className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#7A0016] px-4 text-xs font-semibold text-white hover:bg-[#5E0011] disabled:opacity-60"
                  >
                    {saving && <LoaderCircle size={14} className="animate-spin" />}
                    {saving ? "Saving…" : "Confirm & Save"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
