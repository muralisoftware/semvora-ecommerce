"use client";

import React, { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ShoppingBag, Heart, Check, ShieldCheck } from "lucide-react";
import { ecomApi } from "@/lib/api-client";
import { useCart } from "@/components/CartContext";

export default function ProductDetailPage() {
  const params = useParams();
  const slug = params.slug as string;
  const { addToCart, toggleWishlist, isInWishlist } = useCart();

  const [product, setProduct] = useState<any>(null);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    ecomApi
      .getProduct(slug)
      .then(setProduct)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return <div className="p-16 text-center text-sm text-wood">Loading product...</div>;
  }

  if (!product) {
    return <div className="p-16 text-center text-sm text-wood">Product not found.</div>;
  }

  const img = product.images?.[0] || "/images/kitchen.jpg";
  const avail = product.stock?.available ?? 0;

  const handleAdd = () => {
    addToCart(
      {
        product_id: product.id,
        name: product.name,
        slug: product.slug,
        sku: product.sku,
        price: Number(product.base_price),
        image: img,
      },
      qty
    );
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <div className="max-w-7xl mx-auto px-6 sm:px-8 py-12">
      <Link
        href="/shop"
        className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] font-semibold text-navy hover:text-gold mb-8"
      >
        <ArrowLeft size={14} />
        <span>Back to Shop</span>
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-6">
          <div className="rounded-3xl overflow-hidden bg-white border border-wood/15 aspect-[4/3]">
            <img src={img} alt={product.name} className="w-full h-full object-cover" />
          </div>
        </div>

        <div className="lg:col-span-6 space-y-6">
          <div className="flex items-center gap-3 text-xs text-wood">
            <span className="font-mono font-semibold text-navy">{product.sku}</span>
            <span>·</span>
            <span>HSN {product.hsn_code} ({product.gst_rate}% GST)</span>
          </div>

          <h1 className="font-serif text-3xl sm:text-4xl font-medium text-navy">
            {product.name}
          </h1>

          <div className="flex items-baseline gap-3">
            <span className="font-serif text-3xl font-bold text-navy">
              ₹{Number(product.base_price).toLocaleString("en-IN")}
            </span>
            <span className="text-xs text-wood">+ {product.gst_rate}% GST at checkout</span>
          </div>

          <p className="text-sm text-ink/80 leading-relaxed">{product.description}</p>

          <div className="bg-white rounded-2xl border border-wood/15 p-5 space-y-2.5 text-xs">
            <div className="flex justify-between">
              <span className="text-wood">Material</span>
              <span className="font-medium text-navy">{product.material}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-wood">Dimensions</span>
              <span className="font-medium text-navy">{product.dimensions}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-wood">Availability</span>
              <span className={`font-semibold ${avail > 0 ? "text-emerald-700" : "text-red-600"}`}>
                {avail > 0 ? `${avail} Units in Stock` : "Out of Stock"}
              </span>
            </div>
          </div>

          {/* Quantity & Actions */}
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <div className="inline-flex items-center rounded-full border border-wood/25 bg-white">
              <button
                type="button"
                onClick={() => setQty(Math.max(1, qty - 1))}
                className="px-4 py-2.5 text-sm font-semibold"
              >
                -
              </button>
              <span className="px-3 text-sm font-semibold">{qty}</span>
              <button
                type="button"
                onClick={() => setQty(Math.min(Math.max(1, avail), qty + 1))}
                className="px-4 py-2.5 text-sm font-semibold"
              >
                +
              </button>
            </div>

            <button
              type="button"
              disabled={avail <= 0}
              onClick={handleAdd}
              className="flex-1 inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-full bg-navy text-ivory text-xs uppercase tracking-[0.18em] font-semibold hover:bg-gold hover:text-navy transition-colors disabled:opacity-40"
            >
              {added ? <Check size={15} /> : <ShoppingBag size={15} />}
              <span>{added ? "Added to Cart" : "Add to Cart"}</span>
            </button>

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
              className="p-3.5 rounded-full border border-wood/25 bg-white text-navy hover:text-gold"
              aria-label="Wishlist"
            >
              <Heart
                size={18}
                fill={isInWishlist(product.id) ? "#C5A46D" : "none"}
                className={isInWishlist(product.id) ? "text-gold" : ""}
              />
            </button>
          </div>

          <div className="flex items-center gap-2 text-xs text-wood pt-2">
            <ShieldCheck size={16} className="text-gold" />
            <span>Dispatched with full GST invoice &amp; natural wood care guide.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
