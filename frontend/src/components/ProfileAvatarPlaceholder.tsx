"use client";

import { Camera, UserRound } from "lucide-react";

function getInitials(name?: string): string {
  if (!name) return "";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function ProfileAvatarPlaceholder({
  name,
  subtitle = "Profile photo placeholder",
}: {
  name?: string;
  subtitle?: string;
}) {
  const initials = getInitials(name);

  return (
    <div className="flex items-center gap-3.5 shrink-0">
      <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-dashed border-[#7A0016]/30 bg-rose-50/70 text-[#7A0016]">
        {initials ? (
          <span className="text-lg font-bold tracking-tight">{initials}</span>
        ) : (
          <UserRound size={24} />
        )}
        <span
          aria-hidden="true"
          className="absolute -bottom-1.5 -right-1.5 flex h-6 w-6 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-xs"
        >
          <Camera size={12} />
        </span>
      </div>
      <div className="hidden sm:block">
        <p className="text-xs font-semibold text-slate-700">{subtitle}</p>
        <p className="text-[11px] text-slate-400">Photo upload coming soon</p>
      </div>
    </div>
  );
}
