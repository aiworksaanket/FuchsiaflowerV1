"use client";

import { ReactNode, useEffect, useState } from "react";

export function Presence({
  open,
  variant = "overlay",
  className = "",
  children,
}: {
  open: boolean;
  variant?: "overlay" | "inline";
  className?: string;
  children: (closing: boolean) => ReactNode;
}) {
  const [mounted, setMounted] = useState(open);
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      if (open) {
        setMounted(true);
        setClosing(false);
        return;
      }
      if (!mounted) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        setMounted(false);
        setClosing(false);
        return;
      }
      setClosing(true);
    });
    return () => cancelAnimationFrame(frame);
  }, [open, mounted]);

  useEffect(() => {
    if (!mounted || closing || variant !== "overlay") return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [mounted, closing, variant]);

  useEffect(() => {
    if (!closing || open) return;
    const timer = window.setTimeout(() => {
      setMounted(false);
      setClosing(false);
    }, 700);
    return () => window.clearTimeout(timer);
  }, [closing, open]);

  if (!mounted) return null;

  if (variant === "inline") {
    return (
      <div
        className="menu-panel"
        data-closed={closing ? "" : undefined}
        onTransitionEnd={(event) => {
          if (event.target !== event.currentTarget || event.propertyName !== "opacity" || open) return;
          setMounted(false);
          setClosing(false);
        }}
      >
        {children(closing)}
      </div>
    );
  }

  return (
    <div
      className={`overlay fixed inset-0 z-50 ${className}`}
      data-closed={closing ? "" : undefined}
      onTransitionEnd={(event) => {
        if (event.target !== event.currentTarget || event.propertyName !== "opacity" || open) return;
        setMounted(false);
        setClosing(false);
      }}
    >
      {children(closing)}
    </div>
  );
}
