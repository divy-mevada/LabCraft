"use client";

import { motion, useScroll, useSpring } from "motion/react";

/**
 * Spring-damped top scroll progress bar powered by Motion.
 */
export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="pointer-events-none fixed left-0 top-0 z-50 h-[2.5px] w-full origin-left bg-[#273621] dark:bg-[#A9C496]"
    />
  );
}
