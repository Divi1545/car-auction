"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

interface WatchlistButtonProps {
  vehicleId: string;
  userId: string;
}

export default function WatchlistButton({ vehicleId, userId }: WatchlistButtonProps) {
  const [watching, setWatching] = useState(false);
  const [loading, setLoading] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    supabase
      .from("watchlist")
      .select("id")
      .eq("user_id", userId)
      .eq("vehicle_id", vehicleId)
      .maybeSingle()
      .then(({ data }) => {
        if (data) setWatching(true);
      });
  }, [vehicleId, userId, supabase]);

  const toggle = async () => {
    setLoading(true);
    if (watching) {
      await supabase
        .from("watchlist")
        .delete()
        .eq("user_id", userId)
        .eq("vehicle_id", vehicleId);
      setWatching(false);
    } else {
      await supabase.from("watchlist").insert({
        user_id: userId,
        vehicle_id: vehicleId,
      });
      setWatching(true);
    }
    setLoading(false);
  };

  return (
    <button
      onClick={toggle}
      disabled={loading}
      className="w-8 h-8 rounded-full bg-black/60 backdrop-blur flex items-center justify-center hover:bg-accent/20 transition"
      aria-label={watching ? "Remove from watchlist" : "Add to watchlist"}
    >
      <svg
        className={`w-4 h-4 ${watching ? "text-danger fill-danger" : "text-white"}`}
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2}
        fill={watching ? "currentColor" : "none"}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
        />
      </svg>
    </button>
  );
}
