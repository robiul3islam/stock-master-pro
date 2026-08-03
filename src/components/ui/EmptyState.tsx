import { LucideIcon } from "lucide-react";
import { ReactNode } from "react";

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-outline-variant py-16 text-center">
      <div className="rounded-full bg-surface-container-high p-3">
        <Icon className="h-6 w-6 text-on-surface-variant" />
      </div>
      <div>
        <p className="text-body-lg font-geist text-on-surface">{title}</p>
        <p className="mx-auto mt-1 max-w-sm text-body-sm text-on-surface-variant">{description}</p>
      </div>
      {action}
    </div>
  );
}
