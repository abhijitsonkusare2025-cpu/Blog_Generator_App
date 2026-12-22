import { STATUS_LABELS, type BlogStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const STYLES: Record<BlogStatus, string> = {
  draft: "bg-muted text-muted-foreground",
  in_review: "bg-warning/15 text-warning",
  approved: "bg-primary/15 text-primary",
  rejected: "bg-danger/15 text-danger",
  published: "bg-success/15 text-success",
};

export function StatusBadge({ status, className }: { status: BlogStatus; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold",
        STYLES[status],
        className,
      )}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}
