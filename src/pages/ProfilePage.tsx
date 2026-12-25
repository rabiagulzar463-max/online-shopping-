import React, { useState } from 'react';
import {
  PAKISTANI_CITIES,
  PAKISTANI_UNIVERSITIES,
  STITCH_IMAGES,
  formatPkr,
} from '../data/storeData';
import { useStore } from '../context/StoreContext';
import { SafeImage } from '../components/SafeImage';

export function ProfilePage() {
  const { user, orders, navigate, updateUserProfile, signOut } = useStore();

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [university, setUniversity] = useState(
    user?.university || PAKISTANI_UNIVERSITIES[0]
  );
  const [city, setCity] = useState(user?.city || PAKISTANI_CITIES[0].name);
  const [hostelAddress, setHostelAddress] = useState(user?.hostelAddress || '');

  if (!user) {
    return (
      <main className="flex-1 max-w-2xl w-full mx-auto px-4 sm:px-6 py-12 text-center">
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-10 flex flex-col items-center gap-4">
          <span className="material-symbols-outlined text-4xl text-primary" aria-hidden="true">
            account_circle
          </span>
          <h1 className="font-headline text-headline-md text-on-surface">
            Sign in to view your Student Profile
          </h1>
          <p className="font-body text-body-md text-on-surface-variant">
            Manage saved hostel addresses, track active COD shipments, and access verified `.edu.pk` discounts.
          </p>
          <button
            type="button"
            onClick={() => navigate('auth')}
            className="px-6 py-3 rounded-full bg-primary text-on-primary font-label text-label-lg cursor-pointer"
          >
            Go to Login / Sign Up
          </button>
        </div>
      </main>
    );
  }

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserProfile({ name, phone, university, city, hostelAddress });
    setEditing(false);
  };

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 flex flex-col gap-8">
      <section className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 flex flex-wrap items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full border-2 border-primary overflow-hidden shrink-0">
            <SafeImage
              src={user.avatar || STITCH_IMAGES.avatarStudent}
              alt={user.name}
              fallbackIcon="person"
              className="w-full h-full object-cover"
            />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-headline text-headline-md text-on-surface">
                {user.name}
              </h1>
              {user.verifiedStudent && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label text-label-md">
                  <span className="material-symbols-outlined text-sm" aria-hidden="true">
                    verified
                  </span>
                  <span>Verified Student</span>
                </span>
              )}
            </div>
            <p className="font-body text-body-md text-on-surface-variant">
              {user.department} · {user.university}
            </p>
            <p className="font-mono text-mono-md text-primary mt-0.5">{user.email}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setEditing((prev) => !prev)}
            className="px-4 py-2 rounded-full bg-surface-container-low border border-outline-variant text-on-surface font-label text-label-md hover:border-primary cursor-pointer"
          >
            {editing ? 'Cancel Edit' : 'Edit Hostel Address'}
          </button>
          <button
            type="button"
            onClick={signOut}
            className="px-4 py-2 rounded-full bg-error-container text-on-error-container font-label text-label-md hover:opacity-90 cursor-pointer"
          >
            Sign Out
          </button>
        </div>
      </section>

      {editing && (
        <form
          onSubmit={handleSave}
          className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          <div>
            <label className="block font-label text-label-md text-on-surface mb-1">
              Full Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg bg-surface-container-low border border-outline-variant px-3.5 py-2 font-body text-body-md"
            />
          </div>
          <div>
            <label className="block font-label text-label-md text-on-surface mb-1">
              Phone Number
            </label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full rounded-lg bg-surface-container-low border border-outline-variant px-3.5 py-2 font-mono text-mono-md"
            />
          </div>
          <div>
            <label className="block font-label text-label-md text-on-surface mb-1">
              University
            </label>
            <select
              value={university}
              onChange={(e) => setUniversity(e.target.value)}
              className="w-full rounded-lg bg-surface-container-low border border-outline-variant px-3.5 py-2 font-body text-body-md"
            >
              {PAKISTANI_UNIVERSITIES.map((u) => (
                <option key={u} value={u}>
                  {u}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block font-label text-label-md text-on-surface mb-1">
              City
            </label>
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full rounded-lg bg-surface-container-low border border-outline-variant px-3.5 py-2 font-body text-body-md"
            >
              {PAKISTANI_CITIES.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-2">
            <label className="block font-label text-label-md text-on-surface mb-1">
              Saved Hostel / Home Address
            </label>
            <input
              type="text"
              value={hostelAddress}
              onChange={(e) => setHostelAddress(e.target.value)}
              className="w-full rounded-lg bg-surface-container-low border border-outline-variant px-3.5 py-2 font-body text-body-md"
            />
          </div>
          <div className="md:col-span-2 flex justify-end">
            <button
              type="submit"
              className="px-6 py-2.5 rounded-full bg-primary text-on-primary font-label text-label-lg cursor-pointer"
            >
              Save Changes
            </button>
          </div>
        </form>
      )}

      {/* Order History */}
      <section className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-headline text-title-lg text-on-surface">
            Your Campus Orders ({orders.length})
          </h2>
          <button
            type="button"
            onClick={() => navigate('shop')}
            className="font-label text-label-md text-primary hover:underline cursor-pointer"
          >
            Order More Gear
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-start border-collapse">
            <thead>
              <tr className="border-b border-outline-variant text-on-surface-variant font-label text-label-md">
                <th className="py-3 pe-4 text-start">Order ID</th>
                <th className="py-3 pe-4 text-start">Date</th>
                <th className="py-3 pe-4 text-start">Courier</th>
                <th className="py-3 pe-4 text-start">Status</th>
                <th className="py-3 pe-4 text-end">Total (PKR)</th>
                <th className="py-3 text-end">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant font-body text-body-md">
              {orders.map((ord) => (
                <tr key={ord.id}>
                  <td className="py-3.5 pe-4 font-mono text-mono-md text-primary">
                    {ord.trackingCode}
                  </td>
                  <td className="py-3.5 pe-4 text-on-surface-variant tabular-nums">
                    {ord.createdAt}
                  </td>
                  <td className="py-3.5 pe-4">{ord.courier}</td>
                  <td className="py-3.5 pe-4">
                    <span className="font-label text-label-md text-on-surface">
                      {ord.status}
                    </span>
                  </td>
                  <td className="py-3.5 pe-4 text-end font-label tabular-nums">
                    {formatPkr(ord.totalPkr)}
                  </td>
                  <td className="py-3.5 text-end">
                    <button
                      type="button"
                      onClick={() =>
                        navigate('track', { trackingCode: ord.trackingCode })
                      }
                      className="px-3.5 py-1.5 rounded-full bg-surface-container-low border border-outline-variant text-primary font-label text-label-md hover:border-primary cursor-pointer"
                    >
                      Track
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
