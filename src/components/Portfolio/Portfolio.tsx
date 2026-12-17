import React, { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  FaAppStoreIos,
  FaArrowRight,
  FaCheck,
  FaChevronDown,
  FaCopy,
  FaEnvelope,
  FaExternalLinkAlt,
  FaFileAlt,
  FaGithub,
  FaGooglePlay,
  FaHistory,
  FaLinkedin,
  FaMoon,
  FaPause,
  FaPlay,
  FaRunning,
  FaSun,
  FaTimes,
} from "react-icons/fa";
import {
  CERTIFICATIONS,
  EDUCATION,
  EXPERIENCE,
  PROFILE,
  PROJECTS,
  ProjectItem,
  SKILL_GROUPS,
} from "../../data/portfolioData";
import {
  BedrockArchitectureFlow,
  FramedProjectVideo,
} from "./InteractiveProjectPreviews";
import { HurdlesEasterEggModal } from "./HurdlesEasterEggModal";
import { SkillIcon } from "./SkillIcon";

/* ============================================================================
   TYPOGRAPHY & CONSTANTS
   ============================================================================ */

type CategoryFilter = "all" | "mobile" | "ai" | "fullstack";

const FONT_DISPLAY: React.CSSProperties = {
  fontFamily: "'Space Grotesk', system-ui, sans-serif",
};

const FONT_SERIF: React.CSSProperties = {
  fontFamily: "'Instrument Serif', Georgia, serif",
};

const FONT_MONO: React.CSSProperties = {
  fontFamily: "'JetBrains Mono', ui-monospace, monospace",
};

const SPLIT_MARKERS: Record<string, string> = {
  "bby-swe": "400m · CURRENT",
  freelance: "300m · BUILD & COACH",
  "bby-intern": "200m · 2023",
  "bby-pricing": "100m · FOUNDATION",
};

/* ============================================================================
   DUAL-THEME WEBGL FLUID SHADER (NOCTURNAL DARK <-> STADIUM DAY LIGHT)
   ============================================================================ */

const VERTEX_SHADER_SOURCE = `
  attribute vec2 a_position;
  void main() {
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER_SOURCE = `
  #ifdef GL_FRAGMENT_PRECISION_HIGH
    precision highp float;
  #else
    precision mediump float;
  #endif

  uniform vec2 u_resolution;
  uniform float u_time;
  uniform vec2 u_mouse;
  uniform vec2 u_velocity;
  uniform vec4 u_trail[16];
  uniform vec4 u_ripples[6];
  uniform float u_scroll;
  uniform float u_calm;
  uniform float u_light;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = rot * p * 2.02 + vec2(1.7, 9.2);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / u_resolution.xy;
    float aspect = u_resolution.x / max(u_resolution.y, 1.0);

    vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
    vec2 pScroll = p + vec2(0.0, -u_scroll * 0.34);

    float speedScale = mix(1.0, 0.12, u_calm);
    float t = u_time * 0.11 * speedScale;

    vec2 orb1Pos = vec2(sin(t * 0.9) * 0.38 * aspect * 0.55, cos(t * 0.7) * 0.24);
    vec2 orb2Pos = vec2(cos(t * 0.65 + 2.0) * 0.36 * aspect * 0.55, sin(t * 0.8 + 1.2) * 0.26);

    vec2 mousePos = (u_mouse - 0.5) * vec2(aspect, 1.0);
    vec2 toMouse = p - mousePos;
    float mouseDist = length(toMouse);
    float mousePull = exp(-mouseDist * mouseDist * 4.8);

    vec2 fluidWarp = u_velocity * mousePull * 1.15 * (1.0 - u_calm * 0.75);

    float trailLight = 0.0;
    float trailPhase = 0.0;
    for (int i = 0; i < 16; i++) {
      vec4 tp = u_trail[i];
      if (tp.z > 0.004) {
        vec2 tPos = (tp.xy - 0.5) * vec2(aspect, 1.0);
        vec2 diff = p - tPos;
        float d2 = dot(diff, diff);
        float radiusInv = mix(15.0, 6.8, clamp(tp.w, 0.0, 1.0));
        float plume = exp(-d2 * radiusInv) * tp.z;
        trailLight += plume;
        trailPhase += plume * (float(i) / 16.0);
        fluidWarp += normalize(diff + vec2(0.0001)) * plume * 0.025;
      }
    }

    float rippleGlow = 0.0;
    vec2 rippleRefract = vec2(0.0);
    for (int j = 0; j < 6; j++) {
      vec4 rp = u_ripples[j];
      if (rp.w > 0.005) {
        vec2 rPos = (rp.xy - 0.5) * vec2(aspect, 1.0);
        vec2 diff = p - rPos;
        float dist = length(diff);
        float radius = rp.z * 1.15;
        float band = dist - radius;
        float wave = exp(-abs(band) * 14.0) * (1.0 - rp.z) * rp.w;
        rippleGlow += wave * 0.55;
        rippleRefract += normalize(diff + vec2(0.0001)) * wave * sin(band * 20.0) * 0.09;
      }
    }

    vec2 qPos = pScroll * 1.28 - fluidWarp + rippleRefract;
    vec2 q = vec2(
      fbm(qPos + vec2(t * 0.65, -t * 0.38)),
      fbm(qPos + vec2(5.2, 1.3) + vec2(-t * 0.45, t * 0.52))
    );
    vec2 r = vec2(
      fbm(qPos + 2.35 * q + vec2(1.7, 9.2) + t * 0.28 - fluidWarp * 1.3),
      fbm(qPos + 2.35 * q + vec2(8.3, 2.8) - t * 0.24 + rippleRefract * 1.4)
    );
    float f = fbm(qPos + 2.1 * r);

    float ribbon1 = smoothstep(0.36, 0.88, f);
    float ribbon2 = smoothstep(0.28, 0.84, length(q));
    float ribbon3 = smoothstep(0.34, 0.92, r.x * r.y * 1.5);

    float orb1 = exp(-dot(p - orb1Pos, p - orb1Pos) * 2.1);
    float orb2 = exp(-dot(p - orb2Pos, p - orb2Pos) * 2.4);

    // Nocturnal Dark computation
    vec3 darkBg = vec3(0.024, 0.027, 0.035);
    vec3 cTerracotta = vec3(0.76, 0.34, 0.22);
    vec3 cSlateCyan  = vec3(0.24, 0.52, 0.64);
    vec3 cDuskIndigo = vec3(0.30, 0.25, 0.48);
    vec3 cChampagne  = vec3(0.78, 0.63, 0.38);

    vec3 fluidCol = mix(cDuskIndigo, cTerracotta, clamp(ribbon1 * 0.95, 0.0, 1.0));
    fluidCol = mix(fluidCol, cSlateCyan, clamp(ribbon2 * 0.72, 0.0, 1.0));
    fluidCol = mix(fluidCol, cChampagne, clamp(ribbon3 * 0.45, 0.0, 1.0));

    vec3 darkCol = darkBg;
    float ambientMask = (0.09 + 0.19 * orb1 + 0.17 * orb2) * (0.42 + 0.72 * ribbon1);
    darkCol += fluidCol * ambientMask * mix(1.0, 0.65, u_calm);

    float ridge = pow(clamp(1.0 - abs(f - 0.55) * 5.0, 0.0, 1.0), 3.0);
    darkCol += mix(cSlateCyan, cChampagne, r.x) * ridge * 0.11 * mix(1.0, 0.5, u_calm);

    float trailNorm = clamp(trailLight, 0.0, 1.5);
    float specShift = clamp(trailPhase / max(trailLight, 0.001), 0.0, 1.0);
    vec3 trailColor = mix(
      mix(cSlateCyan, cTerracotta, sin(u_time * 0.6 + specShift * 3.8) * 0.5 + 0.5),
      cChampagne,
      smoothstep(0.45, 1.25, trailNorm) * 0.55
    );
    darkCol += trailColor * trailNorm * 0.30 * (0.65 + 0.55 * f);

    float cursorHalo = exp(-mouseDist * mouseDist * 13.0) * (1.0 - u_calm * 0.7);
    darkCol += mix(cTerracotta, cSlateCyan, 0.5) * cursorHalo * 0.13;
    darkCol += mix(cTerracotta, cChampagne, 0.5) * rippleGlow * 0.34;

    float vig = 1.0 - smoothstep(0.48, 1.52, length(p * vec2(0.88, 1.04)));
    darkCol *= (0.48 + 0.52 * vig);
    darkCol = darkCol / (vec3(1.0) + darkCol * 0.35);

    // Stadium Day Light computation (warm chalk paper + soft terracotta/mist washes)
    vec3 chalkBg = vec3(0.958, 0.946, 0.922);
    vec3 dayWash = mix(vec3(0.89, 0.84, 0.78), vec3(0.88, 0.56, 0.45), clamp(ribbon1 * 0.75, 0.0, 1.0));
    dayWash = mix(dayWash, vec3(0.68, 0.80, 0.85), clamp(ribbon2 * 0.62, 0.0, 1.0));
    float dayStrength = clamp(ambientMask * 0.58 + trailNorm * 0.24 + cursorHalo * 0.12 + rippleGlow * 0.18, 0.0, 0.42);
    vec3 lightCol = mix(chalkBg, dayWash, dayStrength);

    vec3 col = mix(darkCol, lightCol, u_light);
    float grain = (hash21(gl_FragCoord.xy + fract(u_time)) - 0.5) * 0.011;
    col = clamp(col + grain, 0.0, 1.0);

    gl_FragColor = vec4(col, 1.0);
  }
`;

interface TrailPoint {
  x: number;
  y: number;
  life: number;
  speed: number;
}

interface RippleWave {
  x: number;
  y: number;
  age: number;
  strength: number;
}

const TRAIL_COUNT = 16;
const RIPPLE_COUNT = 6;

const FluidShaderCanvas: React.FC<{ paused: boolean; isLight: boolean }> = ({
  paused,
  isLight,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pausedRef = useRef<boolean>(paused);
  const isLightRef = useRef<boolean>(isLight);
  pausedRef.current = paused;
  isLightRef.current = isLight;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let rafId = 0;
    let isDisposed = false;

    const targetMouse = { x: 0.62, y: 0.56 };
    const smoothMouse = { x: 0.62, y: 0.56 };
    const velocity = { x: 0, y: 0 };
    let scrollNorm = 0;
    let lastTrailTime = 0;
    let calmVal = pausedRef.current ? 1 : 0;
    let lightVal = isLightRef.current ? 1 : 0;

    const trail: TrailPoint[] = Array.from({ length: TRAIL_COUNT }, () => ({
      x: 0.5,
      y: 0.5,
      life: 0,
      speed: 0,
    }));
    let trailHead = 0;

    const ripples: RippleWave[] = Array.from({ length: RIPPLE_COUNT }, () => ({
      x: 0.5,
      y: 0.5,
      age: 1,
      strength: 0,
    }));
    let rippleHead = 0;

    const trailUniformData = new Float32Array(TRAIL_COUNT * 4);
    const rippleUniformData = new Float32Array(RIPPLE_COUNT * 4);

    const glOpts: WebGLContextAttributes = {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "high-performance",
      preserveDrawingBuffer: false,
    };
    const gl = (canvas.getContext("webgl", glOpts) ||
      canvas.getContext("experimental-webgl", glOpts)) as WebGLRenderingContext | null;

    let program: WebGLProgram | null = null;
    let vertShader: WebGLShader | null = null;
    let fragShader: WebGLShader | null = null;
    let quadBuffer: WebGLBuffer | null = null;
    let useWebGL = false;

    let uniforms: {
      resolution: WebGLUniformLocation | null;
      time: WebGLUniformLocation | null;
      mouse: WebGLUniformLocation | null;
      velocity: WebGLUniformLocation | null;
      trail: WebGLUniformLocation | null;
      ripples: WebGLUniformLocation | null;
      scroll: WebGLUniformLocation | null;
      calm: WebGLUniformLocation | null;
      light: WebGLUniformLocation | null;
    } | null = null;

    const compileShader = (
      ctx: WebGLRenderingContext,
      type: number,
      source: string
    ): WebGLShader | null => {
      const shader = ctx.createShader(type);
      if (!shader) return null;
      ctx.shaderSource(shader, source);
      ctx.compileShader(shader);
      if (!ctx.getShaderParameter(shader, ctx.COMPILE_STATUS)) {
        ctx.deleteShader(shader);
        return null;
      }
      return shader;
    };

    if (gl) {
      vertShader = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER_SOURCE);
      fragShader = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SOURCE);
      if (vertShader && fragShader) {
        program = gl.createProgram();
        if (program) {
          gl.attachShader(program, vertShader);
          gl.attachShader(program, fragShader);
          gl.linkProgram(program);
          if (gl.getProgramParameter(program, gl.LINK_STATUS)) {
            useWebGL = true;
            gl.useProgram(program);

            quadBuffer = gl.createBuffer();
            gl.bindBuffer(gl.ARRAY_BUFFER, quadBuffer);
            gl.bufferData(
              gl.ARRAY_BUFFER,
              new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
              gl.STATIC_DRAW
            );
            const posLoc = gl.getAttribLocation(program, "a_position");
            gl.enableVertexAttribArray(posLoc);
            gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

            uniforms = {
              resolution: gl.getUniformLocation(program, "u_resolution"),
              time: gl.getUniformLocation(program, "u_time"),
              mouse: gl.getUniformLocation(program, "u_mouse"),
              velocity: gl.getUniformLocation(program, "u_velocity"),
              trail:
                gl.getUniformLocation(program, "u_trail[0]") ||
                gl.getUniformLocation(program, "u_trail"),
              ripples:
                gl.getUniformLocation(program, "u_ripples[0]") ||
                gl.getUniformLocation(program, "u_ripples"),
              scroll: gl.getUniformLocation(program, "u_scroll"),
              calm: gl.getUniformLocation(program, "u_calm"),
              light: gl.getUniformLocation(program, "u_light"),
            };
          } else {
            gl.deleteProgram(program);
            program = null;
          }
        }
      }
    }

    const ctx2d = !useWebGL ? canvas.getContext("2d") : null;

    const handleResize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const width = Math.max(1, Math.floor(window.innerWidth * dpr));
      const height = Math.max(1, Math.floor(window.innerHeight * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      if (gl && useWebGL) {
        gl.viewport(0, 0, canvas.width, canvas.height);
      }
    };

    const pushPointer = (clientX: number, clientY: number) => {
      const w = Math.max(window.innerWidth, 1);
      const h = Math.max(window.innerHeight, 1);
      const nx = Math.min(1, Math.max(0, clientX / w));
      const ny = Math.min(1, Math.max(0, 1 - clientY / h));
      const dist = Math.hypot(nx - targetMouse.x, ny - targetMouse.y);

      targetMouse.x = nx;
      targetMouse.y = ny;

      const now = performance.now();
      if (dist > 0.004 && now - lastTrailTime > 20) {
        lastTrailTime = now;
        trail[trailHead] = {
          x: nx,
          y: ny,
          life: 1.0,
          speed: Math.min(1.0, dist * 14.0),
        };
        trailHead = (trailHead + 1) % TRAIL_COUNT;
      }
    };

    const onMouseMove = (e: MouseEvent) => pushPointer(e.clientX, e.clientY);
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        pushPointer(e.touches[0].clientX, e.touches[0].clientY);
      }
    };
    const onPointerDown = (e: MouseEvent) => {
      const w = Math.max(window.innerWidth, 1);
      const h = Math.max(window.innerHeight, 1);
      ripples[rippleHead] = {
        x: Math.min(1, Math.max(0, e.clientX / w)),
        y: Math.min(1, Math.max(0, 1 - e.clientY / h)),
        age: 0.0,
        strength: 1.0,
      };
      rippleHead = (rippleHead + 1) % RIPPLE_COUNT;
    };
    const onScroll = () => {
      const maxScroll = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1
      );
      scrollNorm = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    };

    handleResize();
    onScroll();

    window.addEventListener("resize", handleResize);
    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("mousedown", onPointerDown, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });

    let elapsed = 0;
    let prevTime = performance.now();

    const tick = (now: number) => {
      if (isDisposed) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - prevTime) / 1000));
      prevTime = now;

      calmVal += ((pausedRef.current ? 1 : 0) - calmVal) * Math.min(1, dt * 4);
      lightVal += ((isLightRef.current ? 1 : 0) - lightVal) * Math.min(1, dt * 5);

      if (!pausedRef.current) {
        elapsed += dt;
      }

      const prevX = smoothMouse.x;
      const prevY = smoothMouse.y;
      smoothMouse.x += (targetMouse.x - smoothMouse.x) * Math.min(1, dt * 7);
      smoothMouse.y += (targetMouse.y - smoothMouse.y) * Math.min(1, dt * 7);

      velocity.x = velocity.x * 0.88 + (smoothMouse.x - prevX) * 2.2;
      velocity.y = velocity.y * 0.88 + (smoothMouse.y - prevY) * 2.2;

      for (let i = 0; i < TRAIL_COUNT; i++) {
        trail[i].life = Math.max(0, trail[i].life - dt * 0.62);
        const o = i * 4;
        trailUniformData[o] = trail[i].x;
        trailUniformData[o + 1] = trail[i].y;
        trailUniformData[o + 2] = trail[i].life;
        trailUniformData[o + 3] = trail[i].speed;
      }

      for (let j = 0; j < RIPPLE_COUNT; j++) {
        if (ripples[j].strength > 0) {
          ripples[j].age += dt * 0.72;
          if (ripples[j].age >= 1.0) {
            ripples[j].strength = 0;
            ripples[j].age = 1.0;
          }
        }
        const o = j * 4;
        rippleUniformData[o] = ripples[j].x;
        rippleUniformData[o + 1] = ripples[j].y;
        rippleUniformData[o + 2] = ripples[j].age;
        rippleUniformData[o + 3] = ripples[j].strength;
      }

      if (useWebGL && gl && uniforms) {
        gl.uniform2f(uniforms.resolution, canvas.width, canvas.height);
        gl.uniform1f(uniforms.time, elapsed);
        gl.uniform2f(uniforms.mouse, smoothMouse.x, smoothMouse.y);
        gl.uniform2f(uniforms.velocity, velocity.x, velocity.y);
        if (uniforms.trail) gl.uniform4fv(uniforms.trail, trailUniformData);
        if (uniforms.ripples) gl.uniform4fv(uniforms.ripples, rippleUniformData);
        gl.uniform1f(uniforms.scroll, scrollNorm);
        gl.uniform1f(uniforms.calm, calmVal);
        gl.uniform1f(uniforms.light, lightVal);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      } else if (ctx2d) {
        const w = canvas.width;
        const h = canvas.height;
        ctx2d.fillStyle = isLightRef.current ? "#f5f2ec" : "#06070a";
        ctx2d.fillRect(0, 0, w, h);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      isDisposed = true;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("scroll", onScroll);
      if (gl) {
        if (quadBuffer) gl.deleteBuffer(quadBuffer);
        if (program) gl.deleteProgram(program);
        if (vertShader) gl.deleteShader(vertShader);
        if (fragShader) gl.deleteShader(fragShader);
      }
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full pointer-events-none z-0"
    />
  );
};

/* ============================================================================
   400M TRACK SCROLL RAIL (RIGHT EDGE) + TUCKED-AWAY RUN 400M TRIGGER
   ============================================================================ */

const TRACK_STATIONS = [
  { id: "hero", meters: 0, label: "Start" },
  { id: "work", meters: 100, label: "Work" },
  { id: "splits", meters: 200, label: "Splits" },
  { id: "credentials", meters: 300, label: "Creds" },
  { id: "contact", meters: 400, label: "Finish" },
];

const TrackScrollRail: React.FC<{
  progress: number;
  isLight: boolean;
  onOpenEasterEgg: () => void;
}> = ({ progress, isLight, onOpenEasterEgg }) => {
  const meters = Math.round(progress * 400);

  return (
    <aside
      aria-label="400m track scroll progress"
      className="hidden xl:flex fixed right-6 top-1/2 -translate-y-1/2 z-30 flex-col items-center gap-3 select-none"
    >
      <span
        style={FONT_MONO}
        className="text-[10px] tracking-[0.18em] text-[#e05a33] tabular-nums font-medium"
      >
        {String(meters).padStart(3, "0")}m
      </span>

      <div className="relative h-56 w-5 flex justify-center">
        <div
          className={`h-full w-[1px] relative ${
            isLight ? "bg-black/15" : "bg-white/15"
          }`}
        >
          <div
            className="w-full bg-gradient-to-b from-[#e05a33] to-[#d9a959] transition-all duration-100"
            style={{ height: `${Math.min(100, Math.max(0, progress * 100))}%` }}
          />
        </div>

        {TRACK_STATIONS.map((s) => {
          const topPct = (s.meters / 400) * 100;
          const reached = meters >= s.meters - 12;
          return (
            <a
              key={s.id}
              href={`#${s.id}`}
              aria-label={`Jump to ${s.label} (${s.meters}m)`}
              style={{ top: `${topPct}%` }}
              className="group absolute left-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center"
            >
              <span
                className={`block h-1.5 w-1.5 rounded-full transition-colors ${
                  reached
                    ? "bg-[#e05a33]"
                    : isLight
                    ? "bg-black/25 group-hover:bg-black/60"
                    : "bg-white/25 group-hover:bg-white/60"
                }`}
              />
              <span
                style={FONT_MONO}
                className={`pointer-events-none absolute right-4 text-[10px] uppercase tracking-wider opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap ${
                  isLight ? "text-neutral-600" : "text-neutral-400"
                }`}
              >
                {s.meters}m · {s.label}
              </span>
            </a>
          );
        })}

        <div
          className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 h-2.5 w-2.5 rounded-full bg-[#e05a33] ring-4 ring-[#e05a33]/20 transition-all duration-100"
          style={{ top: `${Math.min(100, Math.max(0, progress * 100))}%` }}
        />
      </div>

      {/* Subtle tucked-away 400m Easter egg trigger */}
      <button
        type="button"
        onClick={onOpenEasterEgg}
        title="Run the 400m Hurdles mini-game"
        aria-label="Open interactive 400m hurdles mini-game"
        className={`mt-1 inline-flex items-center gap-1 rounded-full border px-2 py-1 text-[10px] transition cursor-pointer ${
          isLight
            ? "border-black/15 bg-white/70 text-neutral-700 hover:border-[#e05a33] hover:text-[#e05a33]"
            : "border-white/15 bg-[#0b0d12]/70 text-neutral-400 hover:border-[#e05a33] hover:text-[#e05a33]"
        }`}
      >
        <FaRunning className="h-2.5 w-2.5" />
        <span style={FONT_MONO}>400m</span>
      </button>
    </aside>
  );
};

/* ============================================================================
   MAIN PRODUCTION PORTFOLIO COMPONENT
   ============================================================================ */

interface PortfolioProps {
  onViewLegacy: () => void;
}

const Portfolio: React.FC<PortfolioProps> = ({ onViewLegacy }) => {
  const [isLight, setIsLight] = useState<boolean>(false);
  const [paused, setPaused] = useState<boolean>(() => {
    if (typeof window !== "undefined" && window.matchMedia) {
      return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    }
    return false;
  });
  const [photoMode, setPhotoMode] = useState<"track" | "portrait">("track");
  const [category, setCategory] = useState<CategoryFilter>("all");
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);
  const [openExpId, setOpenExpId] = useState<string>(EXPERIENCE[0]?.id || "");
  const [copiedEmail, setCopiedEmail] = useState<boolean>(false);
  const [scrollProgress, setScrollProgress] = useState<number>(0);
  const [hurdlesOpen, setHurdlesOpen] = useState<boolean>(false);

  useEffect(() => {
    const onScroll = () => {
      const maxScroll = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1
      );
      setScrollProgress(Math.min(1, Math.max(0, window.scrollY / maxScroll)));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!activeProject) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveProject(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeProject]);

  const filteredProjects = useMemo(() => {
    if (category === "all") return PROJECTS;
    return PROJECTS.filter((p) => p.category === category);
  }, [category]);

  const flagshipProjects = useMemo(() => {
    if (category !== "all") return filteredProjects;
    return PROJECTS.filter((p) => p.featured);
  }, [category, filteredProjects]);

  const secondaryProjects = useMemo(() => {
    if (category !== "all") return [];
    return PROJECTS.filter((p) => !p.featured);
  }, [category]);

  const handleCopyEmail = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(PROFILE.email).catch(() => {});
    }
    setCopiedEmail(true);
    window.setTimeout(() => setCopiedEmail(false), 2000);
  };

  // Cohesive theme helpers (Nocturnal Dark vs Stadium Day Light)
  const textPrimary = isLight ? "text-[#151513]" : "text-[#f4f2ed]";
  const textSecondary = isLight ? "text-neutral-700" : "text-neutral-300";
  const textMuted = isLight ? "text-neutral-500" : "text-neutral-400";
  const textItalicAccent = isLight ? "text-[#7a4b37]" : "text-[#e3d5c3]";
  const borderSubtle = isLight ? "border-black/[0.09]" : "border-white/[0.08]";
  const cardBg = isLight
    ? "bg-[#fbf9f5]/80 border-black/[0.09] hover:border-black/20"
    : "bg-[#0b0d12]/72 border-white/[0.08] hover:border-white/[0.16]";
  const primaryBtn = isLight
    ? "bg-[#151513] text-[#f5f2ec] hover:bg-black"
    : "bg-[#f4f2ed] text-[#06070a] hover:bg-white";
  const ghostBtn = isLight
    ? "border-black/15 bg-white/60 text-[#151513] hover:border-black/35 hover:bg-white"
    : "border-white/[0.14] bg-white/[0.03] text-neutral-200 hover:border-white/30 hover:text-white";

  const renderFlagshipVisual = (project: ProjectItem) => {
    if (project.architectureNodes) {
      return <BedrockArchitectureFlow project={project} isLight={isLight} />;
    }
    if (project.video) {
      return (
        <FramedProjectVideo
          project={project}
          isLight={isLight}
          onOpenModal={() => setActiveProject(project)}
        />
      );
    }
    return null;
  };

  return (
    <div
      style={FONT_DISPLAY}
      className={`relative min-h-screen w-full selection:bg-[#e05a33]/30 overflow-x-hidden transition-colors duration-300 ${
        isLight ? "bg-[#f5f2ec] text-[#151513]" : "bg-[#06070a] text-[#f4f2ed]"
      }`}
    >
      {/* Dual-Theme Smoked Spectral WebGL Fluid Canvas */}
      <FluidShaderCanvas paused={paused} isLight={isLight} />

      {/* Subtle Vertical Track-Lane Guides */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 z-[1] max-w-6xl mx-auto border-x ${
          isLight ? "border-black/[0.045]" : "border-white/[0.035]"
        }`}
      >
        <div
          className={`hidden lg:block absolute inset-y-0 left-1/3 w-px ${
            isLight ? "bg-black/[0.03]" : "bg-white/[0.02]"
          }`}
        />
        <div
          className={`hidden lg:block absolute inset-y-0 left-2/3 w-px ${
            isLight ? "bg-black/[0.03]" : "bg-white/[0.02]"
          }`}
        />
      </div>

      {/* Live 400m Track Scroll Rail */}
      <TrackScrollRail
        progress={scrollProgress}
        isLight={isLight}
        onOpenEasterEgg={() => setHurdlesOpen(true)}
      />

      {/* Minimal Top Navigation */}
      <header
        className={`sticky top-0 z-40 border-b backdrop-blur-xl transition-colors ${
          isLight
            ? "border-black/[0.08] bg-[#f5f2ec]/75"
            : "border-white/[0.06] bg-[#06070a]/70"
        }`}
      >
        <div className="max-w-6xl mx-auto px-6 sm:px-8 h-16 flex items-center justify-between gap-4">
          <a
            href="#hero"
            className={`flex items-center gap-2.5 text-sm font-semibold tracking-tight ${textPrimary}`}
          >
            <span className="h-2 w-2 rounded-full bg-[#e05a33]" />
            <span>Benjamin Ayesu-Attah</span>
          </a>

          <nav
            aria-label="Primary navigation"
            className={`hidden md:flex items-center gap-7 text-xs font-medium tracking-wide ${textMuted}`}
          >
            <a href="#work" className="hover:text-[#e05a33] transition-colors">
              Work
            </a>
            <a href="#splits" className="hover:text-[#e05a33] transition-colors">
              Career Splits
            </a>
            <a
              href="#credentials"
              className="hover:text-[#e05a33] transition-colors"
            >
              Credentials
            </a>
            <a href="#contact" className="hover:text-[#e05a33] transition-colors">
              Finish Line
            </a>
          </nav>

          <div className="flex items-center gap-2">
            {/* Motion Pause/Play */}
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? "Resume background fluid" : "Pause background fluid"}
              title={paused ? "Resume ambient fluid" : "Pause ambient fluid"}
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[11px] transition cursor-pointer ${ghostBtn}`}
            >
              {paused ? (
                <FaPlay className="h-2.5 w-2.5 text-[#e05a33]" />
              ) : (
                <FaPause className="h-2.5 w-2.5 opacity-70" />
              )}
              <span style={FONT_MONO} className="hidden sm:inline uppercase tracking-wider">
                {paused ? "Paused" : "Fluid"}
              </span>
            </button>

            {/* Light / Dark Toggle */}
            <button
              type="button"
              onClick={() => setIsLight((l) => !l)}
              aria-label={isLight ? "Switch to Nocturnal Dark mode" : "Switch to Stadium Day Light mode"}
              title={isLight ? "Nocturnal Dark" : "Stadium Day Light"}
              className={`inline-flex items-center justify-center rounded-full border h-8 w-8 transition cursor-pointer ${ghostBtn}`}
            >
              {isLight ? (
                <FaMoon className="h-3.5 w-3.5" />
              ) : (
                <FaSun className="h-3.5 w-3.5 text-[#d9a959]" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 max-w-6xl mx-auto px-6 sm:px-8">
        {/* ================================================================
            000m · HERO
            ================================================================ */}
        <section
          id="hero"
          className="pt-14 pb-20 sm:pt-24 sm:pb-28 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center"
        >
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="lg:col-span-7 space-y-7"
          >
            <div
              className={`inline-flex items-center gap-2.5 rounded-full border px-3.5 py-1.5 ${
                isLight
                  ? "border-black/10 bg-white/70"
                  : "border-white/[0.1] bg-white/[0.03]"
              }`}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#e05a33]" />
              <span
                style={FONT_MONO}
                className={`text-[11px] uppercase tracking-[0.16em] ${textSecondary}`}
              >
                Lane 04 · {PROFILE.role} @ {PROFILE.company}
              </span>
            </div>

            <h1
              className={`text-4xl sm:text-6xl lg:text-[4.25rem] font-semibold tracking-[-0.03em] leading-[1.03] ${textPrimary}`}
            >
              Trading Gold Medals
              <span
                style={FONT_SERIF}
                className={`block italic font-normal text-5xl sm:text-7xl lg:text-[4.8rem] leading-[1.02] mt-1 ${textItalicAccent}`}
              >
                for Killer Code.
              </span>
            </h1>

            <p className={`text-base sm:text-lg leading-relaxed max-w-xl ${textSecondary}`}>
              2× Canadian National Champion in the 400m &amp; 400m Hurdles—now
              engineering enterprise mobile &amp; web systems at Best Buy Canada,
              indie apps with 15,000+ installs, and AWS Bedrock multi-agent AI.
            </p>

            {/* Clean Hero CTAs */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#work"
                className={`inline-flex items-center gap-2.5 rounded-full px-6 py-3 text-sm font-semibold transition ${primaryBtn}`}
              >
                <span>View Selected Work</span>
                <FaArrowRight className="h-3.5 w-3.5" />
              </a>
              <a
                href={PROFILE.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center gap-2 rounded-full border px-5 py-3 text-sm font-medium transition ${ghostBtn}`}
              >
                <FaFileAlt className="h-3.5 w-3.5" />
                <span>Resume</span>
              </a>
              <a
                href={PROFILE.github}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Visit Benjamin's GitHub profile"
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-3 text-sm font-medium transition ${ghostBtn}`}
              >
                <FaGithub className="h-4 w-4" />
                <span>GitHub</span>
              </a>
              <a
                href={PROFILE.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Visit Benjamin's LinkedIn profile"
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-3 text-sm font-medium transition ${ghostBtn}`}
              >
                <FaLinkedin className="h-4 w-4" />
                <span>LinkedIn</span>
              </a>
            </div>
          </motion.div>

          {/* Right Column: Editorial Track & Portrait Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.08, ease: "easeOut" }}
            className="lg:col-span-5"
          >
            <div
              className={`relative rounded-2xl overflow-hidden border backdrop-blur-md ${
                isLight
                  ? "border-black/10 bg-[#fbf9f5]"
                  : "border-white/[0.1] bg-[#0b0d12]/80"
              }`}
            >
              {/* Subtle curved track-lane corner SVG accent */}
              <svg
                aria-hidden="true"
                viewBox="0 0 220 90"
                className="pointer-events-none absolute top-0 right-0 w-44 opacity-30 z-10"
              >
                <path
                  d="M20 0 Q120 70 220 55"
                  fill="none"
                  stroke="#e05a33"
                  strokeWidth="1.2"
                />
                <path
                  d="M50 0 Q135 55 220 42"
                  fill="none"
                  stroke="#f4f2ed"
                  strokeWidth="0.75"
                />
              </svg>

              <div className="relative aspect-[4/4.3] w-full overflow-hidden bg-[#0a0c10]">
                <img
                  src={
                    photoMode === "track"
                      ? PROFILE.runningPhoto
                      : PROFILE.headshot
                  }
                  alt={
                    photoMode === "track"
                      ? "Benjamin Ayesu-Attah sprinting on the track"
                      : "Benjamin Ayesu-Attah studio portrait"
                  }
                  className="h-full w-full object-cover object-top transition-all duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#06070a]/90 via-[#06070a]/15 to-transparent" />

                <div className="absolute inset-x-0 bottom-0 p-5 flex items-end justify-between gap-3">
                  <div>
                    <div
                      style={FONT_MONO}
                      className="text-[10px] uppercase tracking-[0.2em] text-[#d9a959]"
                    >
                      400m · 400m Hurdles
                    </div>
                    <div className="text-sm font-medium text-[#f4f2ed] mt-0.5">
                      2× Canadian National Champion
                    </div>
                  </div>

                  <div
                    role="group"
                    aria-label="Toggle photo view"
                    className="inline-flex rounded-full border border-white/15 bg-[#06070a]/75 backdrop-blur-md p-0.5 text-[11px]"
                  >
                    <button
                      type="button"
                      onClick={() => setPhotoMode("track")}
                      className={`px-2.5 py-1 rounded-full transition cursor-pointer ${
                        photoMode === "track"
                          ? "bg-[#e05a33] text-white font-medium"
                          : "text-neutral-300 hover:text-white"
                      }`}
                    >
                      Track
                    </button>
                    <button
                      type="button"
                      onClick={() => setPhotoMode("portrait")}
                      className={`px-2.5 py-1 rounded-full transition cursor-pointer ${
                        photoMode === "portrait"
                          ? "bg-[#e05a33] text-white font-medium"
                          : "text-neutral-300 hover:text-white"
                      }`}
                    >
                      Studio
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </section>

        {/* Quiet 4-Metric Hairline Strip */}
        <section
          aria-label="Key career metrics"
          className={`border-y ${borderSubtle} py-8 grid grid-cols-2 lg:grid-cols-4 gap-8`}
        >
          {PROFILE.stats.map((stat, idx) => (
            <div key={stat.label} className="space-y-1">
              <div
                style={FONT_MONO}
                className={`text-[10px] uppercase tracking-[0.18em] ${textMuted}`}
              >
                0{idx + 1} · {stat.label}
              </div>
              <div
                className={`text-2xl sm:text-3xl font-semibold tracking-tight ${textPrimary}`}
              >
                {stat.value}
              </div>
              <div className={`text-xs ${textMuted}`}>{stat.detail}</div>
            </div>
          ))}
        </section>

        {/* ================================================================
            100m · SELECTED WORK
            ================================================================ */}
        <section id="work" className="py-24 sm:py-32 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <div
                style={FONT_MONO}
                className="text-[11px] uppercase tracking-[0.22em] text-[#e05a33] mb-3"
              >
                100m Mark · Selected Systems
              </div>
              <h2
                className={`text-3xl sm:text-5xl font-semibold tracking-tight ${textPrimary}`}
              >
                Shipped{" "}
                <span
                  style={FONT_SERIF}
                  className={`italic font-normal ${textItalicAccent}`}
                >
                  Work
                </span>
              </h2>
            </div>

            <div
              role="tablist"
              aria-label="Filter projects by domain"
              className={`inline-flex flex-wrap gap-1.5 rounded-full border p-1 self-start md:self-auto ${
                isLight
                  ? "border-black/10 bg-white/60"
                  : "border-white/[0.09] bg-white/[0.02]"
              }`}
            >
              {(
                [
                  { id: "all", label: "All" },
                  { id: "mobile", label: "Mobile & KMP" },
                  { id: "ai", label: "AI & Cloud" },
                  { id: "fullstack", label: "Web" },
                ] as { id: CategoryFilter; label: string }[]
              ).map((tab) => {
                const isSelected = category === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setCategory(tab.id)}
                    className={`rounded-full px-4 py-1.5 text-xs font-medium transition cursor-pointer ${
                      isSelected
                        ? primaryBtn
                        : `${textMuted} hover:text-[#e05a33]`
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Flagship Interactive Cards */}
          <div className="space-y-8">
            {flagshipProjects.map((project, idx) => {
              const isAI = Boolean(project.architectureNodes);
              return (
                <article
                  key={project.id}
                  className={`group rounded-2xl border backdrop-blur-md p-6 sm:p-8 transition-colors ${cardBg}`}
                >
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                    {/* Interactive Visual / Pipeline */}
                    <div className={isAI ? "lg:col-span-12" : "lg:col-span-6"}>
                      {isAI ? (
                        <div className="space-y-6">
                          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
                            <div className="space-y-2.5 max-w-2xl">
                              <div className="flex items-center gap-3">
                                <span
                                  style={FONT_MONO}
                                  className="text-[11px] uppercase tracking-[0.18em] text-[#e05a33]"
                                >
                                  0{idx + 1} · {project.year}
                                </span>
                                <span
                                  className={`h-1 w-1 rounded-full ${
                                    isLight ? "bg-black/25" : "bg-white/25"
                                  }`}
                                />
                                <span
                                  style={FONT_MONO}
                                  className="text-[11px] text-[#d9a959] font-medium"
                                >
                                  {project.metrics}
                                </span>
                              </div>
                              <h3
                                className={`text-2xl sm:text-3xl font-semibold tracking-tight ${textPrimary}`}
                              >
                                {project.title}
                              </h3>
                              <p
                                className={`text-sm sm:text-base leading-relaxed ${textSecondary}`}
                              >
                                {project.description}
                              </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => setActiveProject(project)}
                                className={`rounded-full px-4 py-2 text-xs font-semibold transition cursor-pointer ${primaryBtn}`}
                              >
                                Case Study
                              </button>
                            </div>
                          </div>

                          {renderFlagshipVisual(project)}
                        </div>
                      ) : (
                        renderFlagshipVisual(project)
                      )}
                    </div>

                    {/* Text Details for Non-AI Flagships */}
                    {!isAI && (
                      <div className="lg:col-span-6 space-y-5">
                        <div className="flex items-center gap-3">
                          <span
                            style={FONT_MONO}
                            className="text-[11px] uppercase tracking-[0.18em] text-[#e05a33]"
                          >
                            0{idx + 1} · {project.year}
                          </span>
                          <span
                            className={`h-1 w-1 rounded-full ${
                              isLight ? "bg-black/25" : "bg-white/25"
                            }`}
                          />
                          <span style={FONT_MONO} className={`text-[11px] ${textMuted}`}>
                            {project.metrics}
                          </span>
                        </div>

                        <div>
                          <h3
                            className={`text-2xl sm:text-3xl font-semibold tracking-tight ${textPrimary}`}
                          >
                            {project.title}
                          </h3>
                          <p
                            className={`text-sm sm:text-base leading-relaxed mt-3 ${textSecondary}`}
                          >
                            {project.description}
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          {project.technologies.slice(0, 4).map((tech) => (
                            <span
                              key={tech}
                              style={FONT_MONO}
                              className={`rounded-full border px-3 py-1 text-[11px] ${
                                isLight
                                  ? "border-black/10 bg-black/[0.03] text-neutral-700"
                                  : "border-white/[0.08] bg-white/[0.03] text-neutral-300"
                              }`}
                            >
                              {tech}
                            </span>
                          ))}
                          {project.technologies.length > 4 && (
                            <span
                              style={FONT_MONO}
                              className={`rounded-full px-2 py-1 text-[11px] ${textMuted}`}
                            >
                              +{project.technologies.length - 4}
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5 pt-1">
                          <button
                            type="button"
                            onClick={() => setActiveProject(project)}
                            className={`rounded-full px-4 py-2 text-xs font-semibold transition cursor-pointer ${primaryBtn}`}
                          >
                            Case Study
                          </button>
                          {project.playStore && (
                            <a
                              href={project.playStore}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium transition ${ghostBtn}`}
                            >
                              <FaGooglePlay className="h-3 w-3" />
                              <span>Play Store</span>
                            </a>
                          )}
                          {project.appStore && (
                            <a
                              href={project.appStore}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium transition ${ghostBtn}`}
                            >
                              <FaAppStoreIos className="h-3.5 w-3.5" />
                              <span>App Store</span>
                            </a>
                          )}
                          {project.website && (
                            <a
                              href={project.website}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium transition ${ghostBtn}`}
                            >
                              <FaExternalLinkAlt className="h-3 w-3" />
                              <span>Live</span>
                            </a>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>

          {/* Secondary Curated Builds Row (accurate videos inside their Case Study modals) */}
          {secondaryProjects.length > 0 && (
            <div className="pt-4 space-y-5">
              <div
                style={FONT_MONO}
                className={`text-[11px] uppercase tracking-[0.2em] ${textMuted}`}
              >
                Additional Shipped Builds · Click for Demo &amp; Case Study
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {secondaryProjects.map((project) => (
                  <div
                    key={project.id}
                    onClick={() => setActiveProject(project)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setActiveProject(project);
                      }
                    }}
                    className={`group text-left rounded-2xl border backdrop-blur-md p-4 transition cursor-pointer flex flex-col justify-between gap-4 ${cardBg}`}
                  >
                    <div className="space-y-3.5">
                      <FramedProjectVideo
                        project={project}
                        isLight={isLight}
                        compact
                      />
                      <div className="px-1 space-y-2">
                        <div className="flex items-center justify-between">
                          <span
                            style={FONT_MONO}
                            className={`text-[10px] uppercase tracking-wider ${textMuted}`}
                          >
                            {project.year} · {project.badge}
                          </span>
                          <FaArrowRight className="h-3 w-3 text-neutral-500 group-hover:text-[#e05a33] group-hover:translate-x-0.5 transition-all" />
                        </div>
                        <h3 className={`text-lg font-semibold ${textPrimary}`}>
                          {project.title}
                        </h3>
                        <p className={`text-xs leading-relaxed ${textMuted}`}>
                          {project.tagline}
                        </p>
                      </div>
                    </div>
                    <div className="px-1 flex flex-wrap gap-1.5">
                      {project.technologies.slice(0, 3).map((t) => (
                        <span
                          key={t}
                          style={FONT_MONO}
                          className={`text-[10px] border rounded-full px-2.5 py-0.5 ${
                            isLight
                              ? "border-black/10 text-neutral-600"
                              : "border-white/[0.08] text-neutral-400"
                          }`}
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* ================================================================
            200m · CAREER SPLITS (EXPERIENCE)
            ================================================================ */}
        <section
          id="splits"
          className={`py-24 sm:py-32 border-t ${borderSubtle} space-y-12`}
        >
          <div className="max-w-2xl">
            <div
              style={FONT_MONO}
              className="text-[11px] uppercase tracking-[0.22em] text-[#e05a33] mb-3"
            >
              200m Mark · Career Splits
            </div>
            <h2
              className={`text-3xl sm:text-5xl font-semibold tracking-tight ${textPrimary}`}
            >
              Track Record &amp;{" "}
              <span
                style={FONT_SERIF}
                className={`italic font-normal ${textItalicAccent}`}
              >
                Impact
              </span>
            </h2>
          </div>

          <div
            className={`divide-y border-y ${
              isLight
                ? "divide-black/[0.09] border-black/[0.09]"
                : "divide-white/[0.08] border-white/[0.08]"
            }`}
          >
            {EXPERIENCE.map((exp) => {
              const isOpen = openExpId === exp.id;
              return (
                <div key={exp.id} className="py-6">
                  <button
                    type="button"
                    onClick={() => setOpenExpId(isOpen ? "" : exp.id)}
                    aria-expanded={isOpen}
                    className="w-full text-left flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer group"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-6 items-baseline w-full pr-4">
                      <span
                        style={FONT_MONO}
                        className={`sm:col-span-3 text-[11px] uppercase tracking-[0.16em] ${
                          exp.current ? "text-[#e05a33]" : textMuted
                        }`}
                      >
                        {SPLIT_MARKERS[exp.id] || exp.splitTime}
                      </span>
                      <div className="sm:col-span-6">
                        <h3 className={`text-lg sm:text-xl font-semibold ${textPrimary}`}>
                          {exp.role}
                        </h3>
                        <div className={`text-sm mt-0.5 ${textMuted}`}>
                          {exp.company} · {exp.location}
                        </div>
                      </div>
                      <span
                        style={FONT_MONO}
                        className={`sm:col-span-3 sm:text-right text-xs ${textMuted}`}
                      >
                        {exp.period}
                      </span>
                    </div>

                    <FaChevronDown
                      className={`h-3.5 w-3.5 text-neutral-500 shrink-0 transition-transform duration-200 ${
                        isOpen ? "rotate-180 text-[#e05a33]" : ""
                      }`}
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.24 }}
                        className="overflow-hidden"
                      >
                        <div className="pt-5 sm:pl-[25%] space-y-4">
                          <ul
                            className={`space-y-2.5 text-sm leading-relaxed ${textSecondary}`}
                          >
                            {exp.bullets.map((bullet) => (
                              <li key={bullet} className="flex items-start gap-3">
                                <span className="mt-2 h-1 w-1 rounded-full bg-[#e05a33] shrink-0" />
                                <span>{bullet}</span>
                              </li>
                            ))}
                          </ul>
                          <div className="flex flex-wrap gap-2 pt-1">
                            {exp.tags.map((tag) => (
                              <span
                                key={tag}
                                style={FONT_MONO}
                                className={`rounded-full border px-2.5 py-0.5 text-[11px] ${
                                  isLight
                                    ? "border-black/10 bg-black/[0.03] text-neutral-600"
                                    : "border-white/[0.08] bg-white/[0.02] text-neutral-400"
                                }`}
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </section>

        {/* ================================================================
            300m · CREDENTIALS, CORE STACK WITH ICONS & SCOUTING REPORT
            ================================================================ */}
        <section
          id="credentials"
          className={`py-24 sm:py-32 border-t ${borderSubtle} space-y-16`}
        >
          <div>
            <div
              style={FONT_MONO}
              className="text-[11px] uppercase tracking-[0.22em] text-[#e05a33] mb-3"
            >
              300m Mark · Final Curve
            </div>
            <h2
              className={`text-3xl sm:text-5xl font-semibold tracking-tight ${textPrimary}`}
            >
              Credentials &amp;{" "}
              <span
                style={FONT_SERIF}
                className={`italic font-normal ${textItalicAccent}`}
              >
                Craft
              </span>
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Education */}
            <div className="space-y-6">
              <h3
                style={FONT_MONO}
                className={`text-xs uppercase tracking-[0.2em] ${textMuted}`}
              >
                Education
              </h3>
              <div className="space-y-5">
                {EDUCATION.map((ed) => (
                  <div
                    key={ed.school}
                    className={`border-l pl-4 space-y-1 ${
                      isLight ? "border-black/20" : "border-white/15"
                    }`}
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className={`text-base font-semibold ${textPrimary}`}>
                        {ed.school}
                      </span>
                      <span style={FONT_MONO} className={`text-[11px] ${textMuted}`}>
                        {ed.period}
                      </span>
                    </div>
                    <div className={`text-sm font-medium ${textItalicAccent}`}>
                      {ed.degree}
                    </div>
                    <p className={`text-xs leading-relaxed ${textMuted}`}>
                      {ed.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Certifications */}
            <div className="space-y-6">
              <h3
                style={FONT_MONO}
                className={`text-xs uppercase tracking-[0.2em] ${textMuted}`}
              >
                Certifications
              </h3>
              <div className="space-y-4">
                {CERTIFICATIONS.map((cert) => (
                  <div
                    key={cert.name}
                    className={`rounded-xl border p-4 flex items-start justify-between gap-4 ${
                      isLight
                        ? "border-black/[0.08] bg-white/60"
                        : "border-white/[0.07] bg-white/[0.02]"
                    }`}
                  >
                    <div>
                      <div className={`text-sm font-medium ${textPrimary}`}>
                        {cert.name}
                      </div>
                      <div className={`text-xs mt-0.5 ${textMuted}`}>
                        {cert.issuer}
                        {cert.credentialId ? ` · ID ${cert.credentialId}` : ""}
                      </div>
                    </div>
                    <span
                      style={FONT_MONO}
                      className="text-[11px] text-[#e05a33] font-medium shrink-0"
                    >
                      {cert.date}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Core Stack with Crisp Real Technology Icons */}
          <div className={`rounded-2xl border backdrop-blur-md p-6 sm:p-8 space-y-6 ${cardBg}`}>
            <div
              style={FONT_MONO}
              className={`text-xs uppercase tracking-[0.2em] ${textMuted}`}
            >
              Core Stack
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
              {SKILL_GROUPS.map((group) => (
                <div key={group.name} className="space-y-3">
                  <div
                    style={FONT_MONO}
                    className="text-[11px] uppercase tracking-wider text-[#e05a33] font-medium"
                  >
                    {group.name}
                  </div>
                  <ul className="space-y-2">
                    {group.items.map((item) => (
                      <li
                        key={item}
                        className={`flex items-center gap-2.5 text-sm ${textSecondary}`}
                      >
                        <span
                          className={`inline-flex h-6 w-6 items-center justify-center rounded-md border shrink-0 ${
                            isLight
                              ? "border-black/10 bg-black/[0.03] text-neutral-700"
                              : "border-white/[0.08] bg-white/[0.03] text-neutral-300"
                          }`}
                        >
                          <SkillIcon name={item} className="h-3.5 w-3.5" />
                        </span>
                        <span className="leading-tight">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          {/* Editorial Scouting Report Testimonial */}
          <blockquote className="max-w-3xl space-y-4 pt-2">
            <p
              style={FONT_SERIF}
              className={`text-2xl sm:text-3xl italic leading-snug ${textPrimary}`}
            >
              “{PROFILE.testimonial.quote}”
            </p>
            <footer
              style={FONT_MONO}
              className={`text-xs uppercase tracking-[0.16em] ${textMuted}`}
            >
              — {PROFILE.testimonial.author} · {PROFILE.testimonial.role}
            </footer>
          </blockquote>
        </section>

        {/* ================================================================
            400m · FINISH LINE / PROMINENT SOCIALS & FOOTER
            ================================================================ */}
        <section
          id="contact"
          className={`pt-20 pb-16 border-t ${borderSubtle} space-y-10`}
        >
          <div
            style={FONT_MONO}
            className="text-[11px] uppercase tracking-[0.22em] text-[#e05a33]"
          >
            400m · Finish Line
          </div>

          <div className="space-y-4">
            <h2
              className={`text-4xl sm:text-6xl font-semibold tracking-tight leading-[1.04] ${textPrimary}`}
            >
              Let’s build{" "}
              <span
                style={FONT_SERIF}
                className={`italic font-normal ${textItalicAccent}`}
              >
                something fast.
              </span>
            </h2>
            <p className={`text-sm sm:text-base max-w-xl ${textSecondary}`}>
              Open to collaborating on ambitious mobile, full-stack, and agentic AI
              builds. Connect directly on GitHub, LinkedIn, or grab my resume below.
            </p>
          </div>

          {/* Prominent High-Contrast Finish-Line Connect Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* GitHub Card */}
            <a
              href={PROFILE.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open Benjamin's GitHub profile"
              className={`group rounded-2xl border p-5 flex flex-col justify-between gap-5 transition-all ${cardBg}`}
            >
              <div className="flex items-center justify-between">
                <span
                  className={`inline-flex h-11 w-11 items-center justify-center rounded-xl border ${
                    isLight
                      ? "border-black/10 bg-[#151513] text-white"
                      : "border-white/15 bg-white/10 text-white"
                  }`}
                >
                  <FaGithub className="h-5 w-5" />
                </span>
                <FaExternalLinkAlt className="h-3.5 w-3.5 text-neutral-500 group-hover:text-[#e05a33] transition-colors" />
              </div>
              <div>
                <div className={`text-base font-semibold ${textPrimary}`}>
                  GitHub
                </div>
                <div style={FONT_MONO} className={`text-xs mt-0.5 ${textMuted}`}>
                  @Ben-ayesu · 1,324 commits
                </div>
              </div>
            </a>

            {/* LinkedIn Card */}
            <a
              href={PROFILE.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open Benjamin's LinkedIn profile"
              className={`group rounded-2xl border p-5 flex flex-col justify-between gap-5 transition-all ${cardBg}`}
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#0A66C2] text-white">
                  <FaLinkedin className="h-5 w-5" />
                </span>
                <FaExternalLinkAlt className="h-3.5 w-3.5 text-neutral-500 group-hover:text-[#e05a33] transition-colors" />
              </div>
              <div>
                <div className={`text-base font-semibold ${textPrimary}`}>
                  LinkedIn
                </div>
                <div style={FONT_MONO} className={`text-xs mt-0.5 ${textMuted}`}>
                  in/benayesuattah
                </div>
              </div>
            </a>

            {/* Resume Card */}
            <a
              href={PROFILE.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="View Benjamin's Resume PDF"
              className={`group rounded-2xl border p-5 flex flex-col justify-between gap-5 transition-all ${cardBg}`}
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#e05a33] text-white">
                  <FaFileAlt className="h-5 w-5" />
                </span>
                <FaExternalLinkAlt className="h-3.5 w-3.5 text-neutral-500 group-hover:text-[#e05a33] transition-colors" />
              </div>
              <div>
                <div className={`text-base font-semibold ${textPrimary}`}>
                  Resume (PDF)
                </div>
                <div style={FONT_MONO} className={`text-xs mt-0.5 ${textMuted}`}>
                  Updated 2026 · 1-Page
                </div>
              </div>
            </a>

            {/* Email Card + Copy */}
            <div
              className={`rounded-2xl border p-5 flex flex-col justify-between gap-5 transition-all ${cardBg}`}
            >
              <div className="flex items-center justify-between">
                <a
                  href={`mailto:${PROFILE.email}`}
                  aria-label="Email Benjamin"
                  className={`inline-flex h-11 w-11 items-center justify-center rounded-xl border ${
                    isLight
                      ? "border-black/10 bg-[#e3d5c3] text-[#151513]"
                      : "border-white/15 bg-[#d9a959]/20 text-[#d9a959]"
                  }`}
                >
                  <FaEnvelope className="h-5 w-5" />
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-label="Copy email address"
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] transition cursor-pointer ${ghostBtn}`}
                >
                  {copiedEmail ? (
                    <>
                      <FaCheck className="h-2.5 w-2.5 text-emerald-500" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <FaCopy className="h-2.5 w-2.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
              <div>
                <a
                  href={`mailto:${PROFILE.email}`}
                  className={`text-base font-semibold hover:text-[#e05a33] transition-colors ${textPrimary}`}
                >
                  Email Me
                </a>
                <div
                  style={FONT_MONO}
                  className={`text-xs mt-0.5 truncate ${textMuted}`}
                >
                  {PROFILE.email}
                </div>
              </div>
            </div>
          </div>

          {/* Clean Bottom Bar with Previous Version (2024) Archive & 400m Easter Egg */}
          <footer
            className={`pt-10 border-t ${borderSubtle} flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs ${textMuted}`}
          >
            <span style={FONT_MONO}>
              © 2026 Benjamin Ayesu-Attah · Vancouver, BC
            </span>

            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => setHurdlesOpen(true)}
                className="inline-flex items-center gap-1.5 hover:text-[#e05a33] transition cursor-pointer"
              >
                <FaRunning className="h-3.5 w-3.5" />
                <span style={FONT_MONO}>Run 400m Hurdles</span>
              </button>
              <span className="opacity-30">·</span>
              <button
                type="button"
                onClick={onViewLegacy}
                className="inline-flex items-center gap-1.5 hover:text-[#e05a33] transition cursor-pointer"
              >
                <FaHistory className="h-3 w-3" />
                <span style={FONT_MONO}>Previous Version (2024)</span>
              </button>
            </div>
          </footer>
        </section>
      </main>

      {/* Tucked-Away 400m Hurdles Easter Egg Modal */}
      <HurdlesEasterEggModal
        open={hurdlesOpen}
        onClose={() => setHurdlesOpen(false)}
        isLight={isLight}
      />

      {/* Project Case Study Modal */}
      <AnimatePresence>
        {activeProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveProject(null)}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
          >
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.22 }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label={activeProject.title}
              className={`relative w-full max-w-3xl max-h-[88vh] overflow-y-auto rounded-2xl border p-6 sm:p-8 space-y-6 shadow-2xl ${
                isLight
                  ? "border-black/15 bg-[#f7f4ee] text-[#151513]"
                  : "border-white/15 bg-[#0c0e14] text-[#f4f2ed]"
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div
                    style={FONT_MONO}
                    className="text-[11px] uppercase tracking-[0.2em] text-[#e05a33]"
                  >
                    {activeProject.year} · {activeProject.metrics}
                  </div>
                  <h3 className={`text-2xl sm:text-3xl font-semibold mt-1 ${textPrimary}`}>
                    {activeProject.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveProject(null)}
                  aria-label="Close case study"
                  className={`rounded-full border p-2 transition cursor-pointer ${ghostBtn}`}
                >
                  <FaTimes className="h-4 w-4" />
                </button>
              </div>

              {/* Video or AWS Architecture Blueprint */}
              {activeProject.architectureNodes ? (
                <BedrockArchitectureFlow project={activeProject} isLight={isLight} />
              ) : activeProject.video ? (
                <div className="rounded-2xl overflow-hidden border border-white/10 bg-black shadow-2xl">
                  <video
                    autoPlay
                    loop
                    muted
                    playsInline
                    controls
                    className="w-full aspect-video object-cover"
                  >
                    <source src={activeProject.video} type="video/mp4" />
                  </video>
                </div>
              ) : null}

              <p className={`text-sm sm:text-base leading-relaxed ${textSecondary}`}>
                {activeProject.description}
              </p>

              <div className="space-y-2.5">
                <div
                  style={FONT_MONO}
                  className={`text-[11px] uppercase tracking-[0.18em] ${textMuted}`}
                >
                  Key Engineering Highlights
                </div>
                <ul className={`space-y-2 text-sm ${textSecondary}`}>
                  {activeProject.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2.5">
                      <span className="mt-2 h-1 w-1 rounded-full bg-[#e05a33] shrink-0" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap gap-2">
                {activeProject.technologies.map((tech) => (
                  <span
                    key={tech}
                    style={FONT_MONO}
                    className={`rounded-full border px-3 py-1 text-[11px] ${
                      isLight
                        ? "border-black/10 bg-black/[0.03] text-neutral-700"
                        : "border-white/10 bg-white/[0.03] text-neutral-300"
                    }`}
                  >
                    {tech}
                  </span>
                ))}
              </div>

              {(activeProject.playStore ||
                activeProject.appStore ||
                activeProject.website) && (
                <div className={`flex flex-wrap items-center gap-2.5 pt-3 border-t ${borderSubtle}`}>
                  {activeProject.playStore && (
                    <a
                      href={activeProject.playStore}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition ${primaryBtn}`}
                    >
                      <FaGooglePlay className="h-3 w-3" />
                      <span>Google Play</span>
                    </a>
                  )}
                  {activeProject.appStore && (
                    <a
                      href={activeProject.appStore}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition ${primaryBtn}`}
                    >
                      <FaAppStoreIos className="h-3.5 w-3.5" />
                      <span>App Store</span>
                    </a>
                  )}
                  {activeProject.website && (
                    <a
                      href={activeProject.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium transition ${ghostBtn}`}
                    >
                      <FaExternalLinkAlt className="h-3 w-3" />
                      <span>Live Site</span>
                    </a>
                  )}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Portfolio;
