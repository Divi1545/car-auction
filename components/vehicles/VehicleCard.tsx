"use client";

import Link from "next/link";
import Image from "next/image";
import Badge from "@/components/ui/Badge";
import CountdownTimer from "@/components/bidding/CountdownTimer";
import { formatLKR } from "@/lib/utils/formatters";
import type { Vehicle } from "@/lib/types";
import WatchlistButton from "./WatchlistButton";

interface VehicleCardProps {
  vehicle: Vehicle;
  userId?: string;
}

export default function VehicleCard({ vehicle, userId }: VehicleCardProps) {
  const currentBid = vehicle.current_bid || vehicle.starting_bid;

  return (
    <Link href={`/vehicles/${vehicle.id}`}>
      <div className="group bg-card border border-border rounded-lg overflow-hidden hover:border-accent/40 transition-all card-glow">
        <div className="relative aspect-video bg-surface">
          {vehicle.primary_image_url ? (
            <Image
              src={vehicle.primary_image_url}
              alt={vehicle.title}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-muted">
              <svg className="w-12 h-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
          )}

          <div className="absolute top-2 left-2 flex gap-1.5">
            <Badge variant={vehicle.condition}>{vehicle.condition}</Badge>
          </div>

          <div className="absolute top-2 right-2 flex items-center gap-1.5">
            <Badge
              variant={vehicle.status as "live" | "upcoming" | "sold"}
              pulse={vehicle.status === "live"}
            >
              {vehicle.status}
            </Badge>
          </div>

          {userId && (
            <div className="absolute bottom-2 right-2" onClick={(e) => e.preventDefault()}>
              <WatchlistButton vehicleId={vehicle.id} userId={userId} />
            </div>
          )}
        </div>

        <div className="p-4 space-y-2">
          <p className="font-mono text-xs text-muted">{vehicle.lot_number}</p>
          <h3 className="font-heading font-semibold text-white text-sm leading-tight line-clamp-1">
            {vehicle.title}
          </h3>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-muted">Current Bid</p>
              <p className="font-mono font-bold text-accent text-lg">
                {formatLKR(currentBid)}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-muted">
                {vehicle.bid_count || 0} bids
              </p>
            </div>
          </div>

          {vehicle.status === "live" && (
            <div className="pt-1">
              <CountdownTimer auctionEnd={vehicle.auction_end} compact />
            </div>
          )}

          {vehicle.status === "upcoming" && (
            <p className="text-xs text-muted font-mono">
              Starts {new Date(vehicle.auction_start).toLocaleDateString()}
            </p>
          )}
        </div>
      </div>
    </Link>
  );
}
