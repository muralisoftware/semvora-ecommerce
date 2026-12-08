import React from "react";
import Link from "next/link";

export default function StoreFooter() {
  return (
    <footer className="bg-navy text-ivory border-t border-gold/20 mt-20">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 py-14 grid grid-cols-1 md:grid-cols-4 gap-10">
        <div className="space-y-3">
          <span className="font-serif text-2xl tracking-[0.22em] font-semibold text-ivory block">
            SEMVORA
          </span>
          <p className="text-xs uppercase tracking-[0.2em] text-gold">
            Excellence Rooted in Heritage
          </p>
          <p className="text-xs text-ivory/70 leading-relaxed pt-2">
            Handcrafted wooden kitchenware, home décor, desk organizers, and
            thoughtful gifts with GST-compliant invoicing &amp; pan-India delivery.
          </p>
        </div>

        <div className="space-y-2.5 text-xs">
          <h4 className="uppercase tracking-[0.2em] text-gold font-semibold mb-3">
            Shop
          </h4>
          <Link href="/shop" className="block text-ivory/75 hover:text-gold">
            All Products
          </Link>
          <Link href="/categories" className="block text-ivory/75 hover:text-gold">
            Categories
          </Link>
          <Link href="/cart" className="block text-ivory/75 hover:text-gold">
            Shopping Cart
          </Link>
          <Link href="/wishlist" className="block text-ivory/75 hover:text-gold">
            Saved Wishlist
          </Link>
        </div>

        <div className="space-y-2.5 text-xs">
          <h4 className="uppercase tracking-[0.2em] text-gold font-semibold mb-3">
            Customer Care
          </h4>
          <Link href="/orders" className="block text-ivory/75 hover:text-gold">
            Track Order &amp; Invoices
          </Link>
          <Link href="/account" className="block text-ivory/75 hover:text-gold">
            My Account
          </Link>
          <Link href="/login" className="block text-ivory/75 hover:text-gold">
            Customer &amp; Admin Login
          </Link>
        </div>

        <div className="space-y-2.5 text-xs">
          <h4 className="uppercase tracking-[0.2em] text-gold font-semibold mb-3">
            Operations
          </h4>
          <Link href="/admin/dashboard" className="block text-ivory/75 hover:text-gold">
            Admin Dashboard
          </Link>
          <Link href="/admin/inventory" className="block text-ivory/75 hover:text-gold">
            Inventory &amp; Stock Ledger
          </Link>
          <Link href="/admin/orders" className="block text-ivory/75 hover:text-gold">
            Order Management
          </Link>
        </div>
      </div>

      <div className="border-t border-ivory/10 py-6 text-center text-[11px] text-ivory/50">
        © {new Date().getFullYear()} SEMVORA E-Commerce Platform · FastAPI + PostgreSQL + Next.js
      </div>
    </footer>
  );
}
