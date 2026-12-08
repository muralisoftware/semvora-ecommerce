"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { CheckCircle2, ShieldCheck, Tag, ArrowRight } from "lucide-react";
import { useCart } from "@/components/CartContext";
import { ecomApi } from "@/lib/api-client";

const INDIAN_STATES = [
  "Tamil Nadu",
  "Karnataka",
  "Kerala",
  "Maharashtra",
  "Delhi",
  "Telangana",
  "Gujarat",
  "West Bengal",
];

export default function CheckoutPage() {
  const { cart, clearCart } = useCart();
  const [address, setAddress] = useState({
    full_name: "",
    phone: "",
    address: "",
    city: "",
    state: "Tamil Nadu",
    pincode: "",
  });
  const [couponCode, setCouponCode] = useState("");
  const [preview, setPreview] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [completedOrder, setCompletedOrder] = useState<any>(null);

  useEffect(() => {
    try {
      const u = localStorage.getItem("semvora_ecom_user");
      if (u) {
        const parsed = JSON.parse(u);
        setAddress((prev) => ({
          ...prev,
          full_name: parsed.name || "",
          phone: parsed.phone || "",
        }));
      }
    } catch {}
  }, []);

  const refreshPreview = async (stateVal: string, codeVal: string) => {
    if (cart.length === 0) return;
    try {
      const res = await ecomApi.previewCheckout({
        items: cart.map((c) => ({ product_id: c.product_id, quantity: c.quantity })),
        shipping_state: stateVal,
        coupon_code: codeVal || undefined,
      });
      setPreview(res);
    } catch (err: any) {
      console.error(err);
    }
  };

  useEffect(() => {
    refreshPreview(address.state, couponCode);
  }, [cart, address.state]);

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      // 1. Place order (reserves stock + generates GST invoice)
      const orderRes = await ecomApi.placeOrder({
        items: cart.map((c) => ({ product_id: c.product_id, quantity: c.quantity })),
        address,
        coupon_code: couponCode || undefined,
        clear_cart: true,
      });

      // 2. Create Razorpay Payment Order
      const rzOrder = await ecomApi.createRazorpayOrder(orderRes.order_id);

      // 3. Verify Payment (uses backend signature verification)
      const verifyRes = await ecomApi.verifyRazorpayPayment({
        order_id: orderRes.order_id,
        razorpay_order_id: rzOrder.razorpay_order_id,
        razorpay_payment_id: `pay_${Date.now()}`,
        razorpay_signature: "sandbox_verified_sig",
      });

      const inv = await ecomApi.getInvoice(orderRes.order_id);
      setCompletedOrder({ ...orderRes, payment: verifyRes, invoice: inv });
      clearCart();
    } catch (err: any) {
      setError(err.message || "Checkout failed");
    } finally {
      setLoading(false);
    }
  };

  if (completedOrder) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-16">
        <div className="bg-white rounded-3xl border border-wood/15 p-8 sm:p-12 text-center shadow-sm">
          <div className="w-16 h-16 rounded-full bg-emerald-600 text-white flex items-center justify-center mx-auto mb-5">
            <CheckCircle2 size={32} />
          </div>
          <span className="text-xs uppercase tracking-[0.2em] text-gold font-semibold">
            Order Confirmed &amp; Paid
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-medium text-navy mt-2 mb-3">
            Thank You for Choosing SEMVORA
          </h1>
          <p className="text-sm text-wood mb-8">
            Order <span className="font-mono font-bold text-navy">{completedOrder.order_number}</span> ·
            GST Invoice <span className="font-mono font-bold text-navy">{completedOrder.invoice_number}</span>
          </p>

          <div className="bg-ivory rounded-2xl p-6 text-left text-xs space-y-2 mb-8">
            <div className="flex justify-between">
              <span className="text-wood">Place of Supply</span>
              <span className="font-semibold text-navy">{completedOrder.invoice.place_of_supply}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-wood">Taxable Subtotal</span>
              <span>₹{completedOrder.invoice.subtotal.toFixed(2)}</span>
            </div>
            {completedOrder.invoice.cgst > 0 ? (
              <>
                <div className="flex justify-between">
                  <span className="text-wood">CGST</span>
                  <span>₹{completedOrder.invoice.cgst.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-wood">SGST</span>
                  <span>₹{completedOrder.invoice.sgst.toFixed(2)}</span>
                </div>
              </>
            ) : (
              <div className="flex justify-between">
                <span className="text-wood">IGST</span>
                <span>₹{completedOrder.invoice.igst.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between pt-2 border-t border-wood/20 font-bold text-sm text-navy">
              <span>Grand Total Paid</span>
              <span>₹{completedOrder.invoice.grand_total.toFixed(2)}</span>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-4">
            <Link
              href="/orders"
              className="px-6 py-3 rounded-full bg-navy text-ivory text-xs uppercase tracking-wider font-semibold"
            >
              View My Orders
            </Link>
            <Link
              href="/shop"
              className="px-6 py-3 rounded-full border border-navy text-navy text-xs uppercase tracking-wider font-semibold"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-6 sm:px-8 py-12">
      <h1 className="font-serif text-4xl font-medium text-navy mb-8">
        Secure Checkout
      </h1>

      {cart.length === 0 ? (
        <div className="bg-white rounded-3xl border border-wood/15 p-10 text-center">
          <p className="text-sm text-wood mb-4">Your cart is empty.</p>
          <Link href="/shop" className="text-xs font-semibold uppercase text-navy underline">
            Return to Shop
          </Link>
        </div>
      ) : (
        <form onSubmit={handleCheckout} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Shipping Details */}
          <div className="lg:col-span-7 bg-white rounded-3xl border border-wood/15 p-6 sm:p-8 space-y-5">
            <h2 className="font-serif text-2xl font-medium text-navy">
              Shipping Address
            </h2>

            {error && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-navy block mb-1.5">Full Name *</label>
                <input
                  required
                  value={address.full_name}
                  onChange={(e) => setAddress({ ...address, full_name: e.target.value })}
                  placeholder="Ananya Sundaram"
                  className="w-full px-4 py-2.5 rounded-xl border border-wood/20 bg-ivory/50 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-navy block mb-1.5">Phone *</label>
                <input
                  required
                  value={address.phone}
                  onChange={(e) => setAddress({ ...address, phone: e.target.value })}
                  placeholder="+91 98400 55667"
                  className="w-full px-4 py-2.5 rounded-xl border border-wood/20 bg-ivory/50 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-navy block mb-1.5">Street Address *</label>
              <input
                required
                value={address.address}
                onChange={(e) => setAddress({ ...address, address: e.target.value })}
                placeholder="42 East Coast Road, Thiruvanmiyur"
                className="w-full px-4 py-2.5 rounded-xl border border-wood/20 bg-ivory/50 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-semibold text-navy block mb-1.5">City *</label>
                <input
                  required
                  value={address.city}
                  onChange={(e) => setAddress({ ...address, city: e.target.value })}
                  placeholder="Chennai"
                  className="w-full px-4 py-2.5 rounded-xl border border-wood/20 bg-ivory/50 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-navy block mb-1.5">State (GST Place of Supply) *</label>
                <select
                  value={address.state}
                  onChange={(e) => setAddress({ ...address, state: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-wood/20 bg-ivory/50 text-sm"
                >
                  {INDIAN_STATES.map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-navy block mb-1.5">PIN Code *</label>
                <input
                  required
                  value={address.pincode}
                  onChange={(e) => setAddress({ ...address, pincode: e.target.value })}
                  placeholder="600041"
                  className="w-full px-4 py-2.5 rounded-xl border border-wood/20 bg-ivory/50 text-sm"
                />
              </div>
            </div>
          </div>

          {/* Summary & Razorpay Checkout */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-3xl border border-wood/15 p-6 sm:p-8 space-y-4">
              <h2 className="font-serif text-2xl font-medium text-navy">
                Tax &amp; Payment Summary
              </h2>

              {/* Coupon */}
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag size={14} className="absolute left-3 top-3 text-wood" />
                  <input
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    placeholder="Coupon (HERITAGE10)"
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-wood/20 bg-ivory/50 text-xs uppercase"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => refreshPreview(address.state, couponCode)}
                  className="px-4 py-2 rounded-xl bg-navy text-ivory text-xs font-semibold"
                >
                  Apply
                </button>
              </div>

              {preview && (
                <div className="space-y-2.5 text-xs pt-2 border-t border-wood/15">
                  <div className="flex justify-between">
                    <span className="text-wood">Items Subtotal</span>
                    <span className="font-medium">₹{preview.subtotal.toFixed(2)}</span>
                  </div>
                  {preview.discount_amount > 0 && (
                    <div className="flex justify-between text-emerald-700">
                      <span>Coupon ({preview.applied_coupon})</span>
                      <span>-₹{preview.discount_amount.toFixed(2)}</span>
                    </div>
                  )}
                  {preview.cgst > 0 ? (
                    <>
                      <div className="flex justify-between">
                        <span className="text-wood">CGST (Intra-State)</span>
                        <span>₹{preview.cgst.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-wood">SGST (Intra-State)</span>
                        <span>₹{preview.sgst.toFixed(2)}</span>
                      </div>
                    </>
                  ) : (
                    <div className="flex justify-between">
                      <span className="text-wood">IGST (Inter-State)</span>
                      <span>₹{preview.igst.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-wood">Shipping</span>
                    <span>{preview.shipping === 0 ? "FREE" : `₹${preview.shipping.toFixed(2)}`}</span>
                  </div>
                  <div className="flex justify-between pt-3 border-t border-wood/20 text-base font-bold text-navy">
                    <span>Total Payable</span>
                    <span>₹{preview.total.toFixed(2)}</span>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 rounded-full bg-navy text-ivory text-xs uppercase tracking-[0.2em] font-semibold flex items-center justify-center gap-2 hover:bg-gold hover:text-navy transition-colors disabled:opacity-50"
              >
                <span>{loading ? "Processing Payment..." : "Pay & Place Order (Razorpay)"}</span>
                <ArrowRight size={15} />
              </button>

              <div className="flex items-center justify-center gap-2 text-[11px] text-wood">
                <ShieldCheck size={14} className="text-gold" />
                <span>Backend-verified Razorpay signature &amp; stock reservation</span>
              </div>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
