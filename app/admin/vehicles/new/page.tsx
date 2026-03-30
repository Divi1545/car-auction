"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import VehicleForm from "@/components/admin/VehicleForm";

export default function NewVehiclePage() {
  const [userId, setUserId] = useState<string | null>(null);
  const supabase = createClient();

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) setUserId(user.id);
    });
  }, []);

  if (!userId) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <div className="animate-spin w-8 h-8 border-2 border-accent border-t-transparent rounded-full mx-auto" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="font-heading font-bold text-2xl text-white mb-2">
        Add New Vehicle
      </h1>
      <p className="text-muted text-sm mb-8">
        Create a new auction listing
      </p>
      <div className="bg-surface border border-border rounded-lg p-6">
        <VehicleForm userId={userId} />
      </div>
    </div>
  );
}
