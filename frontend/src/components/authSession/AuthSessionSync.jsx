"use client";

import { useEffect } from "react";
import { protectedRoutesUrl } from "../../features/services/auth.service";

export default function AuthSessionSync({ user = null }) {

  useEffect(() => {
    let active = true;

    if (!user) {
      return () => {
        active = false;
      };
    }

    const syncCookieSession = async () => {
      try {
        await protectedRoutesUrl();
      } catch {
        if (!active) return;
      }
    };

    syncCookieSession();

    return () => {
      active = false;
    };
  }, [user]);

  return null;
}