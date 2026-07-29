"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";

interface AnimatedCounterProps {
  value: string;
  label: string;
}

function parseNumber(val: string): { num: number; suffix: string } {
  const match = val.match(/^(\d+)(.*)$/);
  if (!match) return { num: 0, suffix: val };
  return { num: parseInt(match[1], 10), suffix: match[2] };
}

export function AnimatedCounter({ value, label }: AnimatedCounterProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });
  const [count, setCount] = useState(0);
  const { num, suffix } = parseNumber(value);

  useEffect(() => {
    if (!isInView) return;

    let start = 0;
    const duration = 2000;
    const increment = num / (duration / 16);
    const timer = setInterval(() => {
      start += increment;
      if (start >= num) {
        setCount(num);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 16);

    return () => clearInterval(timer);
  }, [isInView, num]);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, scale: 0.8 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="relative text-center"
    >
      <div className="relative">
        {/* Glow behind the number */}
        <div className="absolute inset-0 blur-2xl bg-indigo-200/60 dark:bg-primary/10 rounded-full scale-150" />
        <p className="relative text-5xl font-bold tracking-tight sm:text-6xl lg:text-7xl text-foreground">
          {count}
          {suffix}
        </p>
      </div>
      <p className="mt-3 text-sm font-medium text-muted-foreground uppercase tracking-wider">
        {label}
      </p>
    </motion.div>
  );
}
