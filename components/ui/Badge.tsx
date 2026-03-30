import { cn } from "@/lib/utils/cn";

const variants = {
  live: "bg-success/20 text-success border-success/30",
  upcoming: "bg-accent/20 text-accent border-accent/30",
  sold: "bg-muted/20 text-muted border-muted/30",
  cancelled: "bg-danger/20 text-danger border-danger/30",
  clean: "bg-success/20 text-success border-success/30",
  salvage: "bg-danger/20 text-danger border-danger/30",
  flood: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  rebuilt: "bg-accent-light/20 text-accent-light border-accent-light/30",
  default: "bg-muted/20 text-muted border-muted/30",
} as const;

interface BadgeProps {
  variant?: keyof typeof variants;
  children: React.ReactNode;
  pulse?: boolean;
  className?: string;
}

export default function Badge({ variant = "default", children, pulse, className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2 py-0.5 text-xs font-mono font-medium uppercase border rounded",
        variants[variant],
        className
      )}
    >
      {pulse && (
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-current opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-current" />
        </span>
      )}
      {children}
    </span>
  );
}
