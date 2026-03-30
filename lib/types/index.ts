export type UserRole = "buyer" | "dealer" | "admin";

export type VehicleCondition = "clean" | "salvage" | "flood" | "rebuilt";

export type VehicleStatus = "upcoming" | "live" | "sold" | "cancelled";

export interface Profile {
  id: string;
  full_name: string;
  phone: string;
  role: UserRole;
  is_verified: boolean;
  created_at: string;
}

export interface Vehicle {
  id: string;
  title: string;
  make: string;
  model: string;
  year: number;
  odometer: number;
  condition: VehicleCondition;
  damage_description: string;
  vin: string;
  lot_number: string;
  location: string;
  primary_image_url: string;
  images: string[];
  status: VehicleStatus;
  auction_start: string;
  auction_end: string;
  starting_bid: number;
  reserve_price: number;
  buy_now_price: number | null;
  created_by: string;
  created_at: string;
  current_bid?: number;
  bid_count?: number;
}

export interface Bid {
  id: string;
  vehicle_id: string;
  bidder_id: string;
  amount: number;
  created_at: string;
  is_winning: boolean;
  profiles?: Pick<Profile, "id" | "full_name">;
}

export interface WatchlistItem {
  id: string;
  user_id: string;
  vehicle_id: string;
  created_at: string;
  vehicles?: Vehicle;
}
