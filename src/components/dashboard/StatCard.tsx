import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";
import { LucideIcon, ArrowUpRight, ArrowDownRight } from "lucide-react";

export function StatCard({
  label,
  value,
  icon: Icon,
  trend,
  accent = "primary",
}: {
  label: string;
  value: string;
  icon?: LucideIcon;
  trend?: number;
  accent?: "primary" | "secondary" | "tertiary" | "error";
}) {
  const accentClasses: Record<string, string> = {
    primary: "text-primary bg-primary/10",
    secondary: "text-secondary bg-secondary/10",
    tertiary: "text-tertiary bg-tertiary/10",
    error: "text-error bg-error/10",
  };

  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-start justify-between">
        <p className="text-body-sm text-on-surface-variant">{label}</p>
        {Icon && (
          <div className={cn("rounded-md p-1.5", accentClasses[accent])}>
            <Icon className="h-4 w-4" />
          </div>
        )}
      </div>
      <p className="font-data text-headline-md text-on-surface">{value}</p>
      {trend !== undefined && (
        <div
          className={cn(
            "flex w-fit items-center gap-1 rounded-full px-2 py-0.5 text-body-sm",
            trend >= 0 ? "bg-secondary/10 text-secondary" : "bg-error/10 text-error"
          )}
        >
          {trend >= 0 ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
          {Math.abs(trend)}%
        </div>
      )}
    </Card>
  );
}
