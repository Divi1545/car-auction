"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { formatLKR, timeAgo } from "@/lib/utils/formatters";
import type { Bid } from "@/lib/types";

interface LiveBidFeedProps {
  vehicleId: string;
  initialBids: Bid[];
}

export default function LiveBidFeed({ vehicleId, initialBids }: LiveBidFeedProps) {
  const [bids, setBids] = useState<Bid[]>(initialBids);
  const supabase = createClient();

  useEffect(() => {
    const channel = supabase
      .channel(`bids-${vehicleId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "bids",
          filter: `vehicle_id=eq.${vehicleId}`,
        },
        (payload) => {
          const newBid = payload.new as Bid;
          setBids((prev) => [newBid, ...prev]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [vehicleId, supabase]);

  const anonymize = (id: string) => `***${id.slice(-3)}`;

  if (bids.length === 0) {
    return (
      <div className="text-center text-muted text-sm py-6">
        No bids yet. Be the first!
      </div>
    );
  }

  return (
    <div className="max-h-64 overflow-y-auto space-y-1">
      {bids.map((bid, i) => (
        <div
          key={bid.id || i}
          className={`flex items-center justify-between px-3 py-2 rounded text-sm ${
            i === 0
              ? "bg-accent/10 border border-accent/20"
              : "bg-card/50"
          }`}
        >
          <div className="flex items-center gap-2">
            {i === 0 && (
              <span className="w-2 h-2 bg-accent rounded-full" />
            )}
            <span className="text-muted font-mono text-xs">
              Bidder #{anonymize(bid.bidder_id)}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-mono font-bold text-white">
              {formatLKR(bid.amount)}
            </span>
            <span className="text-xs text-muted">{timeAgo(bid.created_at)}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
