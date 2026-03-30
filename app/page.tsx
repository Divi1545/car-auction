import Link from "next/link";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import VehicleGrid from "@/components/vehicles/VehicleGrid";
import Badge from "@/components/ui/Badge";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const supabase = createServerSupabaseClient();

  const { data: liveVehicles } = await supabase
    .from("vehicles")
    .select("*")
    .eq("status", "live")
    .order("auction_end", { ascending: true })
    .limit(8);

  const { data: upcomingVehicles } = await supabase
    .from("vehicles")
    .select("*")
    .eq("status", "upcoming")
    .order("auction_start", { ascending: true })
    .limit(4);

  const { count: totalVehicles } = await supabase
    .from("vehicles")
    .select("*", { count: "exact", head: true });

  const { count: liveCount } = await supabase
    .from("vehicles")
    .select("*", { count: "exact", head: true })
    .eq("status", "live");

  const { count: soldCount } = await supabase
    .from("vehicles")
    .select("*", { count: "exact", head: true })
    .eq("status", "sold");

  const { count: userCount } = await supabase
    .from("profiles")
    .select("*", { count: "exact", head: true });

  const categories = [
    { name: "Cars", icon: "🚗", query: "make=Toyota" },
    { name: "SUVs", icon: "🚙", query: "make=Mitsubishi" },
    { name: "Vans", icon: "🚐", query: "make=Nissan" },
    { name: "Trucks", icon: "🚛", query: "condition=clean" },
    { name: "Motorcycles", icon: "🏍️", query: "make=Honda" },
  ];

  return (
    <div>
      {/* Hero */}
      <section className="relative bg-surface border-b border-border overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-accent/5 to-transparent" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 relative">
          <Badge variant="live" pulse className="mb-4">
            Live Auctions Now
          </Badge>
          <h1 className="font-heading font-bold text-4xl sm:text-5xl lg:text-6xl text-white mb-4 leading-tight">
            Sri Lanka&apos;s #1
            <br />
            <span className="text-accent">Vehicle Auction</span> Platform
          </h1>
          <p className="text-muted text-lg max-w-xl mb-8">
            Browse thousands of vehicles. Place bids in real-time.
            Win at the best prices. Cars, SUVs, vans, trucks — all at auction value.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 max-w-xl">
            <div className="relative flex-1">
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                placeholder="Search by make, model, or lot number..."
                className="w-full bg-card border border-border rounded-lg pl-10 pr-4 py-3 text-white placeholder:text-muted/60 focus:border-accent focus:outline-none transition"
              />
            </div>
            <Link
              href="/vehicles"
              className="bg-accent hover:bg-accent/90 text-white font-heading font-semibold px-6 py-3 rounded-lg transition text-center"
            >
              Browse All
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-card border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-border">
            {[
              { label: "Total Vehicles", value: totalVehicles || 0 },
              { label: "Live Auctions", value: liveCount || 0 },
              { label: "Vehicles Sold", value: soldCount || 0 },
              { label: "Registered Users", value: userCount || 0 },
            ].map((stat) => (
              <div key={stat.label} className="py-6 px-4 text-center">
                <p className="font-mono font-bold text-2xl text-accent">
                  {stat.value.toLocaleString()}
                </p>
                <p className="text-xs text-muted mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex gap-3 overflow-x-auto pb-2">
          {categories.map((cat) => (
            <Link
              key={cat.name}
              href={`/vehicles?${cat.query}`}
              className="flex-shrink-0 flex items-center gap-2 bg-card border border-border hover:border-accent/40 rounded-lg px-5 py-3 text-sm text-muted hover:text-white transition"
            >
              <span className="text-lg">{cat.icon}</span>
              {cat.name}
            </Link>
          ))}
        </div>
      </section>

      {/* Live Auctions */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <h2 className="font-heading font-bold text-2xl text-white">
              Live Auctions
            </h2>
            <Badge variant="live" pulse>
              {liveCount || 0} Active
            </Badge>
          </div>
          <Link href="/vehicles?status=live" className="text-sm text-accent hover:text-accent-light transition">
            View all →
          </Link>
        </div>
        <VehicleGrid vehicles={liveVehicles || []} />
      </section>

      {/* Upcoming */}
      {upcomingVehicles && upcomingVehicles.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-heading font-bold text-2xl text-white">
              Upcoming Auctions
            </h2>
            <Link href="/vehicles?status=upcoming" className="text-sm text-accent hover:text-accent-light transition">
              View all →
            </Link>
          </div>
          <VehicleGrid vehicles={upcomingVehicles} />
        </section>
      )}
    </div>
  );
}
