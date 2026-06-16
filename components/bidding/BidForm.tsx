"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { formatLKR } from "@/lib/utils/formatters";
import Button from "@/components/ui/Button";

const MIN_INCREMENT = 5000;

interface BidFormProps {
  vehicleId: string;
  currentBid: number;
  startingBid: number;
  buyNowPrice: number | null;
  auctionEnd: string;
  status: string;
  userId?: string;
  createdBy: string;
}

export default function BidForm({
  vehicleId,
  currentBid,
  startingBid,
  buyNowPrice,
  auctionEnd,
  status,
  userId,
  createdBy,
}: BidFormProps) {
  const minimumBid = currentBid > 0 ? currentBid + MIN_INCREMENT : startingBid;
  const [amount, setAmount] = useState(minimumBid.toString());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const supabase = createClient();

  const handleBid = async () => {
    setError("");
    setSuccess("");

    if (!userId) {
      setError("Please login to place a bid");
      return;
    }

    if (userId === createdBy) {
      setError("You cannot bid on your own listing");
      return;
    }

    const bidAmount = parseFloat(amount);
    if (isNaN(bidAmount) || bidAmount < minimumBid) {
      setError(`Minimum bid is ${formatLKR(minimumBid)}`);
      return;
    }

    if (status !== "live") {
      setError("This auction is not currently live");
      return;
    }

    if (new Date(auctionEnd).getTime() < Date.now()) {
      setError("This auction has ended");
      return;
    }

    setLoading(true);
    try {
      // Reset previous winning bids
      await supabase
        .from("bids")
        .update({ is_winning: false })
        .eq("vehicle_id", vehicleId)
        .eq("is_winning", true);

      // Place new bid
      const { error: bidError } = await supabase.from("bids").insert({
        vehicle_id: vehicleId,
        bidder_id: userId,
        amount: bidAmount,
        is_winning: true,
      });

      if (bidError) throw bidError;

      fetch("/api/authority13/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventType: "bid_placed",
          payload: { vehicleId, bidderId: userId, amount: bidAmount, isWinning: true },
        }),
      }).catch((err) => console.error("Authority13 bid event failed", err));

      // Auto-extend: if bid within last 2 minutes, extend by 2 minutes
      const timeLeft = new Date(auctionEnd).getTime() - Date.now();
      if (timeLeft < 120000) {
        const newEnd = new Date(Date.now() + 120000).toISOString();
        await supabase
          .from("vehicles")
          .update({ auction_end: newEnd })
          .eq("id", vehicleId);
      }

      setSuccess(`Bid of ${formatLKR(bidAmount)} placed!`);
      setAmount((bidAmount + MIN_INCREMENT).toString());
    } catch {
      setError("Failed to place bid. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleBuyNow = async () => {
    if (!userId || !buyNowPrice) return;
    setLoading(true);
    try {
      await supabase
        .from("bids")
        .update({ is_winning: false })
        .eq("vehicle_id", vehicleId)
        .eq("is_winning", true);

      await supabase.from("bids").insert({
        vehicle_id: vehicleId,
        bidder_id: userId,
        amount: buyNowPrice,
        is_winning: true,
      });

      await supabase
        .from("vehicles")
        .update({ status: "sold", auction_end: new Date().toISOString() })
        .eq("id", vehicleId);

      fetch("/api/authority13/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventType: "auction_ended",
          payload: { vehicleId, bidderId: userId, amount: buyNowPrice, source: "buy_now" },
        }),
      }).catch((err) => console.error("Authority13 auction event failed", err));

      setSuccess("Congratulations! You won this vehicle with Buy Now!");
    } catch {
      setError("Buy now failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const isEnded = status !== "live" || new Date(auctionEnd).getTime() < Date.now();

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted text-sm">LKR</span>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full bg-card border border-border rounded pl-12 pr-3 py-2.5 text-white font-mono font-bold focus:outline-none focus:border-accent transition"
            disabled={isEnded || !userId}
            min={minimumBid}
            step={MIN_INCREMENT}
          />
        </div>
        <Button
          onClick={handleBid}
          loading={loading}
          disabled={isEnded || !userId}
          size="lg"
        >
          Place Bid
        </Button>
      </div>

      <p className="text-xs text-muted">
        Minimum bid: {formatLKR(minimumBid)} (increment: {formatLKR(MIN_INCREMENT)})
      </p>

      {buyNowPrice && !isEnded && (
        <Button
          variant="secondary"
          className="w-full border-accent/50 text-accent hover:bg-accent/10"
          onClick={handleBuyNow}
          disabled={!userId}
          loading={loading}
        >
          Buy Now — {formatLKR(buyNowPrice)}
        </Button>
      )}

      {error && (
        <div className="bg-danger/10 border border-danger/30 rounded px-3 py-2 text-sm text-danger">
          {error}
        </div>
      )}
      {success && (
        <div className="bg-success/10 border border-success/30 rounded px-3 py-2 text-sm text-success">
          {success}
        </div>
      )}
    </div>
  );
}
