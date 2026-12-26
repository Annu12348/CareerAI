"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Loader2,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ArrowLeft,
  RefreshCw,
  Mail,
} from "lucide-react";
import { useVerifyEmail } from "../../../auth/hooks/useVerifyEmail";

const REDIRECT_SECONDS = 5;

export default function VerifyEmailCard({ token }) {
  const router = useRouter();
  const hasTriggeredRef = useRef(false);
  const [redirectCountdown, setRedirectCountdown] = useState(REDIRECT_SECONDS);

  const {
    loading,
    error,
    successMessage,
    alreadyVerified,
    verifyEmail,
    resetState,
  } = useVerifyEmail();

  useEffect(() => {
    if (!token || hasTriggeredRef.current) return;
    hasTriggeredRef.current = true;
    verifyEmail(token);
  }, [token, verifyEmail]);

  useEffect(() => {
    if (!successMessage) return;

    if (typeof window !== "undefined") {
      sessionStorage.removeItem("pendingVerificationEmail");
    }

    // Auto-redirect only when the account was already verified
    if (!alreadyVerified) return;

    setRedirectCountdown(REDIRECT_SECONDS);

    const intervalId = setInterval(() => {
      setRedirectCountdown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);

    const timeoutId = setTimeout(() => {
      router.replace("/auth/login");
    }, REDIRECT_SECONDS * 1000);

    return () => {
      clearInterval(intervalId);
      clearTimeout(timeoutId);
    };
  }, [successMessage, alreadyVerified, router]);

  const handleRetry = () => {
    setRedirectCountdown(REDIRECT_SECONDS);
    resetState();
    if (token) {
      verifyEmail(token);
    }
  };

  const isVerifying = Boolean(token) && (loading || (!error && !successMessage));

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-[#0B0F19] px-4 py-12 text-slate-100 font-sans">
      {/* Top Left Brand Logo (Matches CheckEmailCard) */}
      <div className="absolute top-6 left-6 flex items-center gap-2">
        <div className="flex h-6 w-6 items-center justify-center rounded-md bg-indigo-600 text-xs font-bold text-white">
          C
        </div>
        <span className="text-lg font-bold tracking-tight text-white">
          CareerAI
        </span>
      </div>

      {/* Main Card */}
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-[#111827] p-8 text-center shadow-xl">
        {/* 1. Missing Token State */}
        {!token && (
          <>
            <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-amber-500/10 text-amber-400 ring-4 ring-amber-500/20">
              <AlertTriangle className="h-8 w-8" />
            </div>

            <h1 className="mb-2 text-2xl font-bold tracking-tight text-white">
              Invalid Verification Link
            </h1>
            <p className="mb-8 text-sm leading-relaxed text-slate-400">
              The verification token is missing or incomplete. Please open the full link from your email inbox or request a new one.
            </p>

            <div className="space-y-3">
              <button
                type="button"
                onClick={() => router.push("/auth/check-email")}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white transition-all hover:bg-indigo-500 hover:shadow-lg hover:shadow-indigo-500/20 active:scale-[0.98]"
              >
                <Mail className="h-4 w-4" />
                Request New Link
              </button>

              <button
                type="button"
                onClick={() => router.push("/auth/login")}
                className="inline-flex items-center justify-center gap-2 pt-2 text-sm font-medium text-slate-400 transition-colors hover:text-white"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Login
              </button>
            </div>
          </>
        )}

        {/* 2. Loading / Verifying State */}
        {isVerifying && (
          <>
            <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-indigo-950 text-indigo-400 ring-4 ring-indigo-900/40">
              <Loader2 className="h-8 w-8 animate-spin" />
            </div>

            <h1 className="mb-2 text-2xl font-bold tracking-tight text-white">
              Verifying Your Email
            </h1>
            <p className="mb-6 text-sm leading-relaxed text-slate-400">
              Please wait a moment while we confirm your account credentials...
            </p>

            <div className="mx-auto inline-flex items-center gap-2 rounded-lg border border-slate-800 bg-[#1F2937] px-4 py-2 text-xs text-slate-300">
              <span className="h-2 w-2 animate-pulse rounded-full bg-indigo-400" />
              Validating security token
            </div>
          </>
        )}

        {/* 3. Error State */}
        {token && !loading && error && (
          <>
            <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-rose-500/10 text-rose-400 ring-4 ring-rose-500/20">
              <XCircle className="h-8 w-8" />
            </div>

            <h1 className="mb-2 text-2xl font-bold tracking-tight text-white">
              Verification Failed
            </h1>

            <div
              role="alert"
              className="mx-auto mb-6 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs leading-relaxed text-rose-300"
            >
              {error}
            </div>

            <p className="mb-6 text-xs text-slate-400">
              Verification links expire after 24 hours or can only be used once.
            </p>

            <div className="space-y-3">
              <button
                type="button"
                onClick={handleRetry}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white transition-all hover:bg-indigo-500 hover:shadow-lg hover:shadow-indigo-500/20 active:scale-[0.98]"
              >
                <RefreshCw className="h-4 w-4" />
                Try Again
              </button>

              <button
                type="button"
                onClick={() => router.push("/auth/check-email")}
                className="w-full rounded-xl border border-slate-700 bg-[#1F2937]/60 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:border-slate-600 hover:bg-[#1F2937]"
              >
                Resend Verification Link
              </button>
            </div>

            <div className="mt-8 border-t border-slate-800/80 pt-6">
              <button
                type="button"
                onClick={() => router.push("/auth/login")}
                className="inline-flex items-center gap-2 text-sm font-medium text-slate-400 transition-colors hover:text-white"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Login
              </button>
            </div>
          </>
        )}

        {/* 4. Success / Already Verified State */}
        {token && !loading && !error && successMessage && (
          <>
            <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-400 ring-4 ring-emerald-500/20">
              <CheckCircle2 className="h-8 w-8" />
            </div>

            <h1 className="mb-2 text-2xl font-bold tracking-tight text-white">
              {alreadyVerified ? "Email Already Verified" : "Email Verified!"}
            </h1>

            <p
              role="status"
              className="mb-6 text-sm leading-relaxed text-slate-300"
            >
              {successMessage}
            </p>

            <button
              type="button"
              onClick={() => router.replace("/auth/login")}
              className="block w-full rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white transition-all hover:bg-indigo-500 hover:shadow-lg hover:shadow-indigo-500/20 active:scale-[0.98]"
            >
              Continue to Login
            </button>

            {alreadyVerified && (
              <p className="mt-4 text-xs text-slate-500">
                Redirecting to login in{" "}
                <span className="font-medium text-slate-300">
                  {redirectCountdown}s
                </span>
                ...
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}