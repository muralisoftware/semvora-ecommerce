"use client";

import React, { useEffect, useState } from "react";
import { ecomApi } from "@/lib/api-client";

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<any[]>([]);
  const [form, setForm] = useState({ code: "", discount_type: "percent", discount_value: 15, min_order_amount: 500 });

  const load = () => ecomApi.getCoupons().then(setCoupons).catch(console.error);
  useEffect(() => { load(); }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await ecomApi.createCoupon(form);
    setForm({ code: "", discount_type: "percent", discount_value: 15, min_order_amount: 500 });
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="font-serif text-3xl font-medium text-navy">Coupons &amp; Promotions</h1>

      <form onSubmit={handleCreate} className="bg-white rounded-2xl border border-wood/15 p-6 grid grid-cols-1 sm:grid-cols-5 gap-3 text-xs items-end">
        <input
          required
          placeholder="CODE (e.g. FESTIVE15)"
          value={form.code}
          onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
          className="px-3.5 py-2.5 rounded-xl border border-wood/20 uppercase"
        />
        <select
          value={form.discount_type}
          onChange={(e) => setForm({ ...form, discount_type: e.target.value })}
          className="px-3.5 py-2.5 rounded-xl border border-wood/20"
        >
          <option value="percent">Percent (%)</option>
          <option value="fixed">Fixed (₹)</option>
        </select>
        <input
          type="number"
          required
          placeholder="Value"
          value={form.discount_value}
          onChange={(e) => setForm({ ...form, discount_value: Number(e.target.value) })}
          className="px-3.5 py-2.5 rounded-xl border border-wood/20"
        />
        <input
          type="number"
          placeholder="Min Order (₹)"
          value={form.min_order_amount}
          onChange={(e) => setForm({ ...form, min_order_amount: Number(e.target.value) })}
          className="px-3.5 py-2.5 rounded-xl border border-wood/20"
        />
        <button type="submit" className="py-2.5 px-4 rounded-xl bg-navy text-ivory font-semibold uppercase">
          Add Coupon
        </button>
      </form>

      <div className="bg-white rounded-2xl border border-wood/15 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-ivory border-b border-wood/15 text-wood uppercase">
            <tr>
              <th className="px-5 py-3.5">Code</th>
              <th className="px-5 py-3.5">Type</th>
              <th className="px-5 py-3.5">Value</th>
              <th className="px-5 py-3.5">Min Order</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-wood/10">
            {coupons.map((c) => (
              <tr key={c.id}>
                <td className="px-5 py-3.5 font-mono font-bold text-navy">{c.code}</td>
                <td className="px-5 py-3.5 uppercase">{c.discount_type}</td>
                <td className="px-5 py-3.5 font-semibold">
                  {c.discount_type === "percent" ? `${c.discount_value}%` : `₹${c.discount_value}`}
                </td>
                <td className="px-5 py-3.5">₹{c.min_order_amount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
