"use client";

import React, { useEffect, useState } from "react";
import { ecomApi } from "@/lib/api-client";

const STATUSES = ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);

  const load = () => {
    ecomApi.getAdminOrders().then(setOrders).catch(console.error);
  };

  useEffect(load, []);

  const updateStatus = async (id: string, status: string) => {
    await ecomApi.updateOrderStatus(id, {
      status,
      courier: status === "shipped" ? "Delhivery" : undefined,
      tracking_number: status === "shipped" ? `DLV${Date.now().toString().slice(-8)}` : undefined,
    });
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-medium text-navy">Order Management</h1>
        <p className="text-xs text-wood">Update fulfillment states, shipments, and tracking numbers.</p>
      </div>

      <div className="bg-white rounded-2xl border border-wood/15 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-ivory border-b border-wood/15 text-wood uppercase">
            <tr>
              <th className="px-5 py-3.5">Order #</th>
              <th className="px-5 py-3.5">Customer &amp; City</th>
              <th className="px-5 py-3.5">Total</th>
              <th className="px-5 py-3.5">Payment</th>
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5 text-right">Update</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-wood/10">
            {orders.map((o) => (
              <tr key={o.id}>
                <td className="px-5 py-3.5 font-mono font-bold text-navy">{o.order_number}</td>
                <td className="px-5 py-3.5">
                  <span className="font-semibold block">{o.address?.full_name}</span>
                  <span className="text-wood">{o.address?.city}, {o.address?.state}</span>
                </td>
                <td className="px-5 py-3.5 font-semibold">₹{o.total.toFixed(2)}</td>
                <td className="px-5 py-3.5 uppercase">{o.payment_status}</td>
                <td className="px-5 py-3.5">
                  <span className="px-2.5 py-0.5 rounded-full bg-gold/20 text-navy font-bold uppercase text-[10px]">
                    {o.status}
                  </span>
                </td>
                <td className="px-5 py-3.5 text-right">
                  <select
                    value={o.status}
                    onChange={(e) => updateStatus(o.id, e.target.value)}
                    className="px-3 py-1.5 rounded-xl border border-wood/20 bg-ivory/60 text-xs font-medium"
                  >
                    {STATUSES.map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
