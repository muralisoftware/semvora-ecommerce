"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { ecomApi } from "@/lib/api-client";
import ProductCard from "@/components/storefront/ProductCard";

function ShopContent() {
  const searchParams = useSearchParams();
  const initialCat = searchParams.get("category") || "";

  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [selectedCat, setSelectedCat] = useState(initialCat);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    ecomApi.getCategories().then(setCategories).catch(console.error);
  }, []);

  useEffect(() => {
    setLoading(true);
    ecomApi
      .getProducts({
        category: selectedCat || undefined,
        search: search || undefined,
        sort: sort || undefined,
      })
      .then(setProducts)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [selectedCat, search, sort]);

  return (
    <div className="max-w-7xl mx-auto px-6 sm:px-8 py-12">
      <div className="mb-10">
        <span className="text-xs uppercase tracking-[0.2em] text-gold font-semibold">
          Complete Storefront
        </span>
        <h1 className="font-serif text-4xl font-medium text-navy mt-1">
          Shop SEMVORA Wooden Collection
        </h1>
      </div>

      {/* Filters Bar */}
      <div className="bg-white rounded-2xl border border-wood/15 p-4 mb-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-3 text-wood" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search chopping boards, spice racks, SKU..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-wood/20 bg-ivory/60 text-sm focus:outline-none focus:border-navy"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={selectedCat}
            onChange={(e) => setSelectedCat(e.target.value)}
            className="px-4 py-2 rounded-xl border border-wood/20 bg-ivory/60 text-xs font-medium"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="px-4 py-2 rounded-xl border border-wood/20 bg-ivory/60 text-xs font-medium"
          >
            <option value="">Featured Order</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="py-16 text-center text-sm text-wood">Loading products...</div>
      ) : products.length === 0 ? (
        <div className="py-16 text-center text-sm text-wood">
          No wooden products matched your filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-wood">Loading shop...</div>}>
      <ShopContent />
    </Suspense>
  );
}
