"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Package, FileText } from "lucide-react";
import { ecomApi } from "@/lib/api-client";

export default function MyOrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [invoiceModal, setInvoiceModal] = useState<any>(null);

  useEffect(() => {
    ecomApi
      .getMyOrders()
      .then(setOrders)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const openInvoice = async (orderId: string) => {
    try {
      const inv = await ecomApi.getInvoice(orderId);
      setInvoiceModal(inv);
    } catch (err: any) {
      alert(err.message);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-6 sm:px-8 py-12">
      <h1 className="font-serif text-4xl font-medium text-navy mb-8">
        My Orders &amp; Tracking
      </h1>

      {loading ? (
        <p className="text-sm text-wood">Loading order history...</p>
      ) : error ? (
        <div className="bg-white rounded-3xl border border-wood/15 p-8 text-center">
          <p className="text-sm text-wood mb-4">Sign in to view your saved order history.</p>
          <Link
            href="/login"
            className="inline-block px-6 py-3 rounded-full bg-navy text-ivory text-xs uppercase tracking-wider font-semibold"
          >
            Sign In
          </Link>
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-white rounded-3xl border border-wood/15 p-10 text-center">
          <Package size={36} className="mx-auto text-gold mb-3" />
          <p className="text-sm text-wood">No orders placed yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((o) => (
            <div key={o.id} className="bg-white rounded-2xl border border-wood/15 p-6">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-wood/10">
                <div>
                  <span className="font-mono font-bold text-navy">{o.order_number}</span>
                  <span className="ml-3 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-gold/20 text-navy">
                    {o.status}
                  </span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="font-serif text-xl font-bold text-navy">
                    ₹{o.total.toFixed(2)}
                  </span>
                  <button
                    type="button"
                    onClick={() => openInvoice(o.id)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-navy text-xs font-semibold text-navy hover:bg-navy hover:text-ivory transition-colors"
                  >
                    <FileText size={13} />
                    <span>GST Invoice</span>
                  </button>
                </div>
              </div>

              <div className="pt-4 space-y-2 text-xs">
                {o.items.map((it: any) => (
                  <div key={it.id} className="flex justify-between text-ink/80">
                    <span>{it.name} × {it.quantity} (HSN {it.hsn_code})</span>
                    <span>₹{(it.price * it.quantity).toFixed(2)}</span>
                  </div>
                ))}
                {o.shipment?.tracking_number && (
                  <div className="pt-2 text-emerald-700 font-medium">
                    Courier: {o.shipment.courier} · Tracking: {o.shipment.tracking_number}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {invoiceModal && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          onClick={() => setInvoiceModal(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-lg w-full p-8 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-serif text-2xl text-navy">
                Tax Invoice {invoiceModal.invoice_number}
              </h3>
              <button onClick={() => setInvoiceModal(null)} className="text-xs font-bold">
                Close
              </button>
            </div>
            <p className="text-xs text-wood">
              Place of Supply: <strong>{invoiceModal.place_of_supply}</strong>
            </p>
            <div className="space-y-2 text-xs">
              {invoiceModal.items.map((it: any, idx: number) => (
                <div key={idx} className="flex justify-between border-b pb-1.5">
                  <span>{it.description} (HSN {it.hsn_code})</span>
                  <span>₹{it.taxable_value.toFixed(2)}</span>
                </div>
              ))}
              <div className="flex justify-between pt-2">
                <span>CGST / SGST / IGST</span>
                <span>
                  ₹{(invoiceModal.cgst + invoiceModal.sgst + invoiceModal.igst).toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between font-bold text-sm text-navy">
                <span>Grand Total</span>
                <span>₹{invoiceModal.grand_total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
