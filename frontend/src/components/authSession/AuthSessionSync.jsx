"use client";

import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { protectedRoutesUrl } from "../../features/services/auth.service";
import { setUser } from "../../features/redux/slice/authSlice";

export default function AuthSessionSync({ user = null }) {
  const dispatch = useDispatch();
  const userId = user?._id || user?.id || null;

  useEffect(() => {
    if (!userId) return;

    let active = true;

    const syncCookieSession = async () => {
      try {
        const res = await protectedRoutesUrl();
        const nextUser = res?.data?.data ?? null;

        if (!active || !nextUser) return;
        dispatch(setUser(nextUser));
      } catch {
        if (!active) return;
      }
    };

    syncCookieSession();

    return () => {
      active = false;
    };
  }, [userId, dispatch]);

  return null;
}