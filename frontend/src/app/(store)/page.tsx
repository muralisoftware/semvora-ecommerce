"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowRight, ShieldCheck, Truck, FileText, Sparkles } from "lucide-react";
import { ecomApi } from "@/lib/api-client";
import ProductCard from "@/components/storefront/ProductCard";

export default function StoreHomePage() {
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([ecomApi.getProducts(), ecomApi.getCategories()])
      .then(([prods, cats]) => {
        setProducts(prods);
        setCategories(cats);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      {/* Hero Banner */}
      <section className="bg-navy text-ivory relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 py-16 sm:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gold/15 border border-gold/35 text-gold text-xs uppercase tracking-[0.2em] font-medium">
              <Sparkles size={13} />
              <span>Official SEMVORA Store</span>
            </span>
            <h1 className="font-serif text-4xl sm:text-6xl font-medium leading-[1.08]">
              Handcrafted Wood,{" "}
              <span className="text-gold italic font-normal">
                Delivered to Your Home.
              </span>
            </h1>
            <p className="text-sm sm:text-base text-ivory/80 max-w-xl leading-relaxed">
              Shop our complete collection of solid-wood chopping boards, fluted
              serving trays, Chettinad spice racks, desk organizers, and mobile
              stands with GST-compliant invoicing and pan-India shipping.
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-gold text-navy text-xs font-semibold uppercase tracking-[0.18em] hover:bg-ivory transition-colors"
              >
                <span>Shop Collection</span>
                <ArrowRight size={15} />
              </Link>
              <Link
                href="/categories"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full border border-ivory/35 text-ivory text-xs font-medium uppercase tracking-[0.18em] hover:bg-ivory/10 transition-colors"
              >
                <span>Browse Categories</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-3xl overflow-hidden border border-gold/25 shadow-2xl aspect-[4/3]">
              <img
                src="/images/hero-wood.jpg"
                alt="SEMVORA Handcrafted Wooden Collection"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Value Pillars */}
      <section className="border-b border-wood/15 bg-white/60">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 py-6 grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs">
          <div className="flex items-center gap-3">
            <Truck size={18} className="text-gold shrink-0" />
            <span>Free shipping across India on orders above ₹1,499</span>
          </div>
          <div className="flex items-center gap-3">
            <FileText size={18} className="text-gold shrink-0" />
            <span>HSN-verified GST Tax Invoices (CGST/SGST &amp; IGST)</span>
          </div>
          <div className="flex items-center gap-3">
            <ShieldCheck size={18} className="text-gold shrink-0" />
            <span>Secure Razorpay checkout &amp; real-time stock lock</span>
          </div>
        </div>
      </section>

      {/* Categories Strip */}
      <section className="max-w-7xl mx-auto px-6 sm:px-8 py-14">
        <div className="flex items-end justify-between mb-8">
          <div>
            <span className="text-xs uppercase tracking-[0.2em] text-gold font-semibold">
              Curated Categories
            </span>
            <h2 className="font-serif text-3xl font-medium text-navy mt-1">
              Shop by Room &amp; Purpose
            </h2>
          </div>
          <Link
            href="/categories"
            className="text-xs uppercase tracking-[0.16em] font-semibold text-navy hover:text-gold"
          >
            View All →
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/shop?category=${cat.slug}`}
              className="group rounded-2xl overflow-hidden bg-white border border-wood/15 hover:shadow-lg transition-all"
            >
              <div className="aspect-[4/3] overflow-hidden bg-navy/10">
                <img
                  src={cat.image || "/images/kitchen.jpg"}
                  alt={cat.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="p-3.5 text-center">
                <h3 className="font-serif text-sm sm:text-base font-medium text-navy group-hover:text-gold transition-colors">
                  {cat.name}
                </h3>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-6 sm:px-8 pb-16">
        <div className="flex items-end justify-between mb-8">
          <div>
            <span className="text-xs uppercase tracking-[0.2em] text-gold font-semibold">
              Crafted Timber Catalogue
            </span>
            <h2 className="font-serif text-3xl font-medium text-navy mt-1">
              Featured Products
            </h2>
          </div>
          <Link
            href="/shop"
            className="text-xs uppercase tracking-[0.16em] font-semibold text-navy hover:text-gold"
          >
            Explore All →
          </Link>
        </div>

        {loading ? (
          <div className="py-16 text-center text-sm text-wood">
            Loading SEMVORA catalogue...
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {products.slice(0, 6).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
