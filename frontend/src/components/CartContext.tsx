"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

export interface LocalCartItem {
  product_id: string;
  name: string;
  slug: string;
  sku: string;
  price: number;
  image: string;
  quantity: number;
}

interface CartContextType {
  cart: LocalCartItem[];
  wishlist: LocalCartItem[];
  addToCart: (item: Omit<LocalCartItem, "quantity">, qty?: number) => void;
  updateQty: (product_id: string, qty: number) => void;
  removeFromCart: (product_id: string) => void;
  clearCart: () => void;
  toggleWishlist: (item: Omit<LocalCartItem, "quantity">) => void;
  isInWishlist: (product_id: string) => boolean;
  cartCount: number;
  cartSubtotal: number;
}

const CartContext = createContext<CartContextType | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<LocalCartItem[]>([]);
  const [wishlist, setWishlist] = useState<LocalCartItem[]>([]);

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem("semvora_ecom_cart");
      if (savedCart) setCart(JSON.parse(savedCart));
      const savedWish = localStorage.getItem("semvora_ecom_wishlist");
      if (savedWish) setWishlist(JSON.parse(savedWish));
    } catch {}
  }, []);

  useEffect(() => {
    localStorage.setItem("semvora_ecom_cart", JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem("semvora_ecom_wishlist", JSON.stringify(wishlist));
  }, [wishlist]);

  const addToCart = (item: Omit<LocalCartItem, "quantity">, qty = 1) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.product_id === item.product_id);
      if (existing) {
        return prev.map((i) =>
          i.product_id === item.product_id
            ? { ...i, quantity: i.quantity + qty }
            : i
        );
      }
      return [...prev, { ...item, quantity: qty }];
    });
  };

  const updateQty = (product_id: string, qty: number) => {
    if (qty <= 0) {
      setCart((prev) => prev.filter((i) => i.product_id !== product_id));
    } else {
      setCart((prev) =>
        prev.map((i) =>
          i.product_id === product_id ? { ...i, quantity: qty } : i
        )
      );
    }
  };

  const removeFromCart = (product_id: string) => {
    setCart((prev) => prev.filter((i) => i.product_id !== product_id));
  };

  const clearCart = () => setCart([]);

  const toggleWishlist = (item: Omit<LocalCartItem, "quantity">) => {
    setWishlist((prev) => {
      const exists = prev.some((i) => i.product_id === item.product_id);
      if (exists) return prev.filter((i) => i.product_id !== item.product_id);
      return [...prev, { ...item, quantity: 1 }];
    });
  };

  const isInWishlist = (product_id: string) =>
    wishlist.some((i) => i.product_id === product_id);

  const cartCount = cart.reduce((acc, i) => acc + i.quantity, 0);
  const cartSubtotal = cart.reduce((acc, i) => acc + i.price * i.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cart,
        wishlist,
        addToCart,
        updateQty,
        removeFromCart,
        clearCart,
        toggleWishlist,
        isInWishlist,
        cartCount,
        cartSubtotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
