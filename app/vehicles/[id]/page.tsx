export const dynamic = "force-dynamic";

import { createServerSupabaseClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { formatLKR, formatKm } from "@/lib/utils/formatters";
import Badge from "@/components/ui/Badge";
import ImageGallery from "@/components/vehicles/ImageGallery";
import CountdownTimer from "@/components/bidding/CountdownTimer";
import BidForm from "@/components/bidding/BidForm";
import LiveBidFeed from "@/components/bidding/LiveBidFeed";
import BidHistory from "@/components/bidding/BidHistory";
import WatchlistButton from "@/components/vehicles/WatchlistButton";
import type { Bid, Vehicle } from "@/lib/types";

interface Props {
  params: { id: string };
}

export default async function VehicleDetailPage({ params }: Props) {
  const supabase = createServerSupabaseClient();

  const { data: vehicle } = await supabase
    .from("vehicles")
    .select("*")
    .eq("id", params.id)
    .single();

  if (!vehicle) notFound();

  const v = vehicle as Vehicle;

  const { data: bids } = await supabase
    .from("bids")
    .select("*")
    .eq("vehicle_id", params.id)
    .order("amount", { ascending: false });

  const bidList = (bids || []) as Bid[];
  const currentBid = bidList[0]?.amount || v.starting_bid;

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const specs = [
    { label: "Make", value: v.make },
    { label: "Model", value: v.model },
    { label: "Year", value: v.year.toString() },
    { label: "Odometer", value: formatKm(v.odometer) },
    { label: "Condition", value: v.condition },
    { label: "VIN", value: v.vin, mono: true },
    { label: "Lot #", value: v.lot_number, mono: true },
    { label: "Location", value: v.location },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumb */}
      <nav className="text-sm text-muted mb-6 flex items-center gap-2">
        <a href="/vehicles" className="hover:text-accent transition">Vehicles</a>
        <span>/</span>
        <span className="text-white">{v.title}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Images + Specs */}
        <div className="lg:col-span-2 space-y-6">
          <ImageGallery
            images={v.images || []}
            primaryImage={v.primary_image_url}
            title={v.title}
          />

          {/* Title */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Badge
                variant={v.status as "live" | "upcoming" | "sold"}
                pulse={v.status === "live"}
              >
                {v.status}
              </Badge>
              <Badge variant={v.condition as "clean" | "salvage" | "flood" | "rebuilt"}>
                {v.condition}
              </Badge>
            </div>
            <h1 className="font-heading font-bold text-2xl sm:text-3xl text-white">
              {v.title}
            </h1>
            <p className="font-mono text-sm text-muted mt-1">
              Lot #{v.lot_number}
            </p>
          </div>

          {/* Specs Table */}
          <div className="bg-surface border border-border rounded-lg overflow-hidden">
            <h3 className="font-heading font-semibold text-white px-4 py-3 border-b border-border">
              Vehicle Details
            </h3>
            <div className="divide-y divide-border/50">
              {specs.map((spec) => (
                <div key={spec.label} className="flex items-center justify-between px-4 py-3">
                  <span className="text-sm text-muted">{spec.label}</span>
                  <span className={`text-sm text-white ${spec.mono ? "font-mono" : ""}`}>
                    {spec.value}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Damage Description */}
          {v.damage_description && (
            <div className="bg-surface border border-border rounded-lg p-4">
              <h3 className="font-heading font-semibold text-white mb-2">
                Damage Description
              </h3>
              <p className="text-sm text-muted leading-relaxed">
                {v.damage_description}
              </p>
            </div>
          )}

          {/* Bid History */}
          <div className="bg-surface border border-border rounded-lg overflow-hidden">
            <h3 className="font-heading font-semibold text-white px-4 py-3 border-b border-border">
              Bid History ({bidList.length} bids)
            </h3>
            {bidList.length > 0 ? (
              <BidHistory bids={bidList} />
            ) : (
              <div className="px-4 py-8 text-center text-muted text-sm">
                No bids yet
              </div>
            )}
          </div>
        </div>

        {/* Right Column - Bidding */}
        <div className="space-y-4">
          <div className="sticky top-24 space-y-4">
            {/* Auction Timer */}
            <div className="bg-surface border border-border rounded-lg p-5">
              <p className="text-xs text-muted uppercase tracking-wider mb-3">
                {v.status === "live" ? "Auction Ends In" : v.status === "upcoming" ? "Auction Starts In" : "Auction Ended"}
              </p>
              {(v.status === "live" || v.status === "upcoming") && (
                <CountdownTimer
                  auctionEnd={v.status === "live" ? v.auction_end : v.auction_start}
                />
              )}
            </div>

            {/* Current Bid */}
            <div className="bg-surface border border-border rounded-lg p-5">
              <div className="flex items-center justify-between mb-1">
                <p className="text-xs text-muted uppercase tracking-wider">Current Bid</p>
                <p className="text-xs text-muted">{bidList.length} bids</p>
              </div>
              <p className="font-mono font-bold text-3xl text-accent">
                {formatLKR(currentBid)}
              </p>
              {v.reserve_price && currentBid < v.reserve_price && (
                <p className="text-xs text-danger mt-1">Reserve not met</p>
              )}
            </div>

            {/* Bid Form */}
            {v.status === "live" && (
              <div className="bg-surface border border-border rounded-lg p-5">
                <h3 className="font-heading font-semibold text-white mb-3">Place Your Bid</h3>
                <BidForm
                  vehicleId={v.id}
                  currentBid={currentBid}
                  startingBid={v.starting_bid}
                  buyNowPrice={v.buy_now_price}
                  auctionEnd={v.auction_end}
                  status={v.status}
                  userId={user?.id}
                  createdBy={v.created_by}
                />
              </div>
            )}

            {/* Watchlist */}
            {user && (
              <div className="flex justify-center">
                <div className="flex items-center gap-2 text-muted text-sm">
                  <WatchlistButton vehicleId={v.id} userId={user.id} />
                  <span>Add to Watchlist</span>
                </div>
              </div>
            )}

            {/* Live Bid Feed */}
            {v.status === "live" && (
              <div className="bg-surface border border-border rounded-lg p-4">
                <h3 className="font-heading font-semibold text-white text-sm mb-3">
                  Live Bids
                </h3>
                <LiveBidFeed vehicleId={v.id} initialBids={bidList.slice(0, 10)} />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
