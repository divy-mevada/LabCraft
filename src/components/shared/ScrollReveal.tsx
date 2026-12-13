"use client";

import type { ReactNode } from "react";
import { motion } from "motion/react";

interface ScrollRevealProps {
  children: ReactNode;
  delayMs?: number;
  className?: string;
  yOffset?: number;
}

/**
 * Motion-powered scroll reveal with smooth editorial deceleration.
 */
export function ScrollReveal({
  children,
  delayMs = 0,
  className = "",
  yOffset = 28,
}: ScrollRevealProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: yOffset }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.16 }}
      transition={{
        duration: 0.65,
        delay: delayMs / 1000,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
