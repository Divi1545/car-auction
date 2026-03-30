"use client";

import { useEffect, useState } from "react";
import { getTimeRemaining } from "@/lib/utils/formatters";
import { cn } from "@/lib/utils/cn";

interface CountdownTimerProps {
  auctionEnd: string;
  onExpire?: () => void;
  compact?: boolean;
}

export default function CountdownTimer({ auctionEnd, onExpire, compact }: CountdownTimerProps) {
  const [time, setTime] = useState(getTimeRemaining(auctionEnd));

  useEffect(() => {
    const interval = setInterval(() => {
      const remaining = getTimeRemaining(auctionEnd);
      setTime(remaining);
      if (remaining.total <= 0) {
        clearInterval(interval);
        onExpire?.();
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [auctionEnd, onExpire]);

  if (time.total <= 0) {
    return (
      <span className="font-mono text-danger font-bold text-sm">AUCTION ENDED</span>
    );
  }

  const urgency =
    time.total > 3600000
      ? "text-success"
      : time.total > 300000
      ? "text-accent-light"
      : time.total > 60000
      ? "text-danger"
      : "text-danger animate-pulse-fast";

  const pad = (n: number) => n.toString().padStart(2, "0");

  if (compact) {
    return (
      <span className={cn("font-mono text-sm font-medium", urgency)}>
        {time.days > 0 && `${time.days}d `}
        {pad(time.hours)}:{pad(time.minutes)}:{pad(time.seconds)}
      </span>
    );
  }

  return (
    <div className="flex gap-2">
      {time.days > 0 && (
        <TimeBlock value={time.days} label="Days" className={urgency} />
      )}
      <TimeBlock value={time.hours} label="Hrs" className={urgency} />
      <TimeBlock value={time.minutes} label="Min" className={urgency} />
      <TimeBlock value={time.seconds} label="Sec" className={urgency} />
    </div>
  );
}

function TimeBlock({ value, label, className }: { value: number; label: string; className: string }) {
  return (
    <div className="flex flex-col items-center">
      <span className={cn("font-mono text-xl font-bold", className)}>
        {value.toString().padStart(2, "0")}
      </span>
      <span className="text-[10px] text-muted uppercase tracking-wider">{label}</span>
    </div>
  );
}
