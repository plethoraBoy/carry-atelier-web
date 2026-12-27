"use client";

import { AnimatePresence, motion } from "motion/react";
import { Check } from "lucide-react";
import { useStore } from "@/components/StoreProvider";

export function Toast() {
  const { toast } = useStore();
  return (
    <div className="pointer-events-none fixed bottom-6 left-1/2 z-[60] -translate-x-1/2" aria-live="polite">
      <AnimatePresence mode="wait">
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 400, damping: 30 }}
            className="flex items-center gap-3 bg-ink px-5 py-3.5 text-ivory shadow-xl"
          >
            <Check size={15} className="text-sky" />
            <div>
              <p className="text-xs font-medium tracking-wide">{toast.title}</p>
              {toast.detail && <p className="mt-0.5 text-[11px] text-ivory/60">{toast.detail}</p>}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
