"use client";

import React, { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Mail, ArrowLeft } from "lucide-react";
import { useResendVerification } from "../../../auth/hooks/useResendVerification";

export default function CheckEmailCard() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const queryEmail = searchParams.get("email")?.trim() || "";
  const [fallbackEmail, setFallbackEmail] = useState("");

  useEffect(() => {
    if (queryEmail) {
      sessionStorage.setItem("pendingVerificationEmail", queryEmail);
      setFallbackEmail(queryEmail);
    } else {
      const storedEmail =
        sessionStorage.getItem("pendingVerificationEmail")?.trim() || "";
      if (storedEmail) {
        setFallbackEmail(storedEmail);
      }
    }
  }, [queryEmail]);

  const rawEmail = queryEmail || fallbackEmail;
  const displayEmail = rawEmail || "your email address";

  const {
    handleResend,
    isResending,
    statusMessage,
    errorMessage,
    cooldown,
  } = useResendVerification(45);

  const canResend = Boolean(rawEmail) && cooldown === 0 && !isResending;

  const onResendClick = async () => {
    if (!canResend) return;
    await handleResend(rawEmail);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0B0F19] px-4 py-12 text-slate-100 font-sans">
      {/* Top Left Logo */}
      <div className="absolute top-6 left-6 flex items-center gap-2">
        <div className="h-6 w-6 rounded-md bg-indigo-600 flex items-center justify-center text-white font-bold text-xs">
          C
        </div>
        <span className="font-bold tracking-tight text-lg text-white">CareerAI</span>
      </div>

      {/* Main Card */}
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-[#111827] p-8 text-center shadow-xl">
        {/* Icon Badge */}
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-indigo-950 text-indigo-400 ring-4 ring-indigo-900/40">
          <Mail className="h-8 w-8 animate-pulse" />
        </div>

        {/* Heading */}
        <h1 className="mb-2 text-2xl font-bold tracking-tight text-white">
          Verify Your Email
        </h1>
        <p className="mb-4 text-sm text-slate-400">
          We&apos;ve sent a verification link to your email address
        </p>

        {/* Email Badge */}
        <div className="mx-auto mb-6 inline-flex items-center gap-2 rounded-lg border border-slate-800 bg-[#1F2937] px-4 py-2 text-sm text-indigo-300">
          <span className="truncate max-w-[240px] font-medium">{displayEmail}</span>
        </div>

        {/* Instructions */}
        <p className="mb-8 text-sm leading-relaxed text-slate-400">
          Click the link in the email to activate your account. If you don&apos;t see it, please check your spam or promotional folder.
        </p>

        {/* Primary Action */}
        <a
          href="https://mail.google.com"
          target="_blank"
          rel="noopener noreferrer"
          className="block w-full rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white transition-all hover:bg-indigo-500 hover:shadow-lg hover:shadow-indigo-500/20 active:scale-[0.98]"
        >
          Open Mail App
        </a>

        {/* Resend Section */}
        <div className="mt-6 flex items-center justify-center gap-2 text-xs text-slate-400">
          <span>Didn&apos;t receive the email?</span>
          <button
            type="button"
            onClick={onResendClick}
            disabled={!canResend}
            className={`font-semibold transition-colors ${
              canResend
                ? "text-indigo-400 hover:text-indigo-300 underline underline-offset-4 cursor-pointer"
                : "text-slate-500 cursor-not-allowed"
            }`}
          >
            {isResending ? "Sending..." : "Resend Verification"}
          </button>
          {cooldown > 0 && <span className="text-slate-500">(in {cooldown}s)</span>}
        </div>

        {/* Inline Status / Error Feedback */}
        {statusMessage && (
          <p
            role="status"
            className="mt-4 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300"
          >
            {statusMessage}
          </p>
        )}

        {errorMessage && (
          <p
            role="alert"
            className="mt-4 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300"
          >
            {errorMessage}
          </p>
        )}

        {!rawEmail && (
          <p className="mt-4 text-xs text-amber-400/90">
            Email parameter is missing from URL. Return to signup or login to request a new link.
          </p>
        )}

        {/* Back Link */}
        <div className="mt-8 border-t border-slate-800/80 pt-6">
          <button
            type="button"
            onClick={() => router.push("/auth/login")}
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Login
          </button>
        </div>
      </div>
    </div>
  );
}