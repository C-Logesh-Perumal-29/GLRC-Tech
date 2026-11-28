"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { FollowGate } from "@/components/follow-gate";

type UnlockContextValue = {
  unlocked: boolean;
  loading: boolean;
  requestAccess: (after?: () => void) => void;
};

const UnlockContext = createContext<UnlockContextValue | null>(null);

export function UnlockProvider({ children }: { children: React.ReactNode }) {
  const [unlocked, setUnlocked] = useState(false);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [after, setAfter] = useState<(() => void) | null>(null);

  useEffect(() => {
    fetch("/api/unlock")
      .then((res) => res.json())
      .then((data) => setUnlocked(Boolean(data.unlocked)))
      .catch(() => setUnlocked(false))
      .finally(() => setLoading(false));
  }, []);

  const requestAccess = useCallback(
    (next?: () => void) => {
      if (unlocked) {
        next?.();
        return;
      }
      setAfter(() => next || null);
      setOpen(true);
    },
    [unlocked],
  );

  const confirm = useCallback(async () => {
    const res = await fetch("/api/unlock", { method: "POST" });
    if (!res.ok) return;
    setUnlocked(true);
    setOpen(false);
    after?.();
    setAfter(null);
  }, [after]);

  const value = useMemo(
    () => ({ unlocked, loading, requestAccess }),
    [unlocked, loading, requestAccess],
  );

  return (
    <UnlockContext.Provider value={value}>
      {children}
      <FollowGate
        open={open}
        onClose={() => setOpen(false)}
        onConfirm={confirm}
      />
    </UnlockContext.Provider>
  );
}

export function useUnlock() {
  const ctx = useContext(UnlockContext);
  if (!ctx) throw new Error("useUnlock must be used within UnlockProvider");
  return ctx;
}
