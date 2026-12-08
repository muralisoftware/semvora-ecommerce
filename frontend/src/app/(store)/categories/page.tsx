"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ecomApi } from "@/lib/api-client";

export default function CategoriesPage() {
  const [categories, setCategories] = useState<any[]>([]);

  useEffect(() => {
    ecomApi.getCategories().then(setCategories).catch(console.error);
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-6 sm:px-8 py-12">
      <div className="mb-10">
        <span className="text-xs uppercase tracking-[0.2em] text-gold font-semibold">
          Product Taxonomy
        </span>
        <h1 className="font-serif text-4xl font-medium text-navy mt-1">
          Explore Categories
        </h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {categories.map((cat) => (
          <Link
            key={cat.id}
            href={`/shop?category=${cat.slug}`}
            className="group bg-white rounded-2xl border border-wood/15 overflow-hidden hover:shadow-xl transition-all"
          >
            <div className="aspect-[16/10] overflow-hidden bg-navy/10">
              <img
                src={cat.image || "/images/kitchen.jpg"}
                alt={cat.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </div>
            <div className="p-6">
              <h2 className="font-serif text-2xl font-medium text-navy mb-2">
                {cat.name}
              </h2>
              <p className="text-xs text-wood leading-relaxed mb-4">
                {cat.description}
              </p>
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-navy group-hover:text-gold">
                <span>Browse Products</span>
                <ArrowRight size={14} />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
