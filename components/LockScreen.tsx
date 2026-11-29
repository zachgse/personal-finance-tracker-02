"use client";

import {
  CheckCircledIcon,
  CrossCircledIcon,
  LockClosedIcon,
  LockOpen2Icon,
  ReloadIcon,
} from "@radix-ui/react-icons";
import clsx from "clsx";
import {
  AnimatePresence,
  motion,
  useAnimate,
  useReducedMotion,
} from "motion/react";
import { useEffect, useId } from "react";
import Button from "@/components/Button";
import OtpInput from "@/components/OtpInput";
import { usePassword } from "@/context/PasswordContext";
import { PASSWORD_LENGTH } from "@/utils/passwordSchema";

const LOCK_ICONS = {
  idle: { Icon: LockClosedIcon, className: "bg-neutral-100 text-black" },
  error: { Icon: LockClosedIcon, className: "bg-red-50 text-red-500" },
  success: { Icon: LockOpen2Icon, className: "bg-green-50 text-green-600" },
  locked: { Icon: LockClosedIcon, className: "bg-red-500 text-white" },
} as const;

function LockStatusIcon({ state }: { state: keyof typeof LOCK_ICONS }) {
  const { Icon, className } = LOCK_ICONS[state];
  return (
    <div className="relative mx-auto mb-5 size-16">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={state}
          className={clsx(
            "absolute inset-0 flex items-center justify-center rounded-full",
            className,
          )}
          initial={{ opacity: 0, scale: 0.5, rotate: -20 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          exit={{ opacity: 0, scale: 0.5, rotate: 20 }}
          transition={{ duration: 0.18 }}
        >
          <Icon aria-hidden className="size-7" />
        </motion.span>
      </AnimatePresence>
    </div>
  );
}

export default function LockScreen() {
  const { status, message, failureCount, submit, dismissError } = usePassword();
  const messageId = useId();
  const reducedMotion = useReducedMotion();
  const [shakeScope, animate] = useAnimate<HTMLDivElement>();

  const locked = status === "locked";
  const verifying = status === "verifying";
  // "unlocked" is still rendered here while the screen animates out.
  const success = status === "success" || status === "unlocked";

  useEffect(() => {
    if (failureCount === 0 || reducedMotion || !shakeScope.current) return;
    animate(
      shakeScope.current,
      { x: [0, -10, 10, -8, 8, -4, 4, 0] },
      { duration: 0.4 },
    );
  }, [failureCount, reducedMotion, animate, shakeScope]);

  const iconState = locked
    ? "locked"
    : success
      ? "success"
      : status === "error"
        ? "error"
        : "idle";

  return (
    <main className="flex min-h-full items-center justify-center p-4">
      <div className="w-full max-w-sm text-center">
        <LockStatusIcon state={iconState} />

        <AnimatePresence mode="wait" initial={false}>
          {locked ? (
            <motion.div
              key="locked"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
            >
              <h1 className="text-2xl font-semibold text-red-500">
                Application locked
              </h1>
              <p role="alert" className="mt-2 text-sm text-red-500">
                {message}
              </p>
              <Button
                autoFocus
                className="mt-6"
                onClick={() => window.location.reload()}
              >
                <ReloadIcon aria-hidden className="size-4" />
                Refresh application
              </Button>
            </motion.div>
          ) : (
            <motion.div
              key="entry"
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
            >
              <h1 className="text-2xl font-semibold">Enter password</h1>
              <p className="mt-2 mb-6 text-sm text-neutral-500">
                Enter your {PASSWORD_LENGTH}-digit password to access Finance
                Tracker.
              </p>

              <div ref={shakeScope}>
                <OtpInput
                  key={failureCount}
                  length={PASSWORD_LENGTH}
                  disabled={verifying || success}
                  tone={
                    success
                      ? "success"
                      : status === "error"
                        ? "error"
                        : "default"
                  }
                  describedBy={messageId}
                  onEdit={dismissError}
                  onComplete={submit}
                />
              </div>

              <div id={messageId} aria-live="polite" className="mt-4 min-h-12">
                <AnimatePresence mode="wait">
                  {(verifying || message) && (
                    <motion.p
                      key={verifying ? "verifying" : message}
                      className={clsx(
                        "flex items-center justify-center gap-2 text-sm",
                        verifying
                          ? "text-neutral-500"
                          : success
                            ? "text-green-600"
                            : "text-red-500",
                      )}
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.15 }}
                    >
                      {verifying ? (
                        <span
                          aria-hidden
                          className="size-4 shrink-0 animate-spin rounded-full border-2 border-neutral-300 border-t-black"
                        />
                      ) : success ? (
                        <CheckCircledIcon
                          aria-hidden
                          className="size-4 shrink-0"
                        />
                      ) : (
                        <CrossCircledIcon
                          aria-hidden
                          className="size-4 shrink-0"
                        />
                      )}
                      {verifying ? "Verifying..." : message}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}
