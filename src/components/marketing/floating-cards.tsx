"use client";

import { motion } from "framer-motion";
import { FileText, Scale, Shield, Landmark, BookOpen, Gavel, ScrollText, BadgeCheck } from "lucide-react";

const floatingItems = [
  // Left side (4 cards)
  {
    icon: FileText,
    label: "RBI/2024/12",
    x: "2%",
    y: "12%",
    delay: 0,
    rotate: -4,
  },
  {
    icon: Landmark,
    label: "FEMA Act §6",
    x: "5%",
    y: "42%",
    delay: 2.5,
    rotate: 3,
  },
  {
    icon: BookOpen,
    label: "PFRDA Guidelines",
    x: "3%",
    y: "68%",
    delay: 5,
    rotate: -2,
  },
  {
    icon: ScrollText,
    label: "GST Notification",
    x: "8%",
    y: "88%",
    delay: 7,
    rotate: 4,
  },
  // Right side (4 cards)
  {
    icon: Scale,
    label: "SEBI Circular",
    x: "78%",
    y: "10%",
    delay: 1.5,
    rotate: 3,
  },
  {
    icon: Shield,
    label: "IRDAI Notice",
    x: "82%",
    y: "38%",
    delay: 4,
    rotate: -3,
  },
  {
    icon: Gavel,
    label: "MCA Compliance",
    x: "76%",
    y: "62%",
    delay: 6,
    rotate: 2,
  },
  {
    icon: BadgeCheck,
    label: "IBBI Circular",
    x: "80%",
    y: "85%",
    delay: 3.5,
    rotate: -4,
  },
];

export function FloatingCards() {
  return (
    <div className="absolute inset-0 z-10 overflow-hidden pointer-events-none">
      {floatingItems.map((item, i) => (
        <motion.div
          key={i}
          className="absolute flex items-center gap-3 rounded-xl border border-gray-200 dark:border-border/50 bg-white/90 dark:bg-card/60 px-5 py-3 shadow-md backdrop-blur-sm"
          style={{ left: item.x, top: item.y, rotate: `${item.rotate}deg` }}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{
            opacity: [0, 0.9, 0.9, 0],
            scale: [0.8, 1, 1, 0.9],
            y: [0, -12, -12, 0],
          }}
          transition={{
            duration: 9,
            delay: item.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          <item.icon className="h-5 w-5 text-primary" />
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
            {item.label}
          </span>
        </motion.div>
      ))}
    </div>
  );
}
