"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  MessageSquare,
  ShieldCheck,
  FileText,
  Sparkles,
  GitCompareArrows,
  Brain,
} from "lucide-react";

const features = [
  {
    icon: MessageSquare,
    title: "Conversational AI",
    description:
      "Ask natural language questions about regulations and get instant, accurate answers.",
  },
  {
    icon: ShieldCheck,
    title: "Evidence-backed Answers",
    description:
      "Every response is grounded in official regulatory documents with verifiable sources.",
  },
  {
    icon: FileText,
    title: "Source Citations",
    description:
      "Direct links to original circulars, notifications, and guidelines for full transparency.",
  },
  {
    icon: Sparkles,
    title: "AI Summaries",
    description:
      "Generate structured summaries of complex regulations highlighting key provisions.",
  },
  {
    icon: GitCompareArrows,
    title: "Comparison Engine",
    description:
      "Compare two regulations side by side to identify differences and superseded clauses.",
  },
  {
    icon: Brain,
    title: "Compliance Intelligence",
    description:
      "Stay ahead with automated monitoring of new regulations and compliance requirements.",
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
      staggerChildren: 0.1,
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: "easeOut" },
  },
};

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col">
      {/* Hero Section */}
      <section aria-label="Hero" className="relative flex flex-1 flex-col items-center justify-center px-6 py-24 md:py-32 lg:py-40">
        {/* Animated gradient background */}
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute -top-1/2 -left-1/2 h-[200%] w-[200%] animate-slow-spin opacity-30 dark:opacity-20">
            <div className="absolute top-1/4 left-1/4 h-96 w-96 rounded-full bg-indigo-400/40 blur-3xl" />
            <div className="absolute top-1/2 right-1/4 h-80 w-80 rounded-full bg-purple-400/30 blur-3xl" />
            <div className="absolute bottom-1/4 left-1/3 h-72 w-72 rounded-full bg-blue-400/20 blur-3xl" />
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="mx-auto max-w-3xl text-center"
        >
          <p className="text-sm font-medium tracking-widest uppercase text-primary mb-4">
            Compliance Intelligence
          </p>
          <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
            Navigate regulations with
            <span className="block text-primary mt-1">AI-powered clarity</span>
          </h1>
          <p className="mt-6 text-base text-muted-foreground sm:text-lg max-w-xl mx-auto">
            Ask questions, compare documents, and surface compliance requirements, all backed by official evidence.
          </p>
          <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <Link
              href="/dashboard"
              className="inline-flex h-12 items-center justify-center rounded-lg bg-primary px-8 text-base font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              Get Started
            </Link>
            <Link
              href="/regulations"
              className="inline-flex h-12 items-center justify-center rounded-lg border border-border bg-background px-8 text-base font-medium text-foreground shadow-sm transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              Explore Regulations
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Features Section */}
      <section aria-label="Features" className="border-t bg-muted/30 px-6 py-24 md:py-32">
        <div className="mx-auto max-w-6xl">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.5 }}
            className="text-center"
          >
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Everything you need for regulatory compliance
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Powerful tools to navigate the complex regulatory landscape.
            </p>
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            {features.map((feature) => (
              <motion.div
                key={feature.title}
                variants={cardVariants}
                className="group rounded-xl border bg-card p-6 shadow-sm transition-shadow hover:shadow-md"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 transition-transform group-hover:scale-110">
                  <feature.icon className="h-5 w-5 text-primary" />
                </div>
                <h3 className="mt-4 text-lg font-semibold">{feature.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Stats Section */}
      <section aria-label="Statistics" className="px-6 py-24 md:py-32">
        <div className="mx-auto max-w-4xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Comprehensive coverage
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Built on a continuously updated database of regulatory
              documents.
            </p>
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            className="mt-16 grid gap-8 sm:grid-cols-3"
          >
            {stats.map((stat) => (
              <motion.div
                key={stat.label}
                variants={cardVariants}
                whileInView={{ opacity: 1, scale: 1 }}
                initial={{ opacity: 0, scale: 0.9 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                className="text-center"
              >
                <p className="text-4xl font-bold tracking-tight sm:text-5xl">
                  {stat.value}
                </p>
                <p className="mt-2 text-sm text-muted-foreground">
                  {stat.label}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t px-6 py-8">
        <div className="mx-auto max-w-6xl text-center text-sm text-muted-foreground">
          <p className="font-medium text-foreground">
            Compliance Intelligence
          </p>
          <p className="mt-2">
            &copy; {new Date().getFullYear()} Compliance Intelligence. All
            rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
