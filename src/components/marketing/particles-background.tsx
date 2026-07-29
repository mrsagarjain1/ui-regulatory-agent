"use client";

import { useEffect, useRef } from "react";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  opacity: number;
}

export function ParticlesBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>(0);
  const particlesRef = useRef<Particle[]>([]);
  const mouseRef = useRef<{ x: number; y: number } | null>(null);
  const scrollRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.scale(dpr, dpr);
    };

    const createParticles = () => {
      const count = Math.floor((width * height) / 14000);
      const particles: Particle[] = [];
      for (let i = 0; i < Math.min(count, 120); i++) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.5,
          vy: (Math.random() - 0.5) * 0.5,
          size: Math.random() * 3 + 1.5,
          opacity: Math.random() * 0.5 + 0.4,
        });
      }
      particlesRef.current = particles;
    };

    // Get scroll-based zone: 0 = hero, 1 = features, 2 = stats/cta
    const getScrollZone = (): number => {
      const vh = window.innerHeight;
      const scroll = scrollRef.current;
      if (scroll < vh * 0.8) return 0; // hero
      if (scroll < vh * 2) return 1; // features
      return 2; // stats/cta
    };

    // Interpolate zone properties
    const getZoneConfig = (zone: number) => {
      switch (zone) {
        case 0: // Hero: bold mesh
          return {
            maxDist: 200,
            lineOpacity: 0.45,
            lineWidth: 1.2,
            particleColor: "49, 46, 129", // dark indigo
            lineColor: "49, 46, 129",
            speedMult: 1,
          };
        case 1: // Features: medium, shifted color
          return {
            maxDist: 160,
            lineOpacity: 0.2,
            lineWidth: 0.8,
            particleColor: "79, 70, 229", // indigo-600
            lineColor: "79, 70, 229",
            speedMult: 0.7,
          };
        case 2: // Stats/CTA: sparse constellation
          return {
            maxDist: 130,
            lineOpacity: 0.15,
            lineWidth: 0.6,
            particleColor: "99, 102, 241", // indigo-500
            lineColor: "99, 102, 241",
            speedMult: 0.5,
          };
        default:
          return {
            maxDist: 160,
            lineOpacity: 0.25,
            lineWidth: 1,
            particleColor: "49, 46, 129",
            lineColor: "49, 46, 129",
            speedMult: 0.8,
          };
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      const particles = particlesRef.current;
      const mouse = mouseRef.current;
      const zone = getScrollZone();
      const config = getZoneConfig(zone);

      // Update and draw particles
      for (const p of particles) {
        p.x += p.vx * config.speedMult;
        p.y += p.vy * config.speedMult;

        // Bounce off walls
        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        p.x = Math.max(0, Math.min(width, p.x));
        p.y = Math.max(0, Math.min(height, p.y));

        // Draw particle
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${config.particleColor}, ${p.opacity})`;
        ctx.fill();
      }

      // Draw connections
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < config.maxDist) {
            const opacity = (1 - dist / config.maxDist) * config.lineOpacity;
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(${config.lineColor}, ${opacity})`;
            ctx.lineWidth = config.lineWidth;
            ctx.stroke();
          }
        }
      }

      // Mouse interaction
      if (mouse) {
        for (const p of particles) {
          const dx = mouse.x - p.x;
          const dy = mouse.y - p.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 180) {
            const opacity = (1 - dist / 180) * 0.5;
            ctx.beginPath();
            ctx.moveTo(mouse.x, mouse.y);
            ctx.lineTo(p.x, p.y);
            ctx.strokeStyle = `rgba(79, 70, 229, ${opacity})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }

      animationRef.current = requestAnimationFrame(draw);
    };

    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current = { x: e.clientX, y: e.clientY };
    };

    const handleMouseLeave = () => {
      mouseRef.current = null;
    };

    const handleScroll = () => {
      scrollRef.current = window.scrollY;
    };

    resize();
    createParticles();
    draw();

    window.addEventListener("resize", () => {
      // Reset scale before re-applying
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      resize();
      createParticles();
    });
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseleave", handleMouseLeave);
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      cancelAnimationFrame(animationRef.current);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseleave", handleMouseLeave);
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-0 pointer-events-auto"
      style={{ pointerEvents: "auto" }}
    />
  );
}
