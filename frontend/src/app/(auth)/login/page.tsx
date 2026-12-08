"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Shield, User, ArrowRight } from "lucide-react";
import { ecomApi } from "@/lib/api-client";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const performLogin = async (eMail: string, pass: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await ecomApi.login({ email: eMail, password: pass });
      localStorage.setItem("semvora_ecom_token", res.access_token);
      localStorage.setItem("semvora_ecom_user", JSON.stringify(res.user));
      if (["super_admin", "admin", "inventory_manager", "order_manager"].includes(res.user.role)) {
        router.push("/admin/dashboard");
      } else {
        router.push("/shop");
      }
    } catch (err: any) {
      setError(err.message || "Invalid credentials");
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
          <p className="text-xs uppercase tracking-[0.2em] text-gold mt-1">
            Store &amp; Admin Portal
          </p>
        </div>

        {/* 1-Click Demo Switcher */}
        <div className="bg-white rounded-2xl border border-wood/15 p-4">
          <span className="text-[10px] font-bold uppercase tracking-wider text-gold block mb-2.5">
            Quick Demo Access
          </span>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => performLogin("admin@semvora.com", "SemvoraAdmin@2026")}
              className="p-3 rounded-xl border border-wood/20 bg-ivory/60 hover:bg-navy hover:text-ivory transition-colors text-left"
            >
              <div className="flex items-center gap-1.5 text-xs font-bold">
                <Shield size={13} className="text-gold" />
                <span>Super Admin</span>
              </div>
              <span className="text-[10px] opacity-70 block mt-0.5">Dashboard &amp; Stock</span>
            </button>
            <button
              type="button"
              onClick={() => performLogin("customer@semvora.com", "Customer@2026")}
              className="p-3 rounded-xl border border-wood/20 bg-ivory/60 hover:bg-navy hover:text-ivory transition-colors text-left"
            >
              <div className="flex items-center gap-1.5 text-xs font-bold">
                <User size={13} className="text-gold" />
                <span>Customer</span>
              </div>
              <span className="text-[10px] opacity-70 block mt-0.5">Shop &amp; Orders</span>
            </button>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            performLogin(email, password);
          }}
          className="bg-white rounded-3xl border border-wood/15 p-8 space-y-4 shadow-sm"
        >
          <h1 className="font-serif text-2xl font-medium text-navy">Sign In</h1>
          {error && (
            <div className="p-3 rounded-xl bg-red-50 text-red-700 text-xs">{error}</div>
          )}
          <div>
            <label className="text-xs font-semibold text-navy block mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-wood/20 bg-ivory/50 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-navy block mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-wood/20 bg-ivory/50 text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-full bg-navy text-ivory text-xs uppercase tracking-wider font-semibold flex items-center justify-center gap-2 hover:bg-gold hover:text-navy transition-colors"
          >
            <span>{loading ? "Signing in..." : "Sign In"}</span>
            <ArrowRight size={14} />
          </button>
          <p className="text-xs text-center text-wood pt-2">
            New customer?{" "}
            <Link href="/register" className="font-semibold text-navy underline">
              Create an account
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
