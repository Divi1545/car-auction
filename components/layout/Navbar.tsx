"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Profile } from "@/lib/types";

export default function Navbar() {
  const [user, setUser] = useState<{ id: string } | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) {
        setUser(user);
        supabase
          .from("profiles")
          .select("*")
          .eq("id", user.id)
          .single()
          .then(({ data }) => {
            if (data) setProfile(data as Profile);
          });
      }
    });
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
    window.location.href = "/";
  };

  return (
    <nav className="bg-surface border-b border-border sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-accent rounded-sm flex items-center justify-center font-heading font-bold text-sm text-white">
              AB
            </div>
            <span className="font-heading font-bold text-xl text-white">
              AutoBid <span className="text-accent">LK</span>
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-6">
            <Link
              href="/vehicles"
              className="text-sm text-muted hover:text-white transition"
            >
              Browse Auctions
            </Link>
            {user ? (
              <>
                <Link
                  href="/dashboard"
                  className="text-sm text-muted hover:text-white transition"
                >
                  Dashboard
                </Link>
                {profile?.role === "admin" && (
                  <Link
                    href="/admin"
                    className="text-sm text-muted hover:text-white transition"
                  >
                    Admin
                  </Link>
                )}
                <button
                  onClick={handleLogout}
                  className="text-sm text-muted hover:text-danger transition"
                >
                  Logout
                </button>
                <div className="w-8 h-8 rounded-full bg-accent/20 border border-accent/40 flex items-center justify-center text-accent text-xs font-bold">
                  {profile?.full_name?.[0]?.toUpperCase() || "U"}
                </div>
              </>
            ) : (
              <>
                <Link
                  href="/auth/login"
                  className="text-sm text-muted hover:text-white transition"
                >
                  Login
                </Link>
                <Link
                  href="/auth/register"
                  className="bg-accent hover:bg-accent/90 text-white text-sm font-medium px-4 py-2 rounded transition"
                >
                  Register
                </Link>
              </>
            )}
          </div>

          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden text-white"
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              {menuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="md:hidden bg-surface border-t border-border px-4 pb-4 space-y-3">
          <Link href="/vehicles" className="block text-sm text-muted hover:text-white py-2" onClick={() => setMenuOpen(false)}>
            Browse Auctions
          </Link>
          {user ? (
            <>
              <Link href="/dashboard" className="block text-sm text-muted hover:text-white py-2" onClick={() => setMenuOpen(false)}>
                Dashboard
              </Link>
              {profile?.role === "admin" && (
                <Link href="/admin" className="block text-sm text-muted hover:text-white py-2" onClick={() => setMenuOpen(false)}>
                  Admin
                </Link>
              )}
              <button onClick={handleLogout} className="block text-sm text-muted hover:text-danger py-2">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link href="/auth/login" className="block text-sm text-muted hover:text-white py-2" onClick={() => setMenuOpen(false)}>
                Login
              </Link>
              <Link href="/auth/register" className="block bg-accent text-white text-sm font-medium px-4 py-2 rounded text-center" onClick={() => setMenuOpen(false)}>
                Register
              </Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
}
