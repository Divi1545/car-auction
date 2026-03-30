"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { formatLKR } from "@/lib/utils/formatters";
import AdminStats from "@/components/admin/AdminStats";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Link from "next/link";
import type { Vehicle, Profile } from "@/lib/types";

type AdminTab = "listings" | "users";

export default function AdminPage() {
  const [tab, setTab] = useState<AdminTab>("listings");
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [users, setUsers] = useState<Profile[]>([]);
  const [stats, setStats] = useState({ total: 0, live: 0, bidsToday: 0, users: 0 });
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [vehicleRes, usersRes, liveRes, bidsRes] = await Promise.all([
      supabase.from("vehicles").select("*").order("created_at", { ascending: false }).limit(20),
      supabase.from("profiles").select("*").order("created_at", { ascending: false }),
      supabase.from("vehicles").select("*", { count: "exact", head: true }).eq("status", "live"),
      supabase.from("bids").select("*", { count: "exact", head: true }).gte("created_at", new Date().toISOString().split("T")[0]),
    ]);

    setVehicles((vehicleRes.data || []) as Vehicle[]);
    setUsers((usersRes.data || []) as Profile[]);
    setStats({
      total: vehicleRes.data?.length || 0,
      live: liveRes.count || 0,
      bidsToday: bidsRes.count || 0,
      users: usersRes.data?.length || 0,
    });
    setLoading(false);
  };

  const deleteVehicle = async (id: string) => {
    if (!confirm("Are you sure you want to delete this listing?")) return;
    await supabase.from("vehicles").delete().eq("id", id);
    setVehicles((prev) => prev.filter((v) => v.id !== id));
  };

  const toggleVerify = async (userId: string, current: boolean) => {
    await supabase.from("profiles").update({ is_verified: !current }).eq("id", userId);
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, is_verified: !current } : u))
    );
  };

  const changeRole = async (userId: string, role: string) => {
    await supabase.from("profiles").update({ role }).eq("id", userId);
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, role: role as any } : u))
    );
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-16 text-center">
        <div className="animate-spin w-8 h-8 border-2 border-accent border-t-transparent rounded-full mx-auto" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-heading font-bold text-2xl text-white">Admin Dashboard</h1>
          <p className="text-muted text-sm">Manage your platform</p>
        </div>
        <Link href="/admin/vehicles/new">
          <Button>+ Add Vehicle</Button>
        </Link>
      </div>

      <AdminStats
        totalListings={stats.total}
        liveAuctions={stats.live}
        totalBidsToday={stats.bidsToday}
        totalUsers={stats.users}
      />

      {/* Tabs */}
      <div className="flex gap-1 bg-surface border border-border rounded-lg p-1 my-8">
        {(["listings", "users"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 rounded text-sm font-medium transition ${
              tab === t ? "bg-accent text-white" : "text-muted hover:text-white"
            }`}
          >
            {t === "listings" ? "Vehicle Listings" : "User Management"}
          </button>
        ))}
      </div>

      {tab === "listings" && (
        <div className="bg-surface border border-border rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-muted">
                  <th className="text-left py-3 px-4 font-medium">Vehicle</th>
                  <th className="text-left py-3 px-4 font-medium">Lot #</th>
                  <th className="text-left py-3 px-4 font-medium">Status</th>
                  <th className="text-right py-3 px-4 font-medium">Starting Bid</th>
                  <th className="text-right py-3 px-4 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {vehicles.map((v) => (
                  <tr key={v.id} className="border-b border-border/50 hover:bg-card/50 transition">
                    <td className="py-3 px-4">
                      <p className="text-white font-medium">{v.title}</p>
                      <p className="text-xs text-muted">{v.make} {v.model} {v.year}</p>
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-muted">{v.lot_number}</td>
                    <td className="py-3 px-4">
                      <Badge variant={v.status as any} pulse={v.status === "live"}>
                        {v.status}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-white">{formatLKR(v.starting_bid)}</td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex justify-end gap-2">
                        <Link href={`/admin/vehicles/${v.id}/edit`}>
                          <Button variant="ghost" size="sm">Edit</Button>
                        </Link>
                        <Button variant="danger" size="sm" onClick={() => deleteVehicle(v.id)}>
                          Delete
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "users" && (
        <div className="bg-surface border border-border rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-muted">
                  <th className="text-left py-3 px-4 font-medium">Name</th>
                  <th className="text-left py-3 px-4 font-medium">Role</th>
                  <th className="text-left py-3 px-4 font-medium">Verified</th>
                  <th className="text-left py-3 px-4 font-medium">Joined</th>
                  <th className="text-right py-3 px-4 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-b border-border/50 hover:bg-card/50 transition">
                    <td className="py-3 px-4">
                      <p className="text-white font-medium">{u.full_name}</p>
                      <p className="text-xs text-muted">{u.phone}</p>
                    </td>
                    <td className="py-3 px-4">
                      <select
                        value={u.role}
                        onChange={(e) => changeRole(u.id, e.target.value)}
                        className="bg-card border border-border rounded px-2 py-1 text-xs text-white outline-none"
                      >
                        <option value="buyer">Buyer</option>
                        <option value="dealer">Dealer</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                    <td className="py-3 px-4">
                      <Badge variant={u.is_verified ? "live" : "cancelled"}>
                        {u.is_verified ? "Verified" : "Unverified"}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 text-xs text-muted">
                      {new Date(u.created_at).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => toggleVerify(u.id, u.is_verified)}
                      >
                        {u.is_verified ? "Unverify" : "Verify"}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
