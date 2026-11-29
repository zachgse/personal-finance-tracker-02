"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { verifyPasswordAction, type VerifyPasswordResult } from "@/app/actions";

export const MAX_ATTEMPTS = 3;
/** How long the success state stays visible before the app is revealed. */
const SUCCESS_HOLD_MS = 1200;

export type PasswordStatus =
  | "idle"
  | "verifying"
  | "error"
  | "success"
  | "locked"
  | "unlocked";

interface PasswordState {
  status: PasswordStatus;
  remainingAttempts: number;
  /** Increases on every unsuccessful submission, including non-counted ones. */
  failureCount: number;
  message: string | null;
}

interface PasswordContextValue extends PasswordState {
  submit: (password: string) => Promise<void>;
  /** Leaves the error status while keeping its message on screen. */
  dismissError: () => void;
}

const INITIAL_STATE: PasswordState = {
  status: "idle",
  remainingAttempts: MAX_ATTEMPTS,
  failureCount: 0,
  message: null,
};

const PasswordContext = createContext<PasswordContextValue | null>(null);

// Everything is held in memory only: a refresh locks the app and resets attempts.
export function PasswordProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PasswordState>(INITIAL_STATE);
  // Refs update synchronously, so a second submit cannot slip in before render.
  // The guard is never released after success or lockout.
  const busyRef = useRef(false);
  const attemptsRef = useRef(MAX_ATTEMPTS);

  const submit = useCallback(async (password: string) => {
    if (busyRef.current) return;
    busyRef.current = true;
    setState((prev) => ({ ...prev, status: "verifying", message: null }));

    // A failure that does not consume an attempt.
    const fail = (message: string) => {
      busyRef.current = false;
      setState((prev) => ({
        ...prev,
        status: "error",
        failureCount: prev.failureCount + 1,
        message,
      }));
    };

    let result: VerifyPasswordResult;
    try {
      result = await verifyPasswordAction(password);
    } catch {
      fail("Unable to verify the password. Please try again.");
      return;
    }

    if (result.ok) {
      setState((prev) => ({
        ...prev,
        status: "success",
        message: "Password accepted. Unlocking...",
      }));
      return;
    }

    if (result.reason !== "incorrect") {
      fail(result.error);
      return;
    }

    attemptsRef.current -= 1;
    const remaining = attemptsRef.current;
    const locked = remaining <= 0;
    busyRef.current = locked;
    setState((prev) => ({
      status: locked ? "locked" : "error",
      remainingAttempts: remaining,
      failureCount: prev.failureCount + 1,
      message: locked
        ? "Too many incorrect attempts. Refresh the application to try again."
        : `Incorrect password. ${remaining} ${remaining === 1 ? "attempt" : "attempts"} remaining.`,
    }));
  }, []);

  const dismissError = useCallback(() => {
    setState((prev) =>
      prev.status === "error" ? { ...prev, status: "idle" } : prev,
    );
  }, []);

  useEffect(() => {
    if (state.status !== "success") return;
    const timer = setTimeout(() => {
      setState((prev) => ({ ...prev, status: "unlocked" }));
    }, SUCCESS_HOLD_MS);
    return () => clearTimeout(timer);
  }, [state.status]);

  const value = useMemo(
    () => ({ ...state, submit, dismissError }),
    [state, submit, dismissError],
  );

  return (
    <PasswordContext.Provider value={value}>
      {children}
    </PasswordContext.Provider>
  );
}

export function usePassword(): PasswordContextValue {
  const context = useContext(PasswordContext);
  if (!context) {
    throw new Error("usePassword must be used within a PasswordProvider");
  }
  return context;
}
