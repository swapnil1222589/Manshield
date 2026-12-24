"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import { useManShield } from "@/context/ManShieldContext";

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  interactive?: boolean;
  strong?: boolean;
  onClick?: () => void;
}

export function GlassCard({
  children,
  className,
  interactive = false,
  strong = false,
  onClick,
}: GlassCardProps) {
  const systemReduced = useReducedMotion();
  const { preferences } = useManShield();
  const reduceMotion = systemReduced || preferences.reducedMotion;

  const baseClass = cn(
    strong ? "ms-glass-strong" : "ms-glass-panel",
    "rounded-2xl transition-colors duration-200",
    interactive &&
      "cursor-pointer hover:border-blue-500/35 dark:hover:border-blue-400/35",
    className
  );

  if (!interactive || reduceMotion) {
    return (
      <div className={baseClass} onClick={onClick}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      className={baseClass}
      onClick={onClick}
      whileHover={{ y: -2, transition: { duration: 0.18, ease: "easeOut" } }}
      whileTap={{ scale: 0.992, transition: { duration: 0.1 } }}
    >
      {children}
    </motion.div>
  );
}
