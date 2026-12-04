"use client";

import { useEffect, useRef, useState } from "react";

/**
 * LuxuryAuroraBackground
 *
 * Adapted from the reference WebGL aurora light-ray shader, re-tuned to
 * Insider Sri Lanka's Deep Forest Green (#1B3B2B) and Warm Antique Gold (#C8A24B)
 * hospitality palette. Automatically pauses when offscreen or hidden, honors
 * prefers-reduced-motion, and falls back to a CSS gradient if WebGL is unavailable.
 */
export function LuxuryAuroraBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl", {
      alpha: false,
      antialias: false,
      powerPreference: "low-power",
    });

    if (!gl) {
      setWebglFailed(true);
      return;
    }

    const vsSrc = `
      attribute vec2 p;
      void main() {
        gl_Position = vec4(p, 0.0, 1.0);
      }
    `;

    const fsSrc = `
      precision mediump float;
      uniform vec2 u_res;
      uniform float u_time;

      float band(float x, float c, float w) {
        float d = (x - c) / w;
        return exp(-d * d);
      }

      void main() {
        vec2 uv = gl_FragCoord.xy / u_res;
        float t = u_time * 0.11;

        // Deep Forest Green base (#0B1E14 to #1B3B2B)
        vec3 base = mix(vec3(0.043, 0.118, 0.078), vec3(0.106, 0.231, 0.169), uv.y);

        float x = uv.x + (1.0 - uv.y) * (-0.35);
        float topFade = pow(uv.y, 1.65);

        // Warm Antique Gold (#C8A24B) and Warm Sage (#4E735A)
        vec3 gold = vec3(0.784, 0.635, 0.294);
        vec3 sageGlow = vec3(0.24, 0.45, 0.33);

        float r = 0.0;
        r += 0.80 * band(x, 0.30 + 0.05 * sin(t * 1.2), 0.065 + 0.015 * sin(t * 0.7));
        r += 0.55 * band(x, 0.45 + 0.05 * sin(t * 0.9 + 2.0), 0.11);
        r += 0.40 * band(x, 0.64 + 0.06 * sin(t * 1.1 + 4.0), 0.17);
        r += 0.30 * band(x, 0.16 + 0.04 * sin(t * 0.8 + 1.0), 0.10);
        r += 0.24 * band(x, 0.84 + 0.05 * sin(t * 1.3 + 3.0), 0.15);

        float shimmer = 0.5 + 0.5 * sin(u_time * 0.35 + uv.x * 5.0);
        vec3 col = base
          + sageGlow * r * topFade * 0.95
          + gold * r * r * topFade * 0.42 * (0.75 + 0.25 * shimmer);

        col += gold * 0.06 * pow(max(0.0, uv.y - 0.72) * 3.6, 2.0) * band(x, 0.36 + 0.04 * sin(t), 0.26);

        float vg = smoothstep(1.35, 0.35, distance(uv, vec2(0.5, 0.55)));
        col *= mix(0.76, 1.0, vg);

        gl_FragColor = vec4(col, 1.0);
      }
    `;

    function compileShader(type: number, source: string) {
      if (!gl) return null;
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      return shader;
    }

    const vs = compileShader(gl.VERTEX_SHADER, vsSrc);
    const fs = compileShader(gl.FRAGMENT_SHADER, fsSrc);
    if (!vs || !fs) {
      setWebglFailed(true);
      return;
    }

    const program = gl.createProgram();
    if (!program) {
      setWebglFailed(true);
      return;
    }

    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW
    );

    const loc = gl.getAttribLocation(program, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(program, "u_res");
    const uTime = gl.getUniformLocation(program, "u_time");

    const resize = () => {
      const isSmall = window.innerWidth < 768;
      const dpr = Math.min(window.devicePixelRatio || 1, isSmall ? 1 : 1.5);
      const width = Math.max(1, Math.floor(canvas.clientWidth * dpr));
      const height = Math.max(1, Math.floor(canvas.clientHeight * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
      }
    };

    resize();
    window.addEventListener("resize", resize);

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let rafId = 0;
    let isVisible = true;
    let isInView = true;

    const renderFrame = (timeSec: number) => {
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, timeSec);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    if (prefersReduced) {
      renderFrame(1.5);
    } else {
      const loop = (now: number) => {
        if (isVisible && isInView) {
          renderFrame(now * 0.001);
          rafId = window.requestAnimationFrame(loop);
        } else {
          rafId = 0;
        }
      };

      const startLoop = () => {
        if (!rafId && isVisible && isInView) {
          rafId = window.requestAnimationFrame(loop);
        }
      };

      const onVisibilityChange = () => {
        isVisible = !document.hidden;
        if (isVisible) startLoop();
      };

      const observer = new IntersectionObserver(
        (entries) => {
          isInView = entries[0]?.isIntersecting ?? true;
          if (isInView) startLoop();
        },
        { threshold: 0.01 }
      );

      document.addEventListener("visibilitychange", onVisibilityChange);
      observer.observe(canvas);
      startLoop();

      return () => {
        window.cancelAnimationFrame(rafId);
        window.removeEventListener("resize", resize);
        document.removeEventListener("visibilitychange", onVisibilityChange);
        observer.disconnect();
        gl.deleteBuffer(buffer);
        gl.deleteShader(vs);
        gl.deleteShader(fs);
        gl.deleteProgram(program);
      };
    }

    return () => {
      window.removeEventListener("resize", resize);
      gl.deleteBuffer(buffer);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteProgram(program);
    };
  }, []);

  if (webglFailed) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[100vh] bg-[radial-gradient(ellipse_at_35%_15%,rgba(200,162,75,0.16),transparent_60%),linear-gradient(160deg,#0b1e14_0%,#1b3b2b_55%,#0e2418_100%)]"
      />
    );
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 h-[100vh] w-full opacity-90"
    />
  );
}
