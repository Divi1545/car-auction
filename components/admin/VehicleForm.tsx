"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { getLotNumber } from "@/lib/utils/formatters";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import type { Vehicle } from "@/lib/types";

interface VehicleFormProps {
  vehicle?: Vehicle;
  userId: string;
}

const MAKES = [
  "Toyota", "Honda", "Nissan", "Suzuki", "Mitsubishi", "BMW", "Mercedes-Benz",
  "Audi", "Hyundai", "Kia", "Mazda", "Subaru", "Volkswagen", "Ford", "Chevrolet",
];

export default function VehicleForm({ vehicle, userId }: VehicleFormProps) {
  const isEdit = !!vehicle;
  const router = useRouter();
  const supabase = createClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>(vehicle?.images || []);
  const [primaryIndex, setPrimaryIndex] = useState(0);

  const [form, setForm] = useState({
    title: vehicle?.title || "",
    make: vehicle?.make || "Toyota",
    model: vehicle?.model || "",
    year: vehicle?.year?.toString() || new Date().getFullYear().toString(),
    odometer: vehicle?.odometer?.toString() || "",
    condition: vehicle?.condition || "clean",
    damage_description: vehicle?.damage_description || "",
    vin: vehicle?.vin || "",
    lot_number: vehicle?.lot_number || getLotNumber(),
    location: vehicle?.location || "",
    status: vehicle?.status || "upcoming",
    auction_start: vehicle?.auction_start?.slice(0, 16) || "",
    auction_end: vehicle?.auction_end?.slice(0, 16) || "",
    starting_bid: vehicle?.starting_bid?.toString() || "",
    reserve_price: vehicle?.reserve_price?.toString() || "",
    buy_now_price: vehicle?.buy_now_price?.toString() || "",
  });

  const update = (key: string, value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const handleImages = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setImageFiles((prev) => [...prev, ...files]);
    files.forEach((file) => {
      const url = URL.createObjectURL(file);
      setImagePreviews((prev) => [...prev, url]);
    });
  };

  const uploadImages = async (): Promise<string[]> => {
    const urls: string[] = [];
    for (const file of imageFiles) {
      const ext = file.name.split(".").pop();
      const path = `vehicles/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
      const { error } = await supabase.storage
        .from("vehicle-images")
        .upload(path, file);
      if (!error) {
        const { data } = supabase.storage.from("vehicle-images").getPublicUrl(path);
        urls.push(data.publicUrl);
      }
    }
    return urls;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      let uploadedUrls = vehicle?.images || [];
      if (imageFiles.length > 0) {
        const newUrls = await uploadImages();
        uploadedUrls = [...uploadedUrls, ...newUrls];
      }

      const primaryImage = uploadedUrls[primaryIndex] || uploadedUrls[0] || "";

      const payload = {
        title: form.title,
        make: form.make,
        model: form.model,
        year: parseInt(form.year),
        odometer: parseInt(form.odometer),
        condition: form.condition,
        damage_description: form.damage_description,
        vin: form.vin,
        lot_number: form.lot_number,
        location: form.location,
        status: form.status,
        auction_start: new Date(form.auction_start).toISOString(),
        auction_end: new Date(form.auction_end).toISOString(),
        starting_bid: parseFloat(form.starting_bid),
        reserve_price: parseFloat(form.reserve_price),
        buy_now_price: form.buy_now_price ? parseFloat(form.buy_now_price) : null,
        primary_image_url: primaryImage,
        images: uploadedUrls,
        created_by: userId,
      };

      if (isEdit) {
        const { error } = await supabase
          .from("vehicles")
          .update(payload)
          .eq("id", vehicle!.id);
        if (error) throw error;

        if (vehicle!.status !== "sold" && payload.status === "sold") {
          fetch("/api/authority13/events", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              eventType: "auction_ended",
              payload: { vehicleId: vehicle!.id, title: payload.title, status: payload.status },
            }),
          }).catch((err) => console.error("Authority13 auction event failed", err));
        }
      } else {
        const { data: createdVehicle, error } = await supabase
          .from("vehicles")
          .insert(payload)
          .select("id, title, make, model, year, status, auction_start, auction_end, starting_bid")
          .single();
        if (error) throw error;

        fetch("/api/authority13/events", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            eventType: "new_vehicle_listed",
            payload: createdVehicle || payload,
          }),
        }).catch((err) => console.error("Authority13 listing event failed", err));
      }

      router.push("/admin");
      router.refresh();
    } catch (err: any) {
      setError(err.message || "Failed to save vehicle");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input label="Title" value={form.title} onChange={(e) => update("title", e.target.value)} placeholder="2019 Toyota Aqua G Grade" required />
        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-muted">Make</label>
          <select value={form.make} onChange={(e) => update("make", e.target.value)} className="w-full bg-card border border-border rounded px-3 py-2 text-sm text-white focus:border-accent outline-none">
            {MAKES.map((m) => <option key={m} value={m}>{m}</option>)}
          </select>
        </div>
        <Input label="Model" value={form.model} onChange={(e) => update("model", e.target.value)} placeholder="Aqua" required />
        <Input label="Year" type="number" value={form.year} onChange={(e) => update("year", e.target.value)} required />
        <Input label="Odometer (km)" type="number" value={form.odometer} onChange={(e) => update("odometer", e.target.value)} required />
        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-muted">Condition</label>
          <select value={form.condition} onChange={(e) => update("condition", e.target.value)} className="w-full bg-card border border-border rounded px-3 py-2 text-sm text-white focus:border-accent outline-none">
            <option value="clean">Clean</option>
            <option value="salvage">Salvage</option>
            <option value="flood">Flood</option>
            <option value="rebuilt">Rebuilt</option>
          </select>
        </div>
        <Input label="VIN" value={form.vin} onChange={(e) => update("vin", e.target.value)} placeholder="JTDKN3DU5A0..." className="font-mono" required />
        <Input label="Lot Number" value={form.lot_number} onChange={(e) => update("lot_number", e.target.value)} className="font-mono" required />
        <Input label="Location" value={form.location} onChange={(e) => update("location", e.target.value)} placeholder="Colombo" required />
        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-muted">Status</label>
          <select value={form.status} onChange={(e) => update("status", e.target.value)} className="w-full bg-card border border-border rounded px-3 py-2 text-sm text-white focus:border-accent outline-none">
            <option value="upcoming">Upcoming</option>
            <option value="live">Live</option>
            <option value="sold">Sold</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="block text-sm font-medium text-muted">Damage Description</label>
        <textarea
          value={form.damage_description}
          onChange={(e) => update("damage_description", e.target.value)}
          className="w-full bg-card border border-border rounded px-3 py-2 text-sm text-white focus:border-accent outline-none min-h-[100px]"
          placeholder="Describe any damage..."
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input label="Auction Start" type="datetime-local" value={form.auction_start} onChange={(e) => update("auction_start", e.target.value)} required />
        <Input label="Auction End" type="datetime-local" value={form.auction_end} onChange={(e) => update("auction_end", e.target.value)} required />
        <Input label="Starting Bid (LKR)" type="number" value={form.starting_bid} onChange={(e) => update("starting_bid", e.target.value)} required />
        <Input label="Reserve Price (LKR)" type="number" value={form.reserve_price} onChange={(e) => update("reserve_price", e.target.value)} required />
        <Input label="Buy Now Price (LKR, optional)" type="number" value={form.buy_now_price} onChange={(e) => update("buy_now_price", e.target.value)} />
      </div>

      {/* Image Upload */}
      <div className="space-y-3">
        <label className="block text-sm font-medium text-muted">Vehicle Images</label>
        <div
          onClick={() => fileInputRef.current?.click()}
          className="border-2 border-dashed border-border hover:border-accent/40 rounded-lg p-8 text-center cursor-pointer transition"
        >
          <svg className="w-10 h-10 text-muted mx-auto mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <p className="text-sm text-muted">Click or drag images here</p>
          <input ref={fileInputRef} type="file" multiple accept="image/*" onChange={handleImages} className="hidden" />
        </div>

        {imagePreviews.length > 0 && (
          <div className="flex gap-3 overflow-x-auto pb-2">
            {imagePreviews.map((url, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setPrimaryIndex(i)}
                className={`relative w-24 h-16 rounded overflow-hidden flex-shrink-0 border-2 transition ${
                  primaryIndex === i ? "border-accent" : "border-transparent"
                }`}
              >
                <img src={url} alt="" className="w-full h-full object-cover" />
                {primaryIndex === i && (
                  <span className="absolute bottom-0 left-0 right-0 bg-accent text-white text-[9px] text-center py-0.5">PRIMARY</span>
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      {error && (
        <div className="bg-danger/10 border border-danger/30 rounded px-3 py-2 text-sm text-danger">
          {error}
        </div>
      )}

      <div className="flex gap-3">
        <Button type="submit" loading={loading}>
          {isEdit ? "Update Vehicle" : "Create Listing"}
        </Button>
        <Button type="button" variant="ghost" onClick={() => router.back()}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
