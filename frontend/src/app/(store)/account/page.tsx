"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { User, LogOut, MapPin } from "lucide-react";
import { ecomApi } from "@/lib/api-client";

export default function AccountPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<any>(null);

  useEffect(() => {
    ecomApi
      .getMe()
      .then(setProfile)
      .catch(() => router.push("/login"));
  }, []);

  const logout = () => {
    localStorage.removeItem("semvora_ecom_token");
    localStorage.removeItem("semvora_ecom_user");
    router.push("/login");
  };

  if (!profile) {
    return <div className="p-16 text-center text-sm text-wood">Loading account...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto px-6 sm:px-8 py-12 space-y-6">
      <div className="bg-white rounded-3xl border border-wood/15 p-8 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-navy text-gold flex items-center justify-center">
            <User size={24} />
          </div>
          <div>
            <h1 className="font-serif text-2xl font-medium text-navy">{profile.name}</h1>
            <p className="text-xs text-wood">{profile.email} · {profile.role.toUpperCase()}</p>
          </div>
        </div>
        <button
          onClick={logout}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-red-200 text-red-600 text-xs font-semibold hover:bg-red-50"
        >
          <LogOut size={14} />
          <span>Sign Out</span>
        </button>
      </div>

      <div className="bg-white rounded-3xl border border-wood/15 p-8">
        <h2 className="font-serif text-xl font-medium text-navy mb-4 flex items-center gap-2">
          <MapPin size={18} className="text-gold" />
          <span>Saved Addresses</span>
        </h2>
        {profile.addresses?.length ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {profile.addresses.map((a: any) => (
              <div key={a.id} className="p-4 rounded-2xl bg-ivory/60 border border-wood/15 text-xs space-y-1">
                <p className="font-bold text-navy">{a.full_name}</p>
                <p>{a.address}</p>
                <p>{a.city}, {a.state} – {a.pincode}</p>
                <p className="text-wood">{a.phone}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-wood">No saved addresses yet.</p>
        )}
      </div>
    </div>
  );
}
