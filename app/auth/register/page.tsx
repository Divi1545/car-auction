"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";

export default function RegisterPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"buyer" | "dealer">("buyer");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName },
      },
    });

    if (signUpError) {
      setError(signUpError.message);
      setLoading(false);
      return;
    }

    if (data.user) {
      const { error: profileError } = await supabase.from("profiles").insert({
        id: data.user.id,
        full_name: fullName,
        phone,
        role,
        is_verified: false,
      });

      if (profileError) {
        setError("Account created but profile setup failed. Please contact support.");
        setLoading(false);
        return;
      }

      if (role === "dealer") {
        fetch("/api/authority13/events", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            eventType: "dealer_registered",
            payload: { userId: data.user.id, fullName, email, phone, role },
          }),
        }).catch((err) => console.error("Authority13 dealer event failed", err));
      }
    }

    router.push("/dashboard");
    router.refresh();
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-12 h-12 bg-accent rounded-lg flex items-center justify-center font-heading font-bold text-lg text-white mx-auto mb-4">
            AB
          </div>
          <h1 className="font-heading font-bold text-2xl text-white">
            Create your account
          </h1>
          <p className="text-muted text-sm mt-2">
            Join thousands of buyers and dealers on AutoBid LK
          </p>
        </div>

        <form onSubmit={handleRegister} className="bg-surface border border-border rounded-lg p-6 space-y-4">
          <Input
            label="Full Name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="John Perera"
            required
          />

          <Input
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
          />

          <Input
            label="Phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+94 77 123 4567"
            required
          />

          <Input
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Minimum 6 characters"
            minLength={6}
            required
          />

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-muted">
              I am a
            </label>
            <div className="grid grid-cols-2 gap-3">
              {(["buyer", "dealer"] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRole(r)}
                  className={`px-4 py-3 rounded border text-sm font-medium transition ${
                    role === r
                      ? "bg-accent/20 border-accent text-accent"
                      : "bg-card border-border text-muted hover:text-white"
                  }`}
                >
                  {r === "buyer" ? "🛒 Buyer" : "🏪 Dealer"}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="bg-danger/10 border border-danger/30 rounded px-3 py-2 text-sm text-danger">
              {error}
            </div>
          )}

          <Button type="submit" loading={loading} className="w-full">
            Create Account
          </Button>

          <p className="text-center text-sm text-muted">
            Already have an account?{" "}
            <Link href="/auth/login" className="text-accent hover:text-accent-light transition">
              Sign in
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
