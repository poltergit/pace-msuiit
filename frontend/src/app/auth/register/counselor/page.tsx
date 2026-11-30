"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Compass,
  LockKeyhole,
  Mail,
  ShieldCheck,
  LoaderCircle,
} from "lucide-react";
import PaceLogo from "@/components/PaceLogo";
import { ApiError, authApi } from "@/lib/api/client";

type RegistrationValues = {
  email: string;
  employeeId: string;
  department: string;
  phone: string;
  password: string;
  confirmPassword: string;
};

const initialValues: RegistrationValues = {
  email: "",
  employeeId: "",
  department: "",
  phone: "",
  password: "",
  confirmPassword: "",
};

const inputClass = "h-11 w-full rounded-lg border border-slate-200 bg-white px-3.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#7A0016] focus:ring-4 focus:ring-[#7A0016]/[0.07]";
const labelClass = "mb-1.5 block text-xs font-semibold text-slate-700";

export default function CounselorRegistrationPage() {
  const [values, setValues] = useState(initialValues);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  function update<K extends keyof RegistrationValues>(key: K, value: RegistrationValues[K]) {
    setValues((current) => ({ ...current, [key]: value }));
    setError("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (values.password.length < 8) {
      setError("Choose a password with at least 8 characters.");
      return;
    }
    if (values.password !== values.confirmPassword) {
      setError("The passwords do not match.");
      return;
    }

    setIsLoading(true);
    try {
      await authApi.registerCounselor({
        email: values.email.trim(),
        password: values.password,
        employeeId: values.employeeId.trim(),
        department: values.department.trim(),
        phone: values.phone.trim(),
      });
      setValues((current) => ({ ...current, password: "", confirmPassword: "" }));
      setSuccess(true);
    } catch (requestError) {
      if (requestError instanceof ApiError) {
        const issue = requestError.issues?.[0]?.message;
        setError(issue || requestError.message);
      } else {
        setError("We couldn't complete your registration. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#F4F6F8] text-slate-900">
      <div className="mx-auto grid min-h-screen max-w-[1440px] lg:grid-cols-[0.86fr_1.14fr]">
        <aside className="relative hidden overflow-hidden bg-[#5C0011] px-12 py-10 text-white lg:flex lg:flex-col xl:px-16">
          <div className="absolute inset-0 opacity-20" aria-hidden="true">
            <div className="absolute -right-36 -top-32 h-[32rem] w-[32rem] rounded-full border border-amber-200/40" />
            <div className="absolute -right-12 top-12 h-[23rem] w-[23rem] rounded-full border border-amber-200/30" />
            <div className="absolute -bottom-48 -left-40 h-[34rem] w-[34rem] rounded-full border border-white/20" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_22%_78%,rgba(245,166,35,0.24),transparent_38%)]" />
          </div>

          <Link href="/" className="relative z-10 inline-flex w-fit items-center gap-3 rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-300">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-white p-1.5">
              <PaceLogo size={38} showText={false} />
            </span>
            <span>
              <span className="block text-sm font-bold tracking-[0.18em]">P.A.C.E.</span>
              <span className="block text-[10px] tracking-[0.12em] text-white/65">MSU–IIT</span>
            </span>
          </Link>

          <div className="relative z-10 my-auto max-w-lg py-20">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-amber-200/25 bg-white/10 text-amber-300">
              <Compass size={22} />
            </span>
            <p className="mt-8 text-xs font-semibold uppercase tracking-[0.22em] text-amber-300">Counselor application</p>
            <h1 className="mt-4 text-4xl font-semibold leading-[1.08] tracking-tight xl:text-5xl">
              Guidance begins with a <span className="font-serif italic text-amber-300">welcome.</span>
            </h1>
            <p className="mt-6 max-w-md text-sm leading-7 text-white/75">
              Submit your counselor details for administrator review. Account access is enabled only after approval.
            </p>
            <div className="mt-10 flex items-start gap-3 border-t border-white/15 pt-5">
              <ShieldCheck size={17} className="mt-0.5 shrink-0 text-amber-300" />
              <p className="text-xs leading-5 text-white/65">
                Your application remains pending until an administrator reviews it. You will not be able to sign in before approval.
              </p>
            </div>
          </div>

          <p className="relative z-10 border-t border-white/15 pt-5 text-[11px] text-white/55">
            Mindanao State University – Iligan Institute of Technology
          </p>
        </aside>

        <section className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-10">
          <div className="w-full max-w-[560px]">
            <div className="mb-8 flex items-center justify-between lg:hidden">
              <Link href="/" className="inline-flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-white p-1 shadow-sm">
                  <PaceLogo size={36} showText={false} />
                </span>
                <span><span className="block text-sm font-bold tracking-[0.15em]">P.A.C.E.</span><span className="text-[10px] text-slate-500">MSU–IIT</span></span>
              </Link>
              <Link href="/auth/login" className="text-xs font-semibold text-[#7A0016] hover:underline">Sign in</Link>
            </div>

            <div className="mb-7">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#9A6A20]">Counselor application</p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">Create your PACE account</h2>
              <p className="mt-2 text-sm leading-6 text-slate-500">Submit your profile for review. You can sign in after an administrator approves your application.</p>
            </div>

            {success ? (
              <section className="rounded-2xl border border-emerald-200 bg-white p-8 text-center shadow-xl shadow-slate-900/[0.04] sm:p-10">
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-700"><CheckCircle2 size={27} /></span>
                <p className="mt-6 text-[10px] font-bold uppercase tracking-[0.2em] text-[#9A6A20]">Application submitted</p>
                <h3 className="mt-3 text-2xl font-semibold tracking-tight">Your details are under review.</h3>
                <p className="mt-3 text-sm leading-6 text-slate-500">The counselor application for <strong className="font-semibold text-slate-700">{values.email}</strong> is pending administrator approval. You can sign in after it is approved.</p>
                <Link href="/auth/login" className="mt-7 inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#7A0016] text-sm font-semibold text-white transition hover:bg-[#5C0011]">
                  Return to sign in <ArrowRight size={16} />
                </Link>
              </section>
            ) : (
              <form onSubmit={handleSubmit} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xl shadow-slate-900/[0.04] sm:p-8">
                <div className="space-y-5">
                  <div>
                    <label htmlFor="counselor-email" className={labelClass}>Email address</label>
                    <div className="relative">
                      <Mail size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        id="counselor-email"
                        type="email"
                        value={values.email}
                        onChange={(event) => update("email", event.target.value)}
                        required
                        autoComplete="email"
                        placeholder="you@example.com"
                        className={`${inputClass} pl-10`}
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="employeeId" className={labelClass}>Employee ID</label>
                      <input id="employeeId" value={values.employeeId} onChange={(event) => update("employeeId", event.target.value)} required autoComplete="off" placeholder="Your employee ID" className={inputClass} />
                    </div>
                    <div>
                      <label htmlFor="department" className={labelClass}>Department / office</label>
                      <input id="department" value={values.department} onChange={(event) => update("department", event.target.value)} required autoComplete="organization" placeholder="Your department" className={inputClass} />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="phone" className={labelClass}>Contact number</label>
                    <input id="phone" type="tel" value={values.phone} onChange={(event) => update("phone", event.target.value)} required autoComplete="tel" placeholder="+63 9XX XXX XXXX" className={inputClass} />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="password" className={labelClass}>Create password</label>
                      <input id="password" type="password" value={values.password} onChange={(event) => update("password", event.target.value)} required minLength={8} autoComplete="new-password" placeholder="At least 8 characters" className={inputClass} />
                    </div>
                    <div>
                      <label htmlFor="confirmPassword" className={labelClass}>Confirm password</label>
                      <input id="confirmPassword" type="password" value={values.confirmPassword} onChange={(event) => update("confirmPassword", event.target.value)} required minLength={8} autoComplete="new-password" placeholder="Re-enter password" className={inputClass} />
                    </div>
                  </div>
                </div>

                {error && <div role="alert" className="mt-5 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-xs leading-5 text-red-700"><AlertCircle size={16} className="mt-0.5 shrink-0" />{error}</div>}

                <button
                  type="submit"
                  disabled={isLoading}
                  className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#7A0016] px-5 text-sm font-semibold text-white transition hover:bg-[#5C0011] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7A0016] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isLoading ? <><LoaderCircle size={17} className="animate-spin" /> Submitting application…</> : <>Submit counselor application <ArrowRight size={16} /></>}
                </button>

                <p className="mt-4 flex items-start justify-center gap-2 text-center text-[10px] leading-5 text-slate-400">
                  <LockKeyhole size={13} className="mt-0.5 shrink-0" />
                  Your account remains inactive until an administrator approves your application.
                </p>
              </form>
            )}

            <p className="mt-7 text-center text-[10px] leading-5 text-slate-400">
              Need help? Contact the Career Development and Placement Office.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
