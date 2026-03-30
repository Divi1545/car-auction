export const dynamic = "force-dynamic";

import { createServerSupabaseClient } from "@/lib/supabase/server";
import VehicleGrid from "@/components/vehicles/VehicleGrid";
import VehicleFilters from "@/components/vehicles/VehicleFilters";
import { Suspense } from "react";

interface Props {
  searchParams: {
    make?: string;
    yearMin?: string;
    yearMax?: string;
    condition?: string;
    status?: string;
    location?: string;
    sort?: string;
    page?: string;
  };
}

export default async function VehiclesPage({ searchParams }: Props) {
  const supabase = createServerSupabaseClient();

  let query = supabase.from("vehicles").select("*", { count: "exact" });

  if (searchParams.make) {
    query = query.ilike("make", `%${searchParams.make}%`);
  }
  if (searchParams.yearMin) {
    query = query.gte("year", parseInt(searchParams.yearMin));
  }
  if (searchParams.yearMax) {
    query = query.lte("year", parseInt(searchParams.yearMax));
  }
  if (searchParams.condition) {
    const conditions = searchParams.condition.split(",");
    query = query.in("condition", conditions);
  }
  if (searchParams.status) {
    query = query.eq("status", searchParams.status);
  }
  if (searchParams.location) {
    query = query.ilike("location", `%${searchParams.location}%`);
  }

  const sort = searchParams.sort || "ending_soonest";
  switch (sort) {
    case "newest":
      query = query.order("created_at", { ascending: false });
      break;
    case "lowest_bid":
      query = query.order("starting_bid", { ascending: true });
      break;
    case "highest_bid":
      query = query.order("starting_bid", { ascending: false });
      break;
    default:
      query = query.order("auction_end", { ascending: true });
  }

  const page = parseInt(searchParams.page || "1");
  const perPage = 12;
  const from = (page - 1) * perPage;
  query = query.range(from, from + perPage - 1);

  const { data: vehicles, count } = await query;
  const totalPages = Math.ceil((count || 0) / perPage);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="font-heading font-bold text-3xl text-white mb-2">
        Browse Vehicles
      </h1>
      <p className="text-muted text-sm mb-8">
        {count || 0} vehicles available
      </p>

      <div className="flex gap-8">
        {/* Sidebar Filters */}
        <aside className="hidden lg:block w-64 flex-shrink-0">
          <div className="sticky top-24 bg-surface border border-border rounded-lg p-4">
            <Suspense fallback={<div className="text-muted text-sm">Loading filters...</div>}>
              <VehicleFilters />
            </Suspense>
          </div>
        </aside>

        {/* Main Content */}
        <div className="flex-1 space-y-6">
          {/* Sort Bar */}
          <div className="flex items-center justify-between">
            <div className="flex gap-2">
              {["live", "upcoming", "sold"].map((s) => (
                <a
                  key={s}
                  href={`/vehicles?status=${s}`}
                  className={`px-3 py-1.5 rounded text-xs font-medium border transition ${
                    searchParams.status === s
                      ? "bg-accent/20 border-accent text-accent"
                      : "bg-card border-border text-muted hover:text-white"
                  }`}
                >
                  {s.toUpperCase()}
                </a>
              ))}
            </div>
            <select
              defaultValue={sort}
              className="bg-card border border-border rounded px-3 py-1.5 text-xs text-muted focus:border-accent outline-none"
            >
              <option value="ending_soonest">Ending Soonest</option>
              <option value="newest">Newest First</option>
              <option value="lowest_bid">Lowest Bid</option>
              <option value="highest_bid">Highest Bid</option>
            </select>
          </div>

          <VehicleGrid vehicles={vehicles || []} />

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center gap-2 pt-6">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <a
                  key={p}
                  href={`/vehicles?page=${p}${searchParams.status ? `&status=${searchParams.status}` : ""}`}
                  className={`w-10 h-10 flex items-center justify-center rounded text-sm font-mono transition ${
                    p === page
                      ? "bg-accent text-white"
                      : "bg-card border border-border text-muted hover:text-white"
                  }`}
                >
                  {p}
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
