import React, { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FaRedo, FaTimes, FaTrophy } from "react-icons/fa";

const FONT_MONO: React.CSSProperties = {
  fontFamily: "'JetBrains Mono', ui-monospace, monospace",
};

const MILESTONES = [
  { meters: 100, label: "Sales Tax v12.0 · 15K+ Downloads" },
  { meters: 200, label: "TrackIt · iOS & Android Launch" },
  { meters: 300, label: "Best Buy Canada · SWE I" },
  { meters: 400, label: "AWS Bedrock Multi-Agent · Gold Finish!" },
];

export const HurdlesEasterEggModal: React.FC<{
  open: boolean;
  onClose: () => void;
  isLight: boolean;
}> = ({ open, onClose, isLight }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [distance, setDistance] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [finished, setFinished] = useState(false);
  const [unlocked, setUnlocked] = useState<number>(0);
  const [runKey, setRunKey] = useState(0);

  const jumpTriggerRef = useRef<() => void>(() => {});

  const restart = useCallback(() => {
    setDistance(0);
    setElapsedSec(0);
    setFinished(false);
    setUnlocked(0);
    setRunKey((k) => k + 1);
  }, []);

  useEffect(() => {
    if (!open) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let isDone = false;
    let runnerY = 0;
    let runnerVy = 0;
    let stumbleTimer = 0;
    let dist = 0;
    let timer = 0;
    let clearedCount = 0;
    let stridePhase = 0;

    const hurdlePositions = [95, 195, 295, 370];
    const hurdlePassed = [false, false, false, false];
    const hurdleHit = [false, false, false, false];

    const doJump = () => {
      if (isDone) return;
      if (runnerY <= 1) {
        runnerVy = 430;
      }
    };
    jumpTriggerRef.current = doJump;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.code === "Space" || e.code === "ArrowUp") {
        e.preventDefault();
        doJump();
      }
    };

    window.addEventListener("keydown", onKeyDown);

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    let prev = performance.now();
    let uiEmit = 0;

    const loop = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - prev) / 1000));
      prev = now;

      const w = canvas.getBoundingClientRect().width;
      const h = canvas.getBoundingClientRect().height;
      const groundY = h - 48;
      const runnerX = Math.min(130, w * 0.22);

      if (!isDone) {
        const speed = stumbleTimer > 0 ? 18 : 34; // meters per second (arcade pace)
        stumbleTimer = Math.max(0, stumbleTimer - dt);
        dist = Math.min(400, dist + speed * dt);
        timer += dt;
        stridePhase += dt * (stumbleTimer > 0 ? 8 : 16);

        // Physics
        runnerY += runnerVy * dt;
        runnerVy -= 1180 * dt;
        if (runnerY < 0) {
          runnerY = 0;
          runnerVy = 0;
        }

        // Check hurdles
        hurdlePositions.forEach((hm, idx) => {
          const delta = hm - dist;
          if (!hurdleHit[idx] && Math.abs(delta) < 3.2 && runnerY < 32) {
            hurdleHit[idx] = true;
            stumbleTimer = 0.45;
          }
          if (!hurdlePassed[idx] && dist >= hm + 4) {
            hurdlePassed[idx] = true;
            clearedCount = Math.max(clearedCount, idx + 1);
            setUnlocked(clearedCount);
          }
        });

        if (dist >= 400) {
          isDone = true;
          setDistance(400);
          setElapsedSec(timer);
          setUnlocked(4);
          setFinished(true);
        } else if (now - uiEmit > 50) {
          uiEmit = now;
          setDistance(Math.floor(dist));
          setElapsedSec(timer);
        }
      }

      // Draw stadium night/day canvas
      ctx.fillStyle = isLight ? "#f0ece3" : "#0b0d12";
      ctx.fillRect(0, 0, w, h);

      // Subtle stadium floodlight glow
      const glow = ctx.createRadialGradient(w * 0.5, 10, 10, w * 0.5, 20, w * 0.65);
      glow.addColorStop(0, isLight ? "rgba(224,90,51,0.12)" : "rgba(224,90,51,0.18)");
      glow.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      // Mondo track surface
      ctx.fillStyle = "#b54224";
      ctx.fillRect(0, groundY, w, h - groundY);
      ctx.fillStyle = "rgba(255,255,255,0.35)";
      ctx.fillRect(0, groundY, w, 2);
      ctx.fillRect(0, groundY + 18, w, 1);

      // Distance markers scrolling past
      const pxPerMeter = 11;
      ctx.font = "10px 'JetBrains Mono', monospace";
      ctx.fillStyle = "rgba(255,255,255,0.6)";
      for (let m = 50; m <= 400; m += 50) {
        const mx = runnerX + (m - dist) * pxPerMeter;
        if (mx > -30 && mx < w + 30) {
          ctx.fillRect(mx, groundY, 1, 14);
          ctx.fillText(`${m}m`, mx + 4, groundY + 34);
        }
      }

      // Finish line tape at 400m
      const finishX = runnerX + (400 - dist) * pxPerMeter;
      if (finishX > -20 && finishX < w + 40) {
        ctx.fillStyle = "#f4f2ed";
        ctx.fillRect(finishX, groundY - 62, 3, 62);
        ctx.fillStyle = "#d9a959";
        ctx.fillRect(finishX - 18, groundY - 62, 38, 12);
        ctx.fillStyle = "#06070a";
        ctx.fillText("400m", finishX - 13, groundY - 53);
      }

      // Hurdles
      hurdlePositions.forEach((hm, idx) => {
        const hx = runnerX + (hm - dist) * pxPerMeter;
        if (hx > -30 && hx < w + 30) {
          const knocked = hurdleHit[idx];
          ctx.save();
          ctx.translate(hx, groundY);
          if (knocked) ctx.rotate(0.75);
          ctx.fillStyle = "#f4f2ed";
          ctx.fillRect(-3, -34, 6, 34);
          ctx.fillStyle = "#e05a33";
          ctx.fillRect(-7, -36, 14, 7);
          ctx.restore();
        }
      });

      // Stylized minimalist sprinter figure
      const ry = groundY - runnerY;
      ctx.save();
      ctx.translate(runnerX, ry);
      const bob = runnerY > 1 ? 0 : Math.abs(Math.sin(stridePhase)) * 3;
      ctx.strokeStyle = isLight ? "#141413" : "#f4f2ed";
      ctx.lineWidth = 3;
      ctx.lineCap = "round";

      // Head
      ctx.fillStyle = "#d9a959";
      ctx.beginPath();
      ctx.arc(5, -42 - bob, 5, 0, Math.PI * 2);
      ctx.fill();

      // Torso leaning forward
      ctx.beginPath();
      ctx.moveTo(4, -36 - bob);
      ctx.lineTo(-2, -20 - bob);
      ctx.stroke();

      // Legs
      const legSwing = runnerY > 1 ? 0.9 : Math.sin(stridePhase);
      ctx.beginPath();
      ctx.moveTo(-2, -20 - bob);
      ctx.lineTo(-2 + legSwing * 13, -4 - bob);
      ctx.moveTo(-2, -20 - bob);
      ctx.lineTo(-2 - legSwing * 13, -4 - bob);
      ctx.stroke();

      // Arms
      ctx.beginPath();
      ctx.moveTo(2, -32 - bob);
      ctx.lineTo(2 - legSwing * 11, -22 - bob);
      ctx.moveTo(2, -32 - bob);
      ctx.lineTo(2 + legSwing * 11, -22 - bob);
      ctx.stroke();
      ctx.restore();

      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", resize);
    };
  }, [open, runKey, isLight, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="400m Hurdles Interactive Easter Egg"
            className={`w-full max-w-2xl rounded-2xl border p-5 sm:p-6 space-y-4 shadow-2xl ${
              isLight
                ? "border-black/15 bg-[#f7f4ee] text-[#151513]"
                : "border-white/15 bg-[#0c0e14] text-[#f4f2ed]"
            }`}
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <div
                  style={FONT_MONO}
                  className="text-[10px] uppercase tracking-[0.2em] text-[#e05a33]"
                >
                  Interactive Track Easter Egg · Lane 04
                </div>
                <h3 className="text-lg sm:text-xl font-semibold mt-0.5">
                  Run the 400m Hurdles
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={restart}
                  aria-label="Restart 400m run"
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition cursor-pointer ${
                    isLight
                      ? "border-black/15 hover:border-black/35"
                      : "border-white/15 hover:border-white/35"
                  }`}
                >
                  <FaRedo className="h-3 w-3" />
                  <span>Reset</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close 400m mini-game"
                  className={`rounded-full border p-2 transition cursor-pointer ${
                    isLight
                      ? "border-black/15 hover:border-black/35"
                      : "border-white/15 hover:border-white/35"
                  }`}
                >
                  <FaTimes className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Live Split Readout */}
            <div
              style={FONT_MONO}
              className="flex items-center justify-between text-xs"
            >
              <span>
                DIST:{" "}
                <strong className="text-[#e05a33] tabular-nums">
                  {String(distance).padStart(3, "0")}m
                </strong>{" "}
                / 400m
              </span>
              <span className="text-neutral-500">
                Press SPACE / ↑ or Tap track to jump
              </span>
              <span className="tabular-nums">
                {elapsedSec.toFixed(2)}s
              </span>
            </div>

            {/* Canvas */}
            <div
              onClick={() => jumpTriggerRef.current()}
              className="relative w-full h-56 rounded-xl overflow-hidden border border-white/10 cursor-pointer select-none"
            >
              <canvas ref={canvasRef} className="w-full h-full block" />
              {finished && (
                <div className="absolute inset-0 bg-black/65 backdrop-blur-sm flex flex-col items-center justify-center text-center p-4 text-white">
                  <FaTrophy className="h-7 w-7 text-[#d9a959] mb-2" />
                  <div className="text-lg font-semibold">
                    400m Complete — {elapsedSec.toFixed(2)}s
                  </div>
                  <p className="text-xs text-neutral-300 mt-1">
                    All 4 career splits unlocked. Ready to build something fast together?
                  </p>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      restart();
                    }}
                    className="mt-3 rounded-full bg-[#e05a33] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#cc4d28] transition cursor-pointer"
                  >
                    Run Again
                  </button>
                </div>
              )}
            </div>

            {/* Unlocked Career Milestones */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {MILESTONES.map((m, idx) => {
                const isUnlocked = unlocked > idx;
                return (
                  <div
                    key={m.meters}
                    className={`rounded-lg border p-2.5 text-[11px] transition ${
                      isUnlocked
                        ? "border-[#e05a33]/60 bg-[#e05a33]/10"
                        : isLight
                        ? "border-black/10 opacity-45"
                        : "border-white/10 opacity-40"
                    }`}
                  >
                    <div
                      style={FONT_MONO}
                      className="text-[10px] text-[#e05a33] font-semibold"
                    >
                      {m.meters}m
                    </div>
                    <div className="mt-0.5 leading-snug font-medium">
                      {isUnlocked ? m.label : "Clear hurdle..."}
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
