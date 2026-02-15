import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import socketClient from "../api/socket";
import Users from "./admin/users";
import { validateName, validateEmail, validatePassword, validatePasswordMatch } from "../utils/validation";


function AdminDashboard() {
  const navigate = useNavigate();
  const [counts, setCounts] = useState({ users: 0, trainers: 0, workouts: 0 });
  const [userTimeline, setUserTimeline] = useState([]); // [{ date: '2026-01-01', count: 3 }, ...]
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '', role: 'member' });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    let mounted = true;

    const fetchCounts = async () => {
      try {
        const [usersRes, workoutsRes] = await Promise.all([
          api.get('/users'),
          api.get('/workouts'),
        ]);

        if (!mounted) return;

        const users = Array.isArray(usersRes.data) ? usersRes.data : [];
        const workouts = Array.isArray(workoutsRes.data) ? workoutsRes.data : [];
        const trainers = users.filter((u) => u.role === 'trainer').length;

        // compute daily counts for the last 14 days
        const days = 14;
        const today = new Date();
        // initialize map with 0 counts
        const map = {};
        for (let i = days - 1; i >= 0; i--) {
          const d = new Date(today);
          d.setDate(today.getDate() - i);
          const key = d.toISOString().slice(0, 10);
          map[key] = 0;
        }

        users.forEach((u) => {
          const created = u.createdAt || u.created_at || u.created || null;
          if (!created) return;
          const d = new Date(created);
          const key = d.toISOString().slice(0, 10);
          if (key in map) map[key] += 1;
        });

        const timeline = Object.keys(map).map((date) => ({ date, count: map[date] }));

        setCounts({ users: users.length, trainers, workouts: workouts.length });
        setUserTimeline(timeline);
      } catch (err) {
        // ignore errors for counts
      }
    };

    fetchCounts();
    // listen for server-side changes and refresh counts
    socketClient.on('users:changed', fetchCounts);
    const id = setInterval(fetchCounts, 5000);
    return () => {
      mounted = false;
      clearInterval(id);
      socketClient.off('users:changed', fetchCounts);
    };
  }, []);

  return (
    <div className="relative min-h-screen w-full px-4 pb-12 pt-24 sm:px-6 lg:px-8">
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-slate-950 via-black to-slate-950" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(900px_500px_at_20%_10%,rgba(99,102,241,0.16),transparent_60%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(900px_500px_at_85%_85%,rgba(56,189,248,0.10),transparent_60%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(700px_420px_at_40%_90%,rgba(245,158,11,0.07),transparent_60%)]" />

      <div className="relative z-10 mx-auto max-w-6xl space-y-8">
        <div className="mx-auto max-w-2xl text-center mb-6">
          <h1 className="text-2xl font-extrabold text-slate-50">Admin Dashboard</h1>
          <p className="mt-1 text-sm text-slate-300">
            Manage users, assign trainers and oversee workouts from one place.
          </p>
        </div>

        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl bg-slate-900/60 p-4 shadow-sm ring-1 ring-slate-800">
            <p className="text-xs font-semibold uppercase tracking-wide text-amber-300">Users</p>
            <p className="mt-3 text-2xl font-bold text-slate-50">{counts?.users ?? '—'}</p>
            <p className="mt-1 text-xs text-slate-400">Total registered users</p>
          </div>

          <div className="rounded-2xl bg-slate-900/60 p-4 shadow-sm ring-1 ring-slate-800">
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-300">Trainers</p>
            <p className="mt-3 text-2xl font-bold text-slate-50">{counts?.trainers ?? '—'}</p>
            <p className="mt-1 text-xs text-slate-400">Active trainers</p>
          </div>

          <div className="rounded-2xl bg-slate-900/60 p-4 shadow-sm ring-1 ring-slate-800">
            <p className="text-xs font-semibold uppercase tracking-wide text-sky-300">Workouts</p>
            <p className="mt-3 text-2xl font-bold text-slate-50">{counts?.workouts ?? '—'}</p>
            <p className="mt-1 text-xs text-slate-400">Total workouts</p>
          </div>
        </div>

        {/* user timeline chart */}
        <div className="rounded-3xl border border-white/10 bg-black/25 p-4 shadow-sm shadow-black/70 ring-1 ring-white/10">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-slate-200">Users (last 14 days)</h3>
              <p className="mt-1 text-xs text-slate-400">New users per day</p>
            </div>
            <div className="text-xs text-slate-400">Total: {counts.users}</div>
          </div>

          <div className="mt-4">
            {userTimeline.length === 0 ? (
              <div className="h-28 flex items-center justify-center text-sm text-slate-400">No data</div>
            ) : (
              <div className="h-40 w-full">
                <svg viewBox="0 0 600 160" preserveAspectRatio="none" className="w-full h-full">
                  {/* compute points */}
                  {(() => {
                    const paddingLeft = 40;
                    const paddingRight = 20;
                    const paddingTop = 10;
                    const paddingBottom = 20;
                    const w = 600 - paddingLeft - paddingRight;
                    const h = 160 - paddingTop - paddingBottom;
                    const max = Math.max(...userTimeline.map((t) => t.count), 1);
                    const stepX = w / Math.max(userTimeline.length - 1, 1);

                    const points = userTimeline.map((t, i) => {
                      const x = paddingLeft + i * stepX;
                      const y = paddingTop + (1 - t.count / max) * h;
                      return { x, y, label: t.date, value: t.count };
                    });

                    const path = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');

                    // area path for subtle fill
                    const areaPath = `${points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ')} L ${paddingLeft + w} ${paddingTop + h} L ${paddingLeft} ${paddingTop + h} Z`;

                    return (
                      <g>
                        <path d={areaPath} fill="url(#grad)" opacity="0.12" />
                        <path d={path} fill="none" stroke="#60A5FA" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
                        {points.map((p, idx) => (
                          <g key={idx}>
                            <circle cx={p.x} cy={p.y} r={3.5} fill="#60A5FA" />
                          </g>
                        ))}
                        {/* x labels */}
                        {points.map((p, idx) => (
                          <text key={'t' + idx} x={p.x} y={150} textAnchor="middle" fontSize="10" fill="#94A3B8">{p.label.slice(5)}</text>
                        ))}
                      </g>
                    );
                  })()}

                  <defs>
                    <linearGradient id="grad" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="0%" stopColor="#60A5FA" stopOpacity="0.14" />
                      <stop offset="100%" stopColor="#60A5FA" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                </svg>
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <div className="rounded-2xl bg-slate-900/60 p-4 shadow-sm ring-1 ring-slate-800">
              <h2 className="text-sm font-semibold text-slate-200">Users</h2>
              <p className="mt-1 text-xs text-slate-400">Manage and review user accounts below.</p>
              <div className="mt-4">
                <Users />
              </div>
            </div>
          </div>
          <aside className="order-first rounded-2xl bg-slate-900/60 p-4 shadow-sm ring-1 ring-slate-800 lg:order-last space-y-4 h-72 overflow-y-auto">
            <div>
              <h3 className="text-sm font-semibold text-slate-200">Quick Actions</h3>
              <div className="mt-3 flex flex-col gap-2">
                <button
                  onClick={() => navigate('/admin/plans')}
                  className="w-full rounded-md bg-amber-500/95 px-3 py-2 text-sm font-semibold text-slate-900 hover:bg-amber-400"
                >
                  Manage Plans
                </button>

                <button
                  onClick={() => navigate('/admin/workouts')}
                  className="w-full rounded-md border border-slate-700 bg-transparent px-3 py-2 text-sm font-semibold text-slate-200 hover:border-white"
                >
                  View Workouts
                </button>

                <button
                  onClick={() => navigate('/admin/assign-trainer')}
                  className="w-full rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
                >
                  Assign Trainer
                </button>
                <button
                  onClick={() => setShowCreateModal(true)}
                  className="w-full mt-2 rounded-md bg-emerald-500 px-3 py-2 text-sm font-semibold text-slate-900 hover:bg-emerald-400"
                >
                  Create User
                </button>
                <button
                  onClick={() => navigate('/admin/reviews')}
                  className="w-full mt-2 rounded-md bg-rose-500 px-3 py-2 text-sm font-semibold text-slate-900 hover:bg-rose-400"
                >
                  Manage Reviews
                </button>
                <button
                onClick={() => navigate('/admin/messages')}
                className="w-full rounded-md border border-slate-700 bg-transparent px-3 py-2 text-sm font-semibold text-slate-200 hover:border-white"
              >
                Contact Messages
              </button>
              </div>
            </div>
          </aside>
        </div>

        {/* create user modal */}
        {showCreateModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div className="absolute inset-0 bg-black/60" onClick={() => !creating && setShowCreateModal(false)} />
            <div className="relative z-10 w-full max-w-md rounded-2xl bg-slate-900/95 p-6 ring-1 ring-white/10 shadow-lg">
              <h3 className="text-lg font-semibold text-slate-50">Create New User</h3>
              <p className="mt-1 text-xs text-slate-400">Register a new user as a trainer or member.</p>

              <div className="mt-4 space-y-3">
                <div>
                  <label className="block text-xs text-slate-300">Name</label>
                  <input
                    className="mt-1 w-full rounded-md bg-slate-800/60 px-3 py-2 text-sm text-slate-200 ring-1 ring-slate-700"
                    value={form.name}
                    onChange={(e) => { setForm({ ...form, name: e.target.value }); setErrors({ ...errors, name: null }); }}
                    disabled={creating}
                  />
                  {errors.name && <div className="mt-1 text-xs text-rose-400">{errors.name}</div>}
                </div>

                <div>
                  <label className="block text-xs text-slate-300">Email</label>
                  <input
                    className="mt-1 w-full rounded-md bg-slate-800/60 px-3 py-2 text-sm text-slate-200 ring-1 ring-slate-700"
                    value={form.email}
                    onChange={(e) => { setForm({ ...form, email: e.target.value }); setErrors({ ...errors, email: null }); }}
                    disabled={creating}
                    type="email"
                  />
                  {errors.email && <div className="mt-1 text-xs text-rose-400">{errors.email}</div>}
                </div>

                <div>
                  <label className="block text-xs text-slate-300">Password</label>
                  <input
                    className="mt-1 w-full rounded-md bg-slate-800/60 px-3 py-2 text-sm text-slate-200 ring-1 ring-slate-700"
                    value={form.password}
                    onChange={(e) => { setForm({ ...form, password: e.target.value }); setErrors({ ...errors, password: null }); }}
                    disabled={creating}
                    type="password"
                  />
                  {errors.password && <div className="mt-1 text-xs text-rose-400">{errors.password}</div>}
                </div>

                <div>
                  <label className="block text-xs text-slate-300">Confirm Password</label>
                  <input
                    className="mt-1 w-full rounded-md bg-slate-800/60 px-3 py-2 text-sm text-slate-200 ring-1 ring-slate-700"
                    value={form.confirmPassword}
                    onChange={(e) => { setForm({ ...form, confirmPassword: e.target.value }); setErrors({ ...errors, confirmPassword: null }); }}
                    disabled={creating}
                    type="password"
                  />
                  {errors.confirmPassword && <div className="mt-1 text-xs text-rose-400">{errors.confirmPassword}</div>}
                </div>

                <div>
                  <label className="block text-xs text-slate-300">Role</label>
                  <select
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                    className="mt-1 w-full rounded-md bg-slate-800/60 px-3 py-2 text-sm text-slate-200 ring-1 ring-slate-700"
                    disabled={creating}
                  >
                    <option value="member">Member</option>
                    <option value="trainer">Trainer</option>
                  </select>
                </div>

                <div className="mt-4 flex items-center justify-end gap-2">
                  <button
                    className="rounded-md bg-transparent px-3 py-2 text-sm font-medium text-slate-300 hover:underline"
                    onClick={() => !creating && setShowCreateModal(false)}
                    disabled={creating}
                  >
                    Cancel
                  </button>
                  <button
                    className="rounded-md bg-emerald-500 px-3 py-2 text-sm font-semibold text-slate-900 hover:bg-emerald-400"
                    onClick={async () => {
                      if (creating) return;
                      // validate
                      const e = {};
                      const n = validateName(form.name);
                      if (!n.valid) e.name = n.message;
                      const em = validateEmail(form.email);
                      if (!em.valid) e.email = em.message;
                      const pw = validatePassword(form.password, { minLength: 6 });
                      if (!pw.valid) e.password = pw.message;
                      const pm = validatePasswordMatch(form.password, form.confirmPassword);
                      if (!pm.valid) e.confirmPassword = pm.message;

                      if (Object.keys(e).length > 0) {
                        setErrors(e);
                        return;
                      }

                      try {
                        setCreating(true);
                        const payload = {
                          name: form.name.trim(),
                          email: form.email.trim(),
                          password: form.password,
                          role: form.role,
                        };
                        await api.post('/users/register', payload);
                        // update counts locally
                        setCounts((c) => ({ ...c, users: (c.users || 0) + 1, trainers: c.trainers + (form.role === 'trainer' ? 1 : 0) }));
                        setShowCreateModal(false);
                        setForm({ name: '', email: '', password: '', confirmPassword: '', role: 'member' });
                        setErrors({});
                        // notify users list to refresh without a full reload
                        try { window.dispatchEvent(new Event('users:refresh')); } catch (e) { /* no-op */ }
                      } catch (err) {
                        const data = err?.response?.data;
                        const msg = data?.message || 'Failed to create user';
                        // map common server validation to field errors
                        if (/email/i.test(msg)) {
                          setErrors({ email: msg });
                        } else {
                          setErrors({ general: msg });
                        }
                        setCreating(false);
                      }
                    }}
                    disabled={creating}
                  >
                    {creating ? 'Creating…' : 'Create User'}
                  </button>
                </div>
                {errors.general && <div className="mt-2 text-sm text-rose-400">{errors.general}</div>}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;