"use client";

import { AnimatePresence, motion, MotionConfig } from "motion/react";
import type { ReactNode } from "react";
import LockScreen from "@/components/LockScreen";
import { usePassword } from "@/context/PasswordContext";

export default function PasswordGate({ children }: { children: ReactNode }) {
  const unlocked = usePassword().status === "unlocked";

  return (
    <>
      {unlocked && (
        // Opacity only: a transform would break the fixed Sidebar and Modal.
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4 }}
        >
          {children}
        </motion.div>
      )}
      <MotionConfig reducedMotion="user">
        <AnimatePresence>
          {!unlocked && (
            <motion.div
              key="lock-screen"
              className="fixed inset-0 z-50 overflow-y-auto bg-white"
              exit={{ opacity: 0, scale: 1.05 }}
              transition={{ duration: 0.4 }}
            >
              <LockScreen />
            </motion.div>
          )}
        </AnimatePresence>
      </MotionConfig>
    </>
  );
}
