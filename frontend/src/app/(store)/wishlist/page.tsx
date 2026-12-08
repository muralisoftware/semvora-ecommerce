"use client";

import React from "react";
import Link from "next/link";
import { Heart, ShoppingBag, Trash2 } from "lucide-react";
import { useCart } from "@/components/CartContext";

export default function WishlistPage() {
  const { wishlist, toggleWishlist, addToCart } = useCart();

  return (
    <div className="max-w-5xl mx-auto px-6 sm:px-8 py-12">
      <h1 className="font-serif text-4xl font-medium text-navy mb-8">
        Saved Wishlist
      </h1>

      {wishlist.length === 0 ? (
        <div className="bg-white rounded-3xl border border-wood/15 p-12 text-center">
          <Heart size={36} className="mx-auto text-gold mb-4" />
          <h2 className="font-serif text-2xl text-navy mb-2">No saved pieces yet</h2>
          <Link
            href="/shop"
            className="inline-block mt-4 px-6 py-3 rounded-full bg-navy text-ivory text-xs uppercase tracking-wider font-semibold"
          >
            Explore Store
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {wishlist.map((item) => (
            <div
              key={item.product_id}
              className="bg-white rounded-2xl border border-wood/15 overflow-hidden p-4 flex flex-col justify-between gap-4"
            >
              <div>
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-full h-44 object-cover rounded-xl mb-3"
                />
                <h3 className="font-serif text-lg font-medium text-navy">{item.name}</h3>
                <p className="text-sm font-semibold text-navy mt-1">
                  ₹{item.price.toLocaleString("en-IN")}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => addToCart(item)}
                  className="flex-1 py-2.5 rounded-full bg-navy text-ivory text-xs font-semibold uppercase tracking-wider inline-flex items-center justify-center gap-1.5"
                >
                  <ShoppingBag size={13} />
                  <span>Move to Cart</span>
                </button>
                <button
                  type="button"
                  onClick={() => toggleWishlist(item)}
                  className="p-2.5 rounded-full border border-wood/20 text-red-600"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
