"use client";

import { CheckCircle2, Info, LoaderCircle, ShieldCheck, X } from "lucide-react";

export function ProfileToast({
  message,
  variant = "info",
  onClose,
}: {
  message: string;
  variant?: "info" | "success";
  onClose: () => void;
}) {
  const isSuccess = variant === "success";
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-live="polite"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[1px]"
    >
      <div
        className={`w-full max-w-sm rounded-2xl border bg-white p-6 shadow-2xl space-y-4 ${
          isSuccess ? "border-emerald-200" : "border-[#E8D7B2]"
        }`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                isSuccess
                  ? "bg-emerald-50 text-emerald-600"
                  : "bg-rose-50 text-[#7A0016]"
              }`}
            >
              {isSuccess ? <CheckCircle2 size={20} /> : <Info size={20} />}
            </span>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                {isSuccess ? "Profile Verified & Saved" : "Edit Mode Enabled"}
              </h3>
              <p className="mt-1 text-xs leading-5 text-slate-600">{message}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close popup"
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X size={16} />
          </button>
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className={`h-9 rounded-lg px-4 text-xs font-semibold text-white transition ${
              isSuccess
                ? "bg-emerald-600 hover:bg-emerald-700"
                : "bg-[#7A0016] hover:bg-[#5E0011]"
            }`}
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}

export function ProfileVerifyModal({
  open,
  saving,
  onCancel,
  onConfirm,
}: {
  open: boolean;
  saving: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="verify-profile-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]"
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl space-y-4">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-[#7A0016]">
            <ShieldCheck size={20} />
          </span>
          <div>
            <h3 id="verify-profile-title" className="text-base font-bold text-slate-900">
              Verify profile changes
            </h3>
            <p className="mt-1 text-xs leading-5 text-slate-500">
              Please confirm that the updated information is accurate before saving it to your PACE account.
            </p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={saving}
            className="h-10 rounded-lg border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={saving}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#7A0016] px-4 text-xs font-semibold text-white hover:bg-[#5E0011] disabled:opacity-60"
          >
            {saving && <LoaderCircle size={14} className="animate-spin" />}
            {saving ? "Verifying & saving…" : "Confirm & Save"}
          </button>
        </div>
      </div>
    </div>
  );
}
