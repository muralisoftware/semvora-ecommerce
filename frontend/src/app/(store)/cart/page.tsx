"use client";

import React from "react";
import Link from "next/link";
import { Trash2, ArrowRight, ShoppingBag } from "lucide-react";
import { useCart } from "@/components/CartContext";

export default function CartPage() {
  const { cart, updateQty, removeFromCart, cartSubtotal } = useCart();

  return (
    <div className="max-w-5xl mx-auto px-6 sm:px-8 py-12">
      <h1 className="font-serif text-4xl font-medium text-navy mb-8">
        Shopping Cart
      </h1>

      {cart.length === 0 ? (
        <div className="bg-white rounded-3xl border border-wood/15 p-12 text-center">
          <ShoppingBag size={36} className="mx-auto text-gold mb-4" />
          <h2 className="font-serif text-2xl text-navy mb-2">Your cart is empty</h2>
          <p className="text-xs text-wood mb-6">
            Discover handcrafted wooden trays, spice racks, and organizers.
          </p>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-navy text-ivory text-xs uppercase tracking-wider font-semibold"
          >
            <span>Browse Shop</span>
            <ArrowRight size={14} />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-4">
            {cart.map((item) => (
              <div
                key={item.product_id}
                className="bg-white rounded-2xl border border-wood/15 p-4 flex items-center gap-4"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-20 h-20 rounded-xl object-cover shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <Link href={`/product/${item.slug}`}>
                    <h3 className="font-serif text-lg font-medium text-navy truncate">
                      {item.name}
                    </h3>
                  </Link>
                  <span className="text-xs font-mono text-wood">{item.sku}</span>
                  <div className="text-sm font-semibold text-navy mt-1">
                    ₹{item.price.toLocaleString("en-IN")}
                  </div>
                </div>

                <div className="inline-flex items-center rounded-full border border-wood/20 bg-ivory/60">
                  <button
                    type="button"
                    onClick={() => updateQty(item.product_id, item.quantity - 1)}
                    className="px-3 py-1 text-sm font-semibold"
                  >
                    -
                  </button>
                  <span className="px-2 text-xs font-semibold">{item.quantity}</span>
                  <button
                    type="button"
                    onClick={() => updateQty(item.product_id, item.quantity + 1)}
                    className="px-3 py-1 text-sm font-semibold"
                  >
                    +
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => removeFromCart(item.product_id)}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-full"
                  aria-label="Remove item"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>

          <div className="lg:col-span-4">
            <div className="bg-white rounded-3xl border border-wood/15 p-6 space-y-4">
              <h3 className="font-serif text-xl font-medium text-navy">
                Order Summary
              </h3>
              <div className="flex justify-between text-sm">
                <span className="text-wood">Subtotal</span>
                <span className="font-semibold text-navy">
                  ₹{cartSubtotal.toLocaleString("en-IN")}
                </span>
              </div>
              <p className="text-[11px] text-wood">
                HSN-based GST (CGST/SGST or IGST) &amp; coupon discounts are
                calculated at checkout.
              </p>
              <Link
                href="/checkout"
                className="w-full py-3.5 rounded-full bg-navy text-ivory text-xs uppercase tracking-[0.18em] font-semibold flex items-center justify-center gap-2 hover:bg-gold hover:text-navy transition-colors"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
