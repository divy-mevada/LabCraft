"use client";

import { useState, type MouseEvent } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { NirmaCoverPreview } from "@/components/shared/NirmaCoverPreview";
import { SHOWCASE_UNIVERSAL_COVER } from "@/lib/presets/sampleData";

type ShowcaseLayer = "cover" | "code" | "output";

const LAYER_META: { id: ShowcaseLayer; label: string }[] = [
  { id: "cover", label: "01 Cover" },
  { id: "code", label: "02 Code" },
  { id: "output", label: "03 Output" },
];

const SPRING_TRANSITION = {
  type: "spring" as const,
  stiffness: 260,
  damping: 25,
};

export function HeroShowcase() {
  const [activeLayer, setActiveLayer] = useState<ShowcaseLayer>("cover");
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const { scrollY } = useScroll();
  const scrollParallaxY = useTransform(scrollY, [0, 500], [0, 36]);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Number((-py * 6).toFixed(2)),
      ry: Number((px * 7).toFixed(2)),
    });
  };

  const resetTilt = () => setTilt({ rx: 0, ry: 0 });

  return (
    <motion.div
      style={{ y: scrollParallaxY }}
      onMouseMove={handleMouseMove}
      onMouseLeave={resetTilt}
      className="relative mx-auto w-full max-w-[430px] select-none"
    >
      {/* Interactive Layer Switcher */}
      <div className="mb-4 flex items-center justify-end gap-1.5">
        {LAYER_META.map((item) => {
          const active = activeLayer === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveLayer(item.id)}
              className={`relative rounded-full px-3 py-1 font-mono text-[11px] transition cursor-pointer ${
                active ? "text-white" : "text-white/75 hover:text-white"
              }`}
            >
              {active ? (
                <motion.span
                  layoutId="hero-layer-pill"
                  transition={SPRING_TRANSITION}
                  className="absolute inset-0 rounded-full bg-[#0B0C0B] shadow-sm"
                />
              ) : (
                <span className="absolute inset-0 rounded-full border border-white/20 bg-white/10" />
              )}
              <span className="relative z-10">{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tactile Spring Stack */}
      <motion.div
        animate={{ rotateX: tilt.rx, rotateY: tilt.ry }}
        transition={{ type: "spring", stiffness: 220, damping: 24 }}
        style={{ transformPerspective: 950 }}
        className="relative min-h-[385px]"
      >
        {/* Code Card */}
        <motion.div
          onClick={() => setActiveLayer("code")}
          animate={
            activeLayer === "code"
              ? { x: 24, y: -14, rotate: 0, scale: 1, opacity: 1, zIndex: 30 }
              : activeLayer === "output"
              ? { x: -8, y: 16, rotate: -6, scale: 0.94, opacity: 0.72, zIndex: 10 }
              : { x: -8, y: 8, rotate: -6, scale: 0.95, opacity: 0.9, zIndex: 10 }
          }
          transition={SPRING_TRANSITION}
          className="absolute left-0 top-6 w-[84%] cursor-pointer border border-white/20 bg-[#131812] p-4 font-mono text-[11px] leading-relaxed text-[#D9E3D0] shadow-2xl"
        >
          <div className="mb-2.5 flex items-center justify-between border-b border-white/10 pb-2 text-[10px] text-white/55">
            <span>exp1_binary_search.cpp</span>
            <span className="rounded bg-[#273621] px-1.5 py-0.5 text-[#C7D9B7]">
              C++ · Indented
            </span>
          </div>
          <pre className="overflow-hidden text-[10.5px] leading-5">
            <code>
              <span className="text-[#8FA87F]">{"// Aim: Iterative Binary Search\n"}</span>
              <span className="text-[#E09F7D]">{"int "}</span>
              <span className="text-[#FFFFFF]">{"binarySearch"}</span>
              {"(vector<int>& a, int x) {\n"}
              {"  int l = 0, r = a.size() - 1;\n"}
              {"  while (l <= r) {\n"}
              {"    int m = l + (r - l) / 2;\n"}
              {"    if (a[m] == x) return m;\n"}
              {"    if (a[m] < x) l = m + 1;\n"}
              {"    else r = m - 1;\n"}
              {"  }\n"}
              {"  return -1;\n}"}
            </code>
          </pre>
        </motion.div>

        {/* Output Card */}
        <motion.div
          onClick={() => setActiveLayer("output")}
          animate={
            activeLayer === "output"
              ? { x: 26, y: -28, rotate: 0, scale: 1, opacity: 1, zIndex: 30 }
              : { x: 4, y: 12, rotate: 3, scale: 0.93, opacity: 0.82, zIndex: 12 }
          }
          transition={SPRING_TRANSITION}
          className="absolute bottom-2 left-3 w-[82%] cursor-pointer border border-[#DFDDD4] bg-[#FAF9F5] p-4 text-[#161815] shadow-2xl"
        >
          <div className="flex items-center justify-between border-b border-[#DFDDD4] pb-2 font-mono text-[10px] text-[#5A6156]">
            <span>PRACTICAL 01 · OUTPUT</span>
            <span className="text-[#273621]">Ctrl+V Ready</span>
          </div>
          <div className="mt-3 space-y-2">
            <p className="text-xs font-medium">
              Aim: To implement iterative Binary Search on a sorted array.
            </p>
            <div className="bg-[#161815] p-3 font-mono text-[10.5px] leading-relaxed text-[#C7D9B7]">
              <p className="text-white/50">$ ./binary_search</p>
              <p>Array: 10 22 35 48 64 90</p>
              <p>Element 48 found at index: 3</p>
            </div>
          </div>
        </motion.div>

        {/* Nirma Cover Sheet */}
        <motion.div
          onClick={() => setActiveLayer("cover")}
          animate={
            activeLayer === "cover"
              ? { x: 0, y: 0, rotate: 2, scale: 1, opacity: 1, zIndex: 30 }
              : { x: 16, y: 16, rotate: 6, scale: 0.9, opacity: 0.82, zIndex: 20 }
          }
          whileHover={{ y: -4 }}
          transition={SPRING_TRANSITION}
          className="relative ml-auto w-[76%] cursor-pointer transform-gpu will-change-transform"
        >
          <NirmaCoverPreview cover={SHOWCASE_UNIVERSAL_COVER} compact />
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
