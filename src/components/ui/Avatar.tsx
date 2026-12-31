import React from "react";
import { cn, getInitials } from "@/lib/utils";

export function Avatar({
  firstName,
  lastName,
  gradient = "from-violet-500 to-blue-500",
  size = "md",
  className,
}: {
  firstName: string;
  lastName: string;
  gradient?: string;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br font-semibold text-white shadow-xs select-none",
        gradient,
        size === "xs" && "h-6 w-6 text-[10px]",
        size === "sm" && "h-8 w-8 text-xs",
        size === "md" && "h-9.5 w-9.5 text-xs",
        size === "lg" && "h-12 w-12 text-sm",
        size === "xl" && "h-16 w-16 text-lg",
        className
      )}
    >
      {getInitials(firstName, lastName)}
    </div>
  );
}
