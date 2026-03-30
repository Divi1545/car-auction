"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import Button from "@/components/ui/Button";

const MAKES = [
  "Toyota", "Honda", "Nissan", "Suzuki", "Mitsubishi", "BMW", "Mercedes-Benz",
  "Audi", "Hyundai", "Kia", "Mazda", "Subaru", "Volkswagen", "Ford", "Chevrolet",
];

const CONDITIONS = ["clean", "salvage", "flood", "rebuilt"];
const STATUSES = ["live", "upcoming", "sold"];

export default function VehicleFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [make, setMake] = useState(searchParams.get("make") || "");
  const [yearMin, setYearMin] = useState(searchParams.get("yearMin") || "");
  const [yearMax, setYearMax] = useState(searchParams.get("yearMax") || "");
  const [condition, setCondition] = useState<string[]>(
    searchParams.get("condition")?.split(",").filter(Boolean) || []
  );
  const [status, setStatus] = useState(searchParams.get("status") || "");
  const [location, setLocation] = useState(searchParams.get("location") || "");

  const toggleCondition = (c: string) => {
    setCondition((prev) =>
      prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]
    );
  };

  const applyFilters = () => {
    const params = new URLSearchParams();
    if (make) params.set("make", make);
    if (yearMin) params.set("yearMin", yearMin);
    if (yearMax) params.set("yearMax", yearMax);
    if (condition.length) params.set("condition", condition.join(","));
    if (status) params.set("status", status);
    if (location) params.set("location", location);
    router.push(`/vehicles?${params.toString()}`);
  };

  const clearFilters = () => {
    setMake("");
    setYearMin("");
    setYearMax("");
    setCondition([]);
    setStatus("");
    setLocation("");
    router.push("/vehicles");
  };

  return (
    <div className="space-y-6">
      <h3 className="font-heading font-semibold text-white">Filters</h3>

      <div className="space-y-1.5">
        <label className="text-xs text-muted uppercase tracking-wider">Make</label>
        <select
          value={make}
          onChange={(e) => setMake(e.target.value)}
          className="w-full bg-card border border-border rounded px-3 py-2 text-sm text-white focus:border-accent outline-none"
        >
          <option value="">All Makes</option>
          {MAKES.map((m) => (
            <option key={m} value={m}>{m}</option>
          ))}
        </select>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs text-muted uppercase tracking-wider">Year Range</label>
        <div className="flex gap-2">
          <input
            type="number"
            placeholder="Min"
            value={yearMin}
            onChange={(e) => setYearMin(e.target.value)}
            className="w-full bg-card border border-border rounded px-3 py-2 text-sm text-white focus:border-accent outline-none"
          />
          <input
            type="number"
            placeholder="Max"
            value={yearMax}
            onChange={(e) => setYearMax(e.target.value)}
            className="w-full bg-card border border-border rounded px-3 py-2 text-sm text-white focus:border-accent outline-none"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs text-muted uppercase tracking-wider">Condition</label>
        <div className="space-y-2">
          {CONDITIONS.map((c) => (
            <label key={c} className="flex items-center gap-2 text-sm text-muted cursor-pointer hover:text-white">
              <input
                type="checkbox"
                checked={condition.includes(c)}
                onChange={() => toggleCondition(c)}
                className="accent-accent"
              />
              <span className="capitalize">{c}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs text-muted uppercase tracking-wider">Status</label>
        <div className="flex flex-wrap gap-2">
          {STATUSES.map((s) => (
            <button
              key={s}
              onClick={() => setStatus(status === s ? "" : s)}
              className={`px-3 py-1 rounded text-xs font-medium border transition ${
                status === s
                  ? "bg-accent/20 border-accent text-accent"
                  : "bg-card border-border text-muted hover:text-white"
              }`}
            >
              {s.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs text-muted uppercase tracking-wider">Location</label>
        <input
          type="text"
          placeholder="e.g. Colombo"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          className="w-full bg-card border border-border rounded px-3 py-2 text-sm text-white focus:border-accent outline-none"
        />
      </div>

      <div className="flex gap-2">
        <Button onClick={applyFilters} size="sm" className="flex-1">
          Apply
        </Button>
        <Button onClick={clearFilters} variant="ghost" size="sm">
          Clear
        </Button>
      </div>
    </div>
  );
}
