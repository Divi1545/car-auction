"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { formatLKR } from "@/lib/utils/formatters";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import type { Profile, Bid, Vehicle, WatchlistItem } from "@/lib/types";
import Link from "next/link";

type Tab = "bids" | "won" | "watchlist" | "profile";

export default function DashboardPage() {
  const [tab, setTab] = useState<Tab>("bids");
  const [profile, setProfile] = useState<Profile | null>(null);
  const [activeBids, setActiveBids] = useState<(Bid & { vehicles: Vehicle })[]>([]);
  const [wonAuctions, setWonAuctions] = useState<(Bid & { vehicles: Vehicle })[]>([]);
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data: profileData } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();
    if (profileData) setProfile(profileData as Profile);

    const { data: bidsData } = await supabase
      .from("bids")
      .select("*, vehicles(*)")
      .eq("bidder_id", user.id)
      .order("created_at", { ascending: false });

    if (bidsData) {
      const active = bidsData.filter(
        (b: any) => b.vehicles?.status === "live"
      );
      const won = bidsData.filter(
        (b: any) => b.vehicles?.status === "sold" && b.is_winning
      );
      setActiveBids(active as any);
      setWonAuctions(won as any);
    }

    const { data: watchData } = await supabase
      .from("watchlist")
      .select("*, vehicles(*)")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });
    if (watchData) setWatchlist(watchData as any);

    setLoading(false);
  };

  const updateProfile = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!profile) return;
    const formData = new FormData(e.currentTarget);
    await supabase
      .from("profiles")
      .update({
        full_name: formData.get("full_name") as string,
        phone: formData.get("phone") as string,
      })
      .eq("id", profile.id);
    loadData();
  };

  const tabs: { key: Tab; label: string; count?: number }[] = [
    { key: "bids", label: "Active Bids", count: activeBids.length },
    { key: "won", label: "Won Auctions", count: wonAuctions.length },
    { key: "watchlist", label: "Watchlist", count: watchlist.length },
    { key: "profile", label: "Profile" },
  ];

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-16 text-center">
        <div className="animate-spin w-8 h-8 border-2 border-accent border-t-transparent rounded-full mx-auto" />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-heading font-bold text-2xl text-white">Dashboard</h1>
          <p className="text-muted text-sm">
            Welcome back, {profile?.full_name || "User"}
          </p>
        </div>
        <Badge variant={profile?.role === "dealer" ? "upcoming" : "live"}>
          {profile?.role || "buyer"}
        </Badge>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-surface border border-border rounded-lg p-1 mb-8 overflow-x-auto">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`flex items-center gap-2 px-4 py-2 rounded text-sm font-medium whitespace-nowrap transition ${
              tab === t.key
                ? "bg-accent text-white"
                : "text-muted hover:text-white"
            }`}
          >
            {t.label}
            {t.count !== undefined && (
              <span className={`text-xs px-1.5 py-0.5 rounded ${
                tab === t.key ? "bg-white/20" : "bg-card"
              }`}>
                {t.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {tab === "bids" && (
        <div className="space-y-3">
          {activeBids.length === 0 ? (
            <EmptyState message="No active bids" />
          ) : (
            activeBids.map((bid: any) => (
              <Link key={bid.id} href={`/vehicles/${bid.vehicle_id}`}>
                <div className="bg-surface border border-border rounded-lg p-4 flex items-center justify-between hover:border-accent/40 transition">
                  <div>
                    <p className="font-heading font-semibold text-white text-sm">
                      {bid.vehicles?.title}
                    </p>
                    <p className="font-mono text-xs text-muted mt-1">
                      Your bid: {formatLKR(bid.amount)}
                    </p>
                  </div>
                  <Badge variant={bid.is_winning ? "live" : "cancelled"}>
                    {bid.is_winning ? "WINNING" : "OUTBID"}
                  </Badge>
                </div>
              </Link>
            ))
          )}
        </div>
      )}

      {tab === "won" && (
        <div className="space-y-3">
          {wonAuctions.length === 0 ? (
            <EmptyState message="No won auctions yet" />
          ) : (
            wonAuctions.map((bid: any) => (
              <Link key={bid.id} href={`/vehicles/${bid.vehicle_id}`}>
                <div className="bg-surface border border-border rounded-lg p-4 flex items-center justify-between">
                  <div>
                    <p className="font-heading font-semibold text-white text-sm">
                      {bid.vehicles?.title}
                    </p>
                    <p className="font-mono text-xs text-success mt-1">
                      Won at {formatLKR(bid.amount)}
                    </p>
                  </div>
                  <Badge variant="sold">WON</Badge>
                </div>
              </Link>
            ))
          )}
        </div>
      )}

      {tab === "watchlist" && (
        <div className="space-y-3">
          {watchlist.length === 0 ? (
            <EmptyState message="Your watchlist is empty" />
          ) : (
            watchlist.map((item: any) => (
              <Link key={item.id} href={`/vehicles/${item.vehicle_id}`}>
                <div className="bg-surface border border-border rounded-lg p-4 flex items-center justify-between hover:border-accent/40 transition">
                  <div>
                    <p className="font-heading font-semibold text-white text-sm">
                      {item.vehicles?.title}
                    </p>
                    <p className="font-mono text-xs text-muted mt-1">
                      {formatLKR(item.vehicles?.starting_bid || 0)}
                    </p>
                  </div>
                  <Badge variant={(item.vehicles?.status || "upcoming") as any}>
                    {item.vehicles?.status || "unknown"}
                  </Badge>
                </div>
              </Link>
            ))
          )}
        </div>
      )}

      {tab === "profile" && profile && (
        <form onSubmit={updateProfile} className="bg-surface border border-border rounded-lg p-6 max-w-lg space-y-4">
          <Input label="Full Name" name="full_name" defaultValue={profile.full_name} />
          <Input label="Phone" name="phone" defaultValue={profile.phone} />
          <Input label="Role" value={profile.role} disabled />
          <Button type="submit">Save Changes</Button>
        </form>
      )}
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="bg-surface border border-border rounded-lg p-12 text-center">
      <p className="text-muted font-heading">{message}</p>
      <Link href="/vehicles" className="text-accent text-sm mt-2 inline-block hover:text-accent-light transition">
        Browse vehicles →
      </Link>
    </div>
  );
}
