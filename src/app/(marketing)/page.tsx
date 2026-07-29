"use client";

import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import {
  MessageSquare,
  ShieldCheck,
  FileText,
  Sparkles,
  GitCompareArrows,
  Brain,
  ArrowRight,
  ChevronDown,
} from "lucide-react";
import { ParticlesBackground } from "@/components/marketing/particles-background";
import { FloatingCards } from "@/components/marketing/floating-cards";
import { AnimatedCounter } from "@/components/marketing/animated-counter";

const features = [
  {
    icon: MessageSquare,
    title: "Conversational AI",
    description:
      "Ask natural language questions about regulations and get instant, accurate answers.",
    gradient: "from-blue-500/20 to-indigo-500/20",
    iconGradient: "from-blue-500 to-indigo-500",
  },
  {
    icon: ShieldCheck,
    title: "Evidence-backed Answers",
    description:
      "Every response is grounded in official regulatory documents with verifiable sources.",
    gradient: "from-emerald-500/20 to-teal-500/20",
    iconGradient: "from-emerald-500 to-teal-500",
  },
  {
    icon: FileText,
    title: "Source Citations",
    description:
      "Direct links to original circulars, notifications, and guidelines for full transparency.",
    gradient: "from-amber-500/20 to-orange-500/20",
    iconGradient: "from-amber-500 to-orange-500",
  },
  {
    icon: Sparkles,
    title: "AI Summaries",
    description:
      "Generate structured summaries of complex regulations highlighting key provisions.",
    gradient: "from-purple-500/20 to-pink-500/20",
    iconGradient: "from-purple-500 to-pink-500",
  },
  {
    icon: GitCompareArrows,
    title: "Comparison Engine",
    description:
      "Compare two regulations side by side to identify differences and superseded clauses.",
    gradient: "from-rose-500/20 to-red-500/20",
    iconGradient: "from-rose-500 to-red-500",
  },
  {
    icon: Brain,
    title: "Compliance Intelligence",
    description:
      "Stay ahead with automated monitoring of new regulations and compliance requirements.",
    gradient: "from-violet-500/20 to-indigo-500/20",
    iconGradient: "from-violet-500 to-indigo-500",
  },
];

const stats = [
  { label: "Regulations Indexed", value: "80+" },
  { label: "Categories Covered", value: "11" },
  { label: "Languages Supported", value: "3" },
];

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.12,
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 40, rotateX: 10 },
  visible: {
    opacity: 1,
    y: 0,
    rotateX: 0,
    transition: { duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] },
  },
};

export default function LandingPage() {
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const heroOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);
  const heroScale = useTransform(scrollYProgress, [0, 0.8], [1, 0.95]);
  const heroY = useTransform(scrollYProgress, [0, 1], [0, 100]);

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-hidden">
      {/* Full-page particle background (fixed, stays during scroll) */}
      <ParticlesBackground />

      {/* ===== HERO SECTION ===== */}
      <section
        ref={heroRef}
        aria-label="Hero"
        className="relative z-10 flex min-h-screen flex-col items-center justify-center px-6"
      >
        {/* Soft ambient orbs */}
        <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none">
          <div className="absolute -top-1/4 -left-1/4 h-[150%] w-[150%] animate-slow-spin">
            <div className="absolute top-1/4 left-1/4 h-[400px] w-[400px] rounded-full bg-indigo-200/30 dark:bg-indigo-500/10 blur-[100px]" />
            <div className="absolute top-1/2 right-1/4 h-[350px] w-[350px] rounded-full bg-violet-200/20 dark:bg-violet-500/8 blur-[80px]" />
            <div className="absolute bottom-1/3 left-1/2 h-[300px] w-[300px] rounded-full bg-blue-200/20 dark:bg-blue-500/8 blur-[80px]" />
          </div>
        </div>

        {/* Floating regulation cards */}
        <FloatingCards />

        {/* Hero content */}
        <motion.div
          style={{ opacity: heroOpacity, scale: heroScale, y: heroY }}
          className="relative z-20 mx-auto max-w-4xl text-center px-8 py-12"
        >
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-200 dark:border-primary/20 bg-white/80 dark:bg-primary/5 px-4 py-1.5 shadow-sm backdrop-blur-sm"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
            </span>
            <span className="text-sm font-medium text-primary">
              AI-Powered Regulatory Intelligence
            </span>
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3, ease: "easeOut" }}
            className="text-5xl font-extrabold tracking-tight text-black dark:text-white sm:text-6xl lg:text-7xl drop-shadow-[0_1px_2px_rgba(255,255,255,0.8)] dark:drop-shadow-none"
          >
            Compliance Intelligence
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.5 }}
            className="mt-6 text-lg text-black/70 dark:text-white/70 sm:text-xl lg:text-2xl max-w-2xl mx-auto leading-relaxed font-medium drop-shadow-[0_1px_2px_rgba(255,255,255,0.8)] dark:drop-shadow-none"
          >
            Navigate the regulatory landscape with AI that reads, understands,
            and connects thousands of compliance documents instantly.
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.7 }}
            className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center"
          >
            <Link
              href="/dashboard"
              className="group relative inline-flex h-13 items-center justify-center overflow-hidden rounded-xl bg-primary px-8 text-base font-semibold text-primary-foreground shadow-lg shadow-primary/25 transition-all hover:shadow-xl hover:shadow-primary/30 hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <span className="relative z-10 flex items-center gap-2">
                Get Started
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </span>
              <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
            </Link>
            <Link
              href="/regulations"
              className="inline-flex h-13 items-center justify-center rounded-xl border border-border px-8 text-base font-semibold text-foreground transition-all hover:bg-gray-50 dark:hover:bg-accent/50 hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              Explore Regulations
            </Link>
          </motion.div>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5, duration: 1 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-2"
        >
          <span className="text-sm font-semibold text-black dark:text-white drop-shadow-[0_1px_3px_rgba(255,255,255,0.9)] dark:drop-shadow-none uppercase tracking-widest">
            Scroll to explore
          </span>
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          >
            <ChevronDown className="h-6 w-6 text-black dark:text-white drop-shadow-[0_1px_3px_rgba(255,255,255,0.9)] dark:drop-shadow-none" />
          </motion.div>
        </motion.div>
      </section>

      {/* ===== FEATURES SECTION ===== */}
      <section
        aria-label="Features"
        className="relative z-10 px-6 py-32 md:py-40"
      >
        <div className="mx-auto max-w-6xl">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl text-black dark:text-white drop-shadow-[0_1px_2px_rgba(255,255,255,0.8)] dark:drop-shadow-none">
              Everything you need for regulatory compliance
            </h2>
            <p className="mt-5 text-lg text-black/60 dark:text-white/60 max-w-2xl mx-auto drop-shadow-[0_1px_2px_rgba(255,255,255,0.8)] dark:drop-shadow-none">
              Powerful AI tools to navigate the complex regulatory landscape
              with confidence and speed.
            </p>
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            className="mt-20 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
            style={{ perspective: "1000px" }}
          >
            {features.map((feature) => (
              <motion.div
                key={feature.title}
                variants={cardVariants}
                className="group relative rounded-2xl border border-white/60 dark:border-border/50 bg-white/70 dark:bg-card/50 p-7 shadow-sm backdrop-blur-md transition-all duration-300 hover:border-primary/30 hover:shadow-xl hover:shadow-primary/5 hover:-translate-y-1"
              >
                {/* Card gradient bg on hover */}
                <div
                  className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${feature.gradient} opacity-0 transition-opacity duration-300 group-hover:opacity-100`}
                />

                <div className="relative">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${feature.iconGradient} shadow-lg transition-transform duration-300 group-hover:scale-110 group-hover:shadow-xl`}
                  >
                    <feature.icon className="h-6 w-6 text-white" />
                  </div>

                  <h3 className="mt-5 text-lg font-semibold text-foreground">
                    {feature.title}
                  </h3>
                  <p className="mt-2.5 text-sm text-muted-foreground leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ===== STATS SECTION ===== */}
      <section aria-label="Statistics" className="relative z-10 px-6 py-32 md:py-40">
        <div className="mx-auto max-w-5xl">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl text-black dark:text-white drop-shadow-[0_1px_2px_rgba(255,255,255,0.8)] dark:drop-shadow-none">
              Comprehensive coverage
            </h2>
            <p className="mt-5 text-lg text-black/60 dark:text-white/60 max-w-xl mx-auto drop-shadow-[0_1px_2px_rgba(255,255,255,0.8)] dark:drop-shadow-none">
              Built on a continuously updated database of regulatory documents
              from major Indian regulators.
            </p>
          </motion.div>

          <div className="mt-20 grid gap-12 sm:grid-cols-3">
            {stats.map((stat) => (
              <AnimatedCounter
                key={stat.label}
                value={stat.value}
                label={stat.label}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ===== CTA SECTION ===== */}
      <section aria-label="Call to action" className="relative z-10 px-6 py-24 md:py-32">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="relative mx-auto max-w-4xl overflow-hidden rounded-3xl border border-white/60 dark:border-primary/20 bg-white/60 dark:bg-card/60 p-12 md:p-16 text-center backdrop-blur-lg shadow-sm"
        >
          {/* Decorative elements */}
          <div className="absolute top-0 left-0 h-48 w-48 rounded-full bg-indigo-200/40 dark:bg-indigo-500/10 blur-[60px]" />
          <div className="absolute bottom-0 right-0 h-48 w-48 rounded-full bg-violet-200/40 dark:bg-violet-500/10 blur-[60px]" />

          <div className="relative">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl text-foreground">
              Ready to simplify compliance?
            </h2>
            <p className="mt-4 text-lg text-muted-foreground max-w-xl mx-auto">
              Start asking questions and get AI-powered answers backed by
              official regulatory documents.
            </p>
            <div className="mt-8">
              <Link
                href="/dashboard"
                className="group inline-flex h-13 items-center justify-center rounded-xl bg-primary px-10 text-base font-semibold text-primary-foreground shadow-lg shadow-primary/25 transition-all hover:shadow-xl hover:shadow-primary/30 hover:scale-[1.02]"
              >
                <span className="flex items-center gap-2">
                  Start for Free
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            </div>
          </div>
        </motion.div>
      </section>

      {/* ===== FOOTER ===== */}
      <footer className="relative z-10 border-t border-gray-200/50 dark:border-border/50 px-6 py-10 backdrop-blur-sm bg-white/40 dark:bg-background/40">
        <div className="mx-auto max-w-6xl flex flex-col items-center gap-4 sm:flex-row sm:justify-between">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
              <Brain className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="font-semibold text-foreground">
              Compliance Intelligence
            </span>
          </div>
          <p className="text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} Compliance Intelligence. All
            rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
