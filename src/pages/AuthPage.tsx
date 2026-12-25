import React, { useState } from 'react';
import { PAKISTANI_UNIVERSITIES } from '../data/storeData';
import { useStore } from '../context/StoreContext';
import { UserRole } from '../types/store';

export function AuthPage() {
  const { signInDemo, navigate, showToast } = useStore();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('ayesha.khan@seecs.nust.edu.pk');
  const [password, setPassword] = useState('••••••••');
  const [university, setUniversity] = useState(PAKISTANI_UNIVERSITIES[0]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const isEdu = email.toLowerCase().includes('.edu.pk');
    signInDemo('student', {
      name: mode === 'signup' && name.trim() ? name.trim() : 'Ayesha Khan',
      email: email.trim(),
      university,
      verifiedStudent: isEdu,
    });
    if (!isEdu) {
      showToast('Signed in! Verify a .edu.pk email anytime for extra student drops.', 'info');
    }
    navigate('profile');
  };

  const handleRoleAccess = (role: UserRole, destination: 'profile' | 'admin' | 'delivery') => {
    signInDemo(role);
    navigate(destination);
  };

  return (
    <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <section className="lg:col-span-7 bg-surface-container-lowest border border-outline-variant rounded-xl p-6 sm:p-8 flex flex-col gap-6">
        <div className="flex items-center gap-2 p-1 bg-surface-container-low rounded-full self-start border border-outline-variant">
          <button
            type="button"
            onClick={() => setMode('login')}
            className={`px-5 py-1.5 rounded-full font-label text-label-md transition-colors cursor-pointer ${
              mode === 'login'
                ? 'bg-primary text-on-primary'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setMode('signup')}
            className={`px-5 py-1.5 rounded-full font-label text-label-md transition-colors cursor-pointer ${
              mode === 'signup'
                ? 'bg-primary text-on-primary'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            Create Student Account
          </button>
        </div>

        <div>
          <h1 className="font-headline text-headline-md text-on-surface">
            {mode === 'login'
              ? 'Welcome back to Smart Shopping'
              : 'Verify your Pakistani university account'}
          </h1>
          <p className="font-body text-body-md text-on-surface-variant mt-1">
            Use your <span className="font-mono text-primary">.edu.pk</span> email for instant campus verification and CAMPUS20 privileges.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {mode === 'signup' && (
            <div>
              <label
                htmlFor="auth-name"
                className="block font-label text-label-md text-on-surface mb-1"
              >
                Full Name
              </label>
              <input
                id="auth-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Bilal Ahmed"
                className="w-full rounded-lg bg-surface-container-low border border-outline-variant px-3.5 py-2.5 font-body text-body-md focus:outline-none focus:border-primary"
              />
            </div>
          )}

          <div>
            <label
              htmlFor="auth-email"
              className="block font-label text-label-md text-on-surface mb-1"
            >
              University or Personal Email
            </label>
            <input
              id="auth-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@university.edu.pk"
              className="w-full rounded-lg bg-surface-container-low border border-outline-variant px-3.5 py-2.5 font-mono text-mono-md focus:outline-none focus:border-primary"
            />
          </div>

          {mode === 'signup' && (
            <div>
              <label
                htmlFor="auth-uni"
                className="block font-label text-label-md text-on-surface mb-1"
              >
                University Campus
              </label>
              <select
                id="auth-uni"
                value={university}
                onChange={(e) => setUniversity(e.target.value)}
                className="w-full rounded-lg bg-surface-container-low border border-outline-variant px-3.5 py-2.5 font-body text-body-md focus:outline-none focus:border-primary"
              >
                {PAKISTANI_UNIVERSITIES.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label
              htmlFor="auth-pass"
              className="block font-label text-label-md text-on-surface mb-1"
            >
              Password
            </label>
            <input
              id="auth-pass"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg bg-surface-container-low border border-outline-variant px-3.5 py-2.5 font-body text-body-md focus:outline-none focus:border-primary"
            />
          </div>

          <button
            type="submit"
            className="mt-2 w-full py-3 rounded-full bg-primary text-on-primary font-label text-label-lg hover:bg-primary-container transition-colors cursor-pointer"
          >
            {mode === 'login' ? 'Sign In' : 'Create Verified Account'}
          </button>
        </form>
      </section>

      {/* Portal Switcher Card */}
      <aside className="lg:col-span-5 bg-surface-container-lowest border border-outline-variant rounded-xl p-6 flex flex-col gap-4">
        <h2 className="font-headline text-title-lg text-on-surface">
          Quick Portal Access
        </h2>
        <p className="font-body text-body-md text-on-surface-variant">
          Switch directly into any Smart Shopping workspace role to manage orders, inventory, or campus courier drops.
        </p>

        <div className="flex flex-col gap-3 pt-1">
          <button
            type="button"
            onClick={() => handleRoleAccess('student', 'profile')}
            className="p-4 rounded-xl bg-surface-container-low border border-outline-variant hover:border-primary text-start flex items-center justify-between gap-3 transition-colors cursor-pointer"
          >
            <div>
              <p className="font-title text-title-md text-on-surface">
                Student Account (NUST H-12)
              </p>
              <p className="font-body text-label-md text-on-surface-variant">
                Verified .edu.pk profile &amp; order history
              </p>
            </div>
            <span className="material-symbols-outlined text-primary" aria-hidden="true">
              school
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleRoleAccess('admin', 'admin')}
            className="p-4 rounded-xl bg-surface-container-low border border-outline-variant hover:border-primary text-start flex items-center justify-between gap-3 transition-colors cursor-pointer"
          >
            <div>
              <p className="font-title text-title-md text-on-surface">
                Store Admin Dashboard
              </p>
              <p className="font-body text-label-md text-on-surface-variant">
                Manage PKR pricing, stock &amp; courier dispatch
              </p>
            </div>
            <span className="material-symbols-outlined text-primary" aria-hidden="true">
              admin_panel_settings
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleRoleAccess('delivery', 'delivery')}
            className="p-4 rounded-xl bg-surface-container-low border border-outline-variant hover:border-primary text-start flex items-center justify-between gap-3 transition-colors cursor-pointer"
          >
            <div>
              <p className="font-title text-title-md text-on-surface">
                Delivery Staff Dashboard
              </p>
              <p className="font-body text-label-md text-on-surface-variant">
                Update rider drops &amp; record COD cash collected
              </p>
            </div>
            <span className="material-symbols-outlined text-primary" aria-hidden="true">
              local_shipping
            </span>
          </button>
        </div>
      </aside>
    </main>
  );
}
