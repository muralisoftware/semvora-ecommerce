"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { ShoppingBag, Heart, User, Shield, Menu, X } from "lucide-react";
import { useCart } from "@/components/CartContext";

export default function StoreHeader() {
  const { cartCount, wishlist } = useCart();
  const [user, setUser] = useState<any>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    try {
      const u = localStorage.getItem("semvora_ecom_user");
      if (u) setUser(JSON.parse(u));
    } catch {}
  }, []);

  const isAdmin =
    user && ["super_admin", "admin", "inventory_manager", "order_manager"].includes(user.role);

  return (
    <header className="sticky top-0 z-50 bg-navy text-ivory border-b border-gold/20 shadow-sm">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-18 py-4 flex items-center justify-between">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-3 group">
          <img
            src="/brand/semvora-emblem.svg"
            alt="SEMVORA"
            className="w-9 h-9 bg-ivory rounded-lg p-1"
          />
          <div>
            <span className="font-serif text-xl sm:text-2xl tracking-[0.22em] font-semibold text-ivory block leading-none">
              SEMVORA
            </span>
            <span className="text-[9px] uppercase tracking-[0.26em] text-gold block mt-1">
              Wooden Lifestyle Store
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-8 text-xs uppercase tracking-[0.18em] font-medium text-ivory/85">
          <Link href="/" className="hover:text-gold transition-colors">
            Home
          </Link>
          <Link href="/shop" className="hover:text-gold transition-colors">
            Shop All
          </Link>
          <Link href="/categories" className="hover:text-gold transition-colors">
            Categories
          </Link>
          <Link href="/orders" className="hover:text-gold transition-colors">
            Track Orders
          </Link>
          {isAdmin && (
            <Link
              href="/admin/dashboard"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gold/20 text-gold border border-gold/40 hover:bg-gold hover:text-navy transition-all"
            >
              <Shield size={13} />
              <span>Admin</span>
            </Link>
          )}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-3 sm:gap-4">
          <Link
            href="/wishlist"
            aria-label="Wishlist"
            className="relative p-2 text-ivory/85 hover:text-gold transition-colors"
          >
            <Heart size={20} />
            {wishlist.length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-gold text-navy text-[10px] font-bold flex items-center justify-center">
                {wishlist.length}
              </span>
            )}
          </Link>

          <Link
            href="/cart"
            aria-label="Shopping Cart"
            className="relative p-2 text-ivory/85 hover:text-gold transition-colors"
          >
            <ShoppingBag size={20} />
            {cartCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-gold text-navy text-[10px] font-bold flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </Link>

          <Link
            href={user ? (isAdmin ? "/admin/dashboard" : "/account") : "/login"}
            className="hidden sm:inline-flex items-center gap-2 text-xs uppercase tracking-[0.15em] font-medium px-4 py-2 rounded-full border border-gold/40 text-ivory hover:bg-gold hover:text-navy transition-all"
          >
            <User size={14} />
            <span>{user ? user.name.split(" ")[0] : "Sign In"}</span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden p-2 text-ivory"
            aria-label="Menu"
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden bg-navy border-t border-gold/20 px-6 py-6 space-y-4 text-xs uppercase tracking-[0.18em]">
          <Link href="/" onClick={() => setMobileOpen(false)} className="block py-1">
            Home
          </Link>
          <Link href="/shop" onClick={() => setMobileOpen(false)} className="block py-1">
            Shop All
          </Link>
          <Link href="/categories" onClick={() => setMobileOpen(false)} className="block py-1">
            Categories
          </Link>
          <Link href="/orders" onClick={() => setMobileOpen(false)} className="block py-1">
            Track Orders
          </Link>
          <Link
            href={user ? "/account" : "/login"}
            onClick={() => setMobileOpen(false)}
            className="block py-1 text-gold"
          >
            {user ? `Account (${user.name})` : "Sign In / Admin Login"}
          </Link>
        </div>
      )}
    </header>
  );
}
