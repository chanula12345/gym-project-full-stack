import { useEffect, useState } from "react";
import api from "../api/axios";
import { useNavigate } from "react-router-dom";

function MemberDashboard() {
  const navigate = useNavigate();
  const [workouts, setWorkouts] = useState([]);
  const [plans, setPlans] = useState([]);
  const [error, setError] = useState("");
  const isBrowser = typeof window !== 'undefined';
  const token = isBrowser && localStorage.getItem('token');
  const [myReviews, setMyReviews] = useState([]);
  const [reviewsError, setReviewsError] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editingText, setEditingText] = useState("");
  const [editingRating, setEditingRating] = useState(5);
  const [editingFiles, setEditingFiles] = useState(null);
  const [editingRemove, setEditingRemove] = useState([]);
  // backend base URL for images
  const backendBase = (() => {
    try {
      let b = api.defaults.baseURL || '';
      if (b.endsWith('/api')) b = b.slice(0, -4);
      return b.replace(/\/$/, '');
    } catch (e) { return ''; }
  })();
  const makeImageUrl = (imgPath) => {
    if (!imgPath) return imgPath;
    if (/^https?:\/\//.test(imgPath)) return imgPath;
    return `${backendBase}${imgPath}`;
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const workoutsRes = await api.get("/workouts/member");
        const plansRes = await api.get("/plans/member");

        if (Array.isArray(workoutsRes.data)) {
          setWorkouts(workoutsRes.data);
        } else {
          setWorkouts([]);
        }

        if (Array.isArray(plansRes.data)) {
          setPlans(plansRes.data);
        } else {
          setPlans([]);
        }
        // fetch member's reviews
        try {
          const headers = {};
          if (token) headers.Authorization = `Bearer ${token}`;
          // try member endpoint first
          const reviewsRes = await api.get('/reviews/me', { headers });
          setMyReviews(Array.isArray(reviewsRes.data) ? reviewsRes.data : []);
        } catch (err) {
          console.warn('GET /reviews/me failed, falling back to GET /reviews + filtering', err?.response?.status);
          try {
            // fallback: fetch all reviews and filter by current user id
            const profileRes = await api.get('/users/me', { headers: token ? { Authorization: `Bearer ${token}` } : {} });
            const userId = profileRes?.data?._id || profileRes?.data?.id;
            const allRes = await api.get('/reviews');
            const arr = Array.isArray(allRes.data) ? allRes.data : [];
            const mine = arr.filter(r => r.author && (r.author._id === userId || r.author === userId));
            setMyReviews(mine);
          } catch (e) {
            console.error('Fallback fetch failed', e);
            const msg = err?.response?.data?.message || err.message || 'Failed to load your reviews';
            setReviewsError(msg);
          }
        }
      } catch (err) {
        console.error(err);
        setError("Failed to load member data");
      }
    };

    fetchData();
  }, []);

  return (
    <div className="relative min-h-screen w-full overflow-hidden px-4 pb-12 pt-24 sm:px-6 lg:px-8">
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-slate-950 via-black to-slate-950" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(900px_500px_at_20%_10%,rgba(99,102,241,0.16),transparent_60%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(900px_500px_at_85%_85%,rgba(56,189,248,0.10),transparent_60%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(700px_420px_at_40%_90%,rgba(245,158,11,0.07),transparent_60%)]" />

        <div className="relative z-10 mx-auto max-w-6xl space-y-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-amber-300">
            Member
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-50 sm:text-4xl">
            Dashboard
          </h1>
          <p className="mt-2 text-sm text-slate-200/70 sm:text-base">
            View your assigned plans, workouts, progress, and schedule.
          </p>
        </div>

        <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-black/25 p-4 shadow-sm shadow-black/70 ring-1 ring-white/10 backdrop-blur-xl sm:p-5">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-amber-400/50 via-indigo-500/40 to-sky-400/30" />
          <div className="pointer-events-none absolute -left-16 -top-16 h-48 w-48 rounded-full bg-indigo-500/10 blur-3xl" />

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-2xl bg-black/25 ring-1 ring-white/10">
                <svg
                  viewBox="0 0 24 24"
                  className="h-5 w-5 text-amber-300"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M13 10V3L4 14h7v7l9-11h-7z"
                  />
                </svg>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-200/70">
                  Quick actions
                </p>
                <p className="mt-1 text-xs text-slate-200/55">
                  Jump to progress or schedule.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => navigate("/member/progress")}
                className="inline-flex items-center justify-center rounded-full bg-indigo-500 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-white shadow-md shadow-indigo-500/35 transition will-change-transform hover:-translate-y-0.5 hover:bg-indigo-400 hover:shadow-indigo-500/45 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
              >
                My progress
              </button>
              <button
                onClick={() => navigate("/member/schedule")}
                className="inline-flex items-center justify-center rounded-full border border-white/15 bg-black/20 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-slate-50 shadow-sm shadow-black/50 transition will-change-transform hover:-translate-y-0.5 hover:border-white/30 hover:bg-black/30 focus:outline-none focus:ring-2 focus:ring-slate-200/20"
              >
                My schedule
              </button>
            </div>
          </div>
        </div>

      {/* ---------------- workout plans ---------------- */}
      <section className="space-y-4 rounded-3xl border border-white/10 bg-black/25 p-5 shadow-sm shadow-black/70 ring-1 ring-white/10 backdrop-blur-xl sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-2xl bg-black/25 ring-1 ring-white/10">
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5 text-indigo-300"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9 5H7a2 2 0 00-2 2v2m4-4h8a2 2 0 012 2v2M9 5v14m0 0H7a2 2 0 01-2-2v-2m4 4h8a2 2 0 002-2v-2M17 5v14"
                />
              </svg>
            </div>
            <div>
              <h2 className="text-lg font-semibold text-slate-50">My workout plans</h2>
              <p className="mt-1 text-xs text-slate-200/60">
                Your assigned programs and exercise lists.
              </p>
            </div>
          </div>

          <span className="inline-flex w-fit items-center rounded-full border border-white/10 bg-black/25 px-3 py-1 text-xs font-semibold text-slate-200/70 ring-1 ring-white/10">
            {plans.length} plan{plans.length === 1 ? "" : "s"}
          </span>
        </div>

        {plans.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-white/15 bg-black/20 px-4 py-4 text-sm text-slate-200/70 ring-1 ring-white/10">
            No workout plans assigned yet.
          </p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {plans.map((plan) => (
              <article
                key={plan._id}
                className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-black/25 p-5 shadow-sm shadow-black/70 ring-1 ring-white/10 backdrop-blur-xl transition will-change-transform hover:-translate-y-0.5 hover:border-white/15 hover:bg-black/30"
              >
                <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-indigo-500/70 via-sky-400/40 to-transparent" />
                <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-indigo-500/10 blur-3xl transition group-hover:bg-indigo-500/15" />

                <div className="mb-2 flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-50">
                      {plan.title}
                    </h3>
                    {plan.description && (
                      <p className="mt-1 text-xs text-slate-200/65">
                        {plan.description}
                      </p>
                    )}
                  </div>
                  {plan.durationWeeks && (
                    <span className="inline-flex items-center rounded-full bg-indigo-500/10 px-2 py-0.5 text-[10px] font-medium text-indigo-300 ring-1 ring-indigo-500/40">
                      {plan.durationWeeks} week{plan.durationWeeks === 1 ? "" : "s"}
                    </span>
                  )}
                </div>

                <div className="mt-3 text-xs text-slate-300">
                  <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-200/70">
                    Exercises
                  </p>
                  {Array.isArray(plan.exercises) && plan.exercises.length > 0 ? (
                    <ul className="space-y-1 text-slate-300">
                      {plan.exercises.map((exercise, index) => {
                        const label = exercise && typeof exercise === 'object' ? (exercise.name || exercise.title) : exercise;
                        return (
                          <li
                            key={index}
                            className="flex items-center gap-2 rounded-lg bg-black/20 px-2.5 py-1.5 ring-1 ring-white/10"
                          >
                            <span className="inline-block h-1.5 w-1.5 rounded-full bg-indigo-400" />
                            <span>{label}</span>
                          </li>
                        );
                      })}
                    </ul>
                  ) : (
                    <p className="text-slate-200/50">No exercises added to this plan.</p>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* ---------------- my workouts ---------------- */}
      <section className="space-y-4 rounded-3xl border border-white/10 bg-black/25 p-5 shadow-sm shadow-black/70 ring-1 ring-white/10 backdrop-blur-xl sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-2xl bg-black/25 ring-1 ring-white/10">
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5 text-sky-300"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M8 7V5a2 2 0 012-2h4a2 2 0 012 2v2M5 7h14a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V9a2 2 0 012-2z"
                />
              </svg>
            </div>
            <div>
              <h2 className="text-lg font-semibold text-slate-50">My workouts</h2>
              <p className="mt-1 text-xs text-slate-200/60">
                Sessions assigned to you right now.
              </p>
            </div>
          </div>

          <span className="inline-flex w-fit items-center rounded-full border border-white/10 bg-black/25 px-3 py-1 text-xs font-semibold text-slate-200/70 ring-1 ring-white/10">
            {workouts.length} workout{workouts.length === 1 ? "" : "s"}
          </span>
        </div>

        {error && (
          <p className="rounded-2xl border border-rose-700/60 bg-rose-950/60 px-4 py-4 text-sm text-rose-200 shadow-sm shadow-black/70 ring-1 ring-rose-700/30 backdrop-blur-xl">
            {error}
          </p>
        )}

        {!error && workouts.length === 0 && (
          <p className="rounded-2xl border border-dashed border-white/15 bg-black/20 px-4 py-4 text-sm text-slate-200/70 ring-1 ring-white/10">
            No workouts assigned yet.
          </p>
        )}

        {workouts.length > 0 && (
          <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {workouts.map((w) => (
              <li
                key={w._id}
                className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-black/25 p-5 text-sm shadow-sm shadow-black/70 ring-1 ring-white/10 backdrop-blur-xl transition will-change-transform hover:-translate-y-0.5 hover:border-white/15 hover:bg-black/30"
              >
                <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-sky-400/60 via-indigo-500/40 to-transparent" />
                <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-sky-500/10 blur-3xl transition group-hover:bg-sky-500/15" />

                <div className="mb-2 flex items-start justify-between gap-3">
                  <p className="font-semibold text-slate-50">{w.title}</p>
                  {w.duration && (
                    <span className="shrink-0 rounded-full border border-white/10 bg-black/25 px-2 py-0.5 text-[10px] font-semibold text-slate-200/70 ring-1 ring-white/10">
                      {w.duration} min
                    </span>
                  )}
                </div>

                {w.notes && (
                  <div className="mt-2 text-xs text-slate-200/75">
                    Notes: <span className="text-slate-50">{w.notes}</span>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
        </section>

        {/* ---------------- my reviews ---------------- */}
        <section className="space-y-4 rounded-3xl border border-white/10 bg-black/25 p-5 shadow-sm shadow-black/70 ring-1 ring-white/10 backdrop-blur-xl sm:p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-2xl bg-black/25 ring-1 ring-white/10">
                <svg viewBox="0 0 24 24" className="h-5 w-5 text-amber-300" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 7v4a2 2 0 002 2h3" />
                </svg>
              </div>
              <div>
                <h2 className="text-lg font-semibold text-slate-50">My reviews</h2>
                <p className="mt-1 text-xs text-slate-200/60">Reviews you've posted — edit or delete them here.</p>
              </div>
            </div>
            <span className="inline-flex w-fit items-center rounded-full border border-white/10 bg-black/25 px-3 py-1 text-xs font-semibold text-slate-200/70 ring-1 ring-white/10">{myReviews.length} review{myReviews.length===1? '': 's'}</span>
          </div>

          {reviewsError && (
            <p className="rounded-2xl border border-rose-700/60 bg-rose-950/60 px-4 py-4 text-sm text-rose-200 shadow-sm shadow-black/70 ring-1 ring-rose-700/30 backdrop-blur-xl">{reviewsError}</p>
          )}

          {myReviews.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-white/15 bg-black/20 px-4 py-4 text-sm text-slate-200/70 ring-1 ring-white/10">You haven't posted any reviews yet.</p>
          ) : (
            <div className="grid gap-4">
              {myReviews.map((r) => (
                <article key={r._id} className="group relative overflow-hidden rounded-2xl border border-white/10 bg-black/25 p-4 text-sm shadow-sm shadow-black/70 ring-1 ring-white/10 backdrop-blur-xl">
                  <div className="mb-2 flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-slate-50">{r.author?.name || 'You'}</p>
                      <p className="text-xs text-slate-400">{new Date(r.createdAt).toLocaleString()}</p>
                    </div>
                    <div className="flex gap-2">
                      {editingId !== r._id && (
                        <>
                          <button onClick={() => { setEditingId(r._id); setEditingText(r.text || ''); setEditingRating(r.rating || 5); setEditingFiles(null); setEditingRemove([]); }} className="rounded-full border border-white/10 bg-black/20 px-3 py-1 text-xs text-slate-200">Edit</button>
                          <button onClick={async () => { if (!confirm('Delete this review?')) return; try { await api.delete(`/reviews/${r._id}`); setMyReviews(prev => prev.filter(x => x._id !== r._id)); } catch (e) { alert(e?.response?.data?.message || 'Failed to delete'); } }} className="rounded-full border border-red-600 bg-black/20 px-3 py-1 text-xs text-red-300">Delete</button>
                        </>
                      )}
                    </div>
                  </div>

                    {editingId === r._id ? (
                    <div className="space-y-3">
                      <textarea value={editingText} onChange={(e) => setEditingText(e.target.value)} rows={3} className="w-full rounded-md bg-slate-900/60 p-3 text-slate-100" />
                      <div>
                        <p className="text-sm text-slate-200 mb-2">Existing images</p>
                        <div className="mb-3 grid auto-cols-fr grid-flow-col gap-3 overflow-x-auto">
                          {(r.images || []).map((img, idx) => {
                            const removed = editingRemove.includes(img);
                            return (
                              <div key={idx} className="relative">
                                <img src={makeImageUrl(img)} alt={`review-${idx}`} className={`h-24 w-auto rounded-md object-cover ${removed ? 'opacity-40' : ''}`} />
                                <label className={`absolute left-2 top-2 inline-flex items-center gap-2 rounded-full bg-black/40 px-2 py-1 text-xs ${removed ? 'text-rose-300' : 'text-slate-100'}`}>
                                  <input type="checkbox" checked={removed} onChange={(e) => {
                                    setEditingRemove(prev => {
                                      if (e.target.checked) return [...prev, img];
                                      return prev.filter(x => x !== img);
                                    });
                                  }} />
                                  Remove
                                </label>
                              </div>
                            );
                          })}
                        </div>
                        <label className="block text-sm font-medium text-slate-200">Add new images (optional)</label>
                        <input type="file" accept="image/*" multiple onChange={(e) => setEditingFiles(e.target.files)} className="mt-2" />
                      </div>
                      <div className="flex items-center gap-3">
                        <select value={editingRating} onChange={(e) => setEditingRating(Number(e.target.value))} className="rounded-md bg-slate-900/60 p-2 text-slate-100">
                          {[5,4,3,2,1].map(n => <option key={n} value={n}>{n} star{n>1? 's' : ''}</option>)}
                        </select>
                        <button onClick={async () => {
                          try {
                            const formData = new FormData();
                            formData.append('text', editingText);
                            formData.append('rating', editingRating);
                            // include removeImages entries
                            if (editingRemove && editingRemove.length) {
                              // append as JSON string and also as individual fields for safety
                              formData.append('removeImages', JSON.stringify(editingRemove));
                              for (let i = 0; i < editingRemove.length; i++) formData.append('removeImages', editingRemove[i]);
                            }
                            if (editingFiles && editingFiles.length) {
                              for (let i = 0; i < editingFiles.length; i++) formData.append('images', editingFiles[i]);
                            }
                            const headers = {};
                            if (token) headers.Authorization = `Bearer ${token}`;
                            const res = await api.put(`/reviews/${r._id}`, formData, { headers });
                            setMyReviews(prev => prev.map(p => p._id === r._id ? res.data : p));
                            setEditingId(null);
                            setEditingFiles(null);
                            setEditingRemove([]);
                          } catch (e) { console.error(e); alert(e?.response?.data?.message || 'Failed to save'); }
                        }} className="inline-flex items-center justify-center rounded-full bg-indigo-500 px-4 py-2 text-sm font-semibold text-white">Save</button>
                        <button onClick={() => { setEditingId(null); setEditingRemove([]); setEditingFiles(null); }} className="inline-flex items-center justify-center rounded-full border border-white/10 bg-black/20 px-4 py-2 text-sm text-slate-200">Cancel</button>
                      </div>
                    </div>
                  ) : (
                    <>
                      {Array.isArray(r.images) && r.images.length > 0 && (
                        <div className="mb-3 grid auto-cols-fr grid-flow-col gap-3 overflow-x-auto">
                          {r.images.map((img, idx) => (
                            <img key={idx} src={makeImageUrl(img)} alt={`review-${idx}`} className="h-24 w-auto rounded-md object-cover" />
                          ))}
                        </div>
                      )}

                      <div className="mt-1 text-slate-200">{r.text}</div>
                      {r.rating && <div className="mt-3 text-yellow-400">{'★'.repeat(r.rating)}{'☆'.repeat(5-r.rating)}</div>}
                    </>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default MemberDashboard;