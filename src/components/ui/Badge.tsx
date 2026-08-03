import { cn } from "@/lib/utils";
import { HTMLAttributes } from "react";

type Variant = "default" | "success" | "warning" | "error" | "outline";

const VARIANTS: Record<Variant, string> = {
  default: "bg-primary/15 text-primary border border-primary/30",
  success: "bg-secondary/15 text-secondary border border-secondary/30",
  warning: "bg-tertiary/15 text-tertiary border border-tertiary/30",
  error: "bg-error/15 text-error border border-error/30",
  outline: "bg-transparent text-on-surface-variant border border-outline-variant",
};

export function Badge({
  variant = "default",
  className,
  ...props
}: HTMLAttributes<HTMLSpanElement> & { variant?: Variant }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-label-md font-geist",
        VARIANTS[variant],
        className
      )}
      {...props}
    />
  );
}
