import { useState, useEffect, useCallback } from "react";
import { resendVerification } from "../../services/auth.service";

const RESEND_COOLDOWN_SECONDS = 45;

export const useResendVerification = (initialCooldown = RESEND_COOLDOWN_SECONDS) => {
  const [isResending, setIsResending] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [cooldown, setCooldown] = useState(initialCooldown);

  useEffect(() => {
    if (cooldown <= 0) return;

    const intervalId = setInterval(() => {
      setCooldown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(intervalId);
  }, [cooldown]);

  const handleResend = useCallback(async (email) => {
    setIsResending(true);
    setStatusMessage("");
    setErrorMessage("");

    try {
      const response = await resendVerification(email);

      setStatusMessage(
        response?.data?.message ||
          "Verification link resent successfully! Please check your inbox."
      );
      setCooldown(RESEND_COOLDOWN_SECONDS);
      return { success: true };
    } catch (error) {
      const statusCode = error?.response?.status;
      const backendMessage = error?.response?.data?.message;

      if (statusCode === 429) {
        setErrorMessage(
          backendMessage ||
            "Too many requests. Please wait a short while and try again."
        );
        setCooldown(RESEND_COOLDOWN_SECONDS);
      } else {
        setErrorMessage(
          backendMessage ||
            error?.message ||
            "Failed to resend email. Please try again."
        );
      }

      return { success: false };
    } finally {
      setIsResending(false);
    }
  }, []);

  return {
    handleResend,
    isResending,
    statusMessage,
    errorMessage,
    cooldown,
  };
};