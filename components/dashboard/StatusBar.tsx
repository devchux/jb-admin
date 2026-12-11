import { cn } from "@/lib/utils";

type StatusBarProps = {
  segments: { label: string; color: string; width: number }[];
};

export default function StatusBar({ segments }: StatusBarProps) {
  return (
    <div aria-hidden="true" className="flex h-2 overflow-hidden rounded-full bg-muted">
      {segments.map(({ label, color, width }) => (
        <div key={label} className={cn("transition-all", color)} style={{ width: `${width}%` }} />
      ))}
    </div>
  );
}
