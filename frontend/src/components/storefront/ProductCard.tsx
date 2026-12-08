"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Heart, ShoppingBag, Check } from "lucide-react";
import { useCart } from "@/components/CartContext";

export default function ProductCard({ product }: { product: any }) {
  const { addToCart, toggleWishlist, isInWishlist } = useCart();
  const [added, setAdded] = useState(false);

  const img = product.images?.[0] || "/images/kitchen.jpg";
  const inStock = (product.stock?.available ?? 0) > 0;
  const wished = isInWishlist(product.id);

  const handleAdd = () => {
    addToCart({
      product_id: product.id,
      name: product.name,
      slug: product.slug,
      sku: product.sku,
      price: Number(product.base_price),
      image: img,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  };

  return (
    <div className="bg-white rounded-2xl border border-wood/15 overflow-hidden flex flex-col justify-between group hover:shadow-xl transition-all duration-300">
      <div>
        <div className="relative aspect-[4/3] overflow-hidden bg-navy/10">
          <Link href={`/product/${product.slug}`}>
            <img
              src={img}
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          </Link>
          <button
            type="button"
            onClick={() =>
              toggleWishlist({
                product_id: product.id,
                name: product.name,
                slug: product.slug,
                sku: product.sku,
                price: Number(product.base_price),
                image: img,
              })
            }
            aria-label="Toggle wishlist"
            className="absolute top-3 right-3 w-9 h-9 rounded-full bg-ivory/90 backdrop-blur-sm flex items-center justify-center text-navy hover:text-gold transition-colors shadow-sm"
          >
            <Heart size={16} fill={wished ? "#C5A46D" : "none"} className={wished ? "text-gold" : ""} />
          </button>

          {!inStock ? (
            <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-red-600 text-white text-[10px] font-semibold uppercase tracking-wider">
              Out of Stock
            </span>
          ) : product.stock?.low_stock ? (
            <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-amber-600 text-white text-[10px] font-semibold uppercase tracking-wider">
              Only {product.stock.available} Left
            </span>
          ) : null}
        </div>

        <div className="p-5">
          <div className="flex items-center justify-between text-[11px] text-wood mb-1">
            <span className="font-mono">{product.sku}</span>
            <span>HSN {product.hsn_code} · {product.gst_rate}% GST</span>
          </div>
          <Link href={`/product/${product.slug}`}>
            <h3 className="font-serif text-xl font-medium text-navy hover:text-gold transition-colors line-clamp-1">
              {product.name}
            </h3>
          </Link>
          <p className="text-xs text-wood mt-1.5 line-clamp-2 leading-relaxed">
            {product.description}
          </p>
        </div>
      </div>

      <div className="px-5 pb-5 pt-2 flex items-center justify-between gap-3 border-t border-wood/10">
        <div>
          <span className="font-serif text-xl font-bold text-navy">
            ₹{Number(product.base_price).toLocaleString("en-IN")}
          </span>
        </div>

        <button
          type="button"
          disabled={!inStock}
          onClick={handleAdd}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-navy text-ivory text-xs font-medium tracking-wider uppercase hover:bg-gold hover:text-navy transition-colors disabled:opacity-40"
        >
          {added ? <Check size={14} /> : <ShoppingBag size={14} />}
          <span>{added ? "Added" : "Add to Cart"}</span>
        </button>
      </div>
    </div>
  );
}
