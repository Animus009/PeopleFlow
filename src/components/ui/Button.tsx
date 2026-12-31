import React from "react";
import { cn } from "@/lib/utils";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger" | "soft" | "light";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
}

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  className,
  children,
  disabled,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/40 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer whitespace-nowrap",
        size === "sm" && "h-8 px-3 text-xs",
        size === "md" && "h-9.5 px-4 text-sm",
        size === "lg" && "h-11 px-5 text-sm",
        variant === "primary" &&
          "bg-gradient-to-r from-violet-600 via-indigo-600 to-blue-600 text-white shadow-sm shadow-indigo-500/25 hover:from-violet-700 hover:to-blue-700 active:scale-[0.99]",
        variant === "secondary" &&
          "border border-slate-200 bg-white text-slate-700 shadow-2xs hover:bg-slate-50 hover:border-slate-300",
        variant === "soft" &&
          "bg-violet-50 text-violet-700 hover:bg-violet-100 border border-violet-100",
        variant === "light" &&
          "bg-white text-indigo-950 font-semibold shadow-lg shadow-slate-950/20 hover:bg-indigo-50 active:scale-[0.99]",
        variant === "ghost" && "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
        variant === "danger" &&
          "bg-rose-600 text-white shadow-sm shadow-rose-500/20 hover:bg-rose-700",
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}
