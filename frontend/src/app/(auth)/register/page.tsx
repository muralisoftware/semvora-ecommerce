"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { ecomApi } from "@/lib/api-client";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await ecomApi.register(form);
      localStorage.setItem("semvora_ecom_token", res.access_token);
      localStorage.setItem("semvora_ecom_user", JSON.stringify(res.user));
      router.push("/shop");
    } catch (err: any) {
      setError(err.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-ivory flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full space-y-6">
        <div className="text-center">
          <Link href="/" className="font-serif text-3xl tracking-[0.22em] font-semibold text-navy">
            SEMVORA
          </Link>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-3xl border border-wood/15 p-8 space-y-4 shadow-sm"
        >
          <h1 className="font-serif text-2xl font-medium text-navy">Create Account</h1>
          {error && <div className="p-3 rounded-xl bg-red-50 text-red-700 text-xs">{error}</div>}
          <input
            required
            placeholder="Full Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full px-4 py-2.5 rounded-xl border border-wood/20 bg-ivory/50 text-sm"
          />
          <input
            type="email"
            required
            placeholder="Email Address"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full px-4 py-2.5 rounded-xl border border-wood/20 bg-ivory/50 text-sm"
          />
          <input
            placeholder="Phone Number"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="w-full px-4 py-2.5 rounded-xl border border-wood/20 bg-ivory/50 text-sm"
          />
          <input
            type="password"
            required
            minLength={6}
            placeholder="Password (min 6 chars)"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="w-full px-4 py-2.5 rounded-xl border border-wood/20 bg-ivory/50 text-sm"
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-full bg-navy text-ivory text-xs uppercase tracking-wider font-semibold flex items-center justify-center gap-2"
          >
            <span>{loading ? "Creating..." : "Create Account"}</span>
            <ArrowRight size={14} />
          </button>
          <p className="text-xs text-center text-wood pt-2">
            Already registered?{" "}
            <Link href="/login" className="font-semibold text-navy underline">
              Sign in
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
