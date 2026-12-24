import React from "react";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  className?: string;
  size?: number;
}

/** Original ManShield geometric emblem (shield + protective prism). */
export function BrandLogo({ className, size = 24 }: BrandLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("shrink-0", className)}
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id="ms-shield-grad"
          x1="4"
          y1="3"
          x2="28"
          y2="29"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#2563EB" />
          <stop offset="65%" stopColor="#3B82F6" />
          <stop offset="100%" stopColor="#14B8A6" />
        </linearGradient>
      </defs>
      <path
        d="M16 2.75L5.5 7.25V15.35C5.5 21.95 9.95 27.65 16 29.25C22.05 27.65 26.5 21.95 26.5 15.35V7.25L16 2.75Z"
        fill="url(#ms-shield-grad)"
      />
      <path
        d="M16 6.4L9 9.45V15.25C9 20.02 11.98 24.18 16 25.55V6.4Z"
        fill="white"
        fillOpacity="0.18"
      />
      <path
        d="M12.2 15.8L15 18.6L20.3 12.9"
        stroke="white"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
