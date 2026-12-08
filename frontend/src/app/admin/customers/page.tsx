"use client";

import React, { useEffect, useState } from "react";
import { ecomApi } from "@/lib/api-client";

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<any[]>([]);

  useEffect(() => {
    ecomApi.getCustomers().then(setCustomers).catch(console.error);
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="font-serif text-3xl font-medium text-navy">Customers</h1>
      <div className="bg-white rounded-2xl border border-wood/15 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-ivory border-b border-wood/15 text-wood uppercase">
            <tr>
              <th className="px-5 py-3.5">Name</th>
              <th className="px-5 py-3.5">Email</th>
              <th className="px-5 py-3.5">Phone</th>
              <th className="px-5 py-3.5">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-wood/10">
            {customers.map((c) => (
              <tr key={c.id}>
                <td className="px-5 py-3.5 font-semibold text-navy">{c.name}</td>
                <td className="px-5 py-3.5">{c.email}</td>
                <td className="px-5 py-3.5">{c.phone || "—"}</td>
                <td className="px-5 py-3.5 uppercase font-bold text-emerald-700">{c.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
