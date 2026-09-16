"use client";

import { LazyMotion, domAnimation, m } from "framer-motion";
import { ReactNode } from "react";

export function StaggerContainer({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <LazyMotion features={domAnimation}>
      <m.div
        initial="hidden"
        animate="show"
        variants={{
          hidden: {},
          show: {
            transition: {
              staggerChildren: 0.1,
            },
          },
        }}
        className={className}
      >
        {children}
      </m.div>
    </LazyMotion>
  );
}

export function FadeIn({
  children,
  className,
  delay = 0,
  direction = "up",
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  direction?: "up" | "down" | "left" | "right" | "none";
}) {
  const directions = {
    up: { y: 20 },
    down: { y: -20 },
    left: { x: 20 },
    right: { x: -20 },
    none: { x: 0, y: 0 },
  };

  return (
    <LazyMotion features={domAnimation}>
      <m.div
        variants={{
          hidden: { opacity: 0, ...directions[direction] },
          show: { opacity: 1, x: 0, y: 0, transition: { duration: 0.7, ease: "easeOut", delay } },
        }}
        className={className}
      >
        {children}
      </m.div>
    </LazyMotion>
  );
}

export function ScaleIn({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  return (
    <LazyMotion features={domAnimation}>
      <m.div
        variants={{
          hidden: { opacity: 0, scale: 0.95 },
          show: { opacity: 1, scale: 1, transition: { duration: 0.7, ease: "easeOut", delay } },
        }}
        className={className}
      >
        {children}
      </m.div>
    </LazyMotion>
  );
}
