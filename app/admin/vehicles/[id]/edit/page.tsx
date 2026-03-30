"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import VehicleForm from "@/components/admin/VehicleForm";
import type { Vehicle } from "@/lib/types";

export default function EditVehiclePage() {
  const { id } = useParams();
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) setUserId(user.id);

      const { data } = await supabase
        .from("vehicles")
        .select("*")
        .eq("id", id)
        .single();
      if (data) setVehicle(data as Vehicle);
      setLoading(false);
    };
    load();
  }, [id]);

  if (loading || !userId) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <div className="animate-spin w-8 h-8 border-2 border-accent border-t-transparent rounded-full mx-auto" />
      </div>
    );
  }

  if (!vehicle) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center text-muted">
        Vehicle not found
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="font-heading font-bold text-2xl text-white mb-2">
        Edit Vehicle
      </h1>
      <p className="text-muted text-sm mb-8">
        Update listing for {vehicle.title}
      </p>
      <div className="bg-surface border border-border rounded-lg p-6">
        <VehicleForm vehicle={vehicle} userId={userId} />
      </div>
    </div>
  );
}
