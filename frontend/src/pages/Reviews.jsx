import { useEffect, useState } from 'react';
import api from '../api/axios';

function Reviews() {
  const [reviews, setReviews] = useState([]);
  const [text, setText] = useState('');
  const [rating, setRating] = useState(5);
  const [loading, setLoading] = useState(false);
  const [files, setFiles] = useState(null);
  const [sortRating, setSortRating] = useState('none');
  const isBrowser = typeof window !== 'undefined';
  const token = isBrowser && localStorage.getItem('token');
  const role = isBrowser && localStorage.getItem('role');
  // derive backend base URL from axios instance (remove trailing /api)
  const backendBase = (() => {
    try {
      let b = api.defaults.baseURL || '';
      if (b.endsWith('/api')) b = b.slice(0, -4);
      return b.replace(/\/$/, '');
    } catch (e) {
      return '';
    }
  })();
  const makeImageUrl = (imgPath) => {
    if (!imgPath) return imgPath;
    if (/^https?:\/\//.test(imgPath)) return imgPath;
    return `${backendBase}${imgPath}`;
  };

  const fetchReviews = async () => {
    try {
      const res = await api.get('/reviews');
      setReviews(res.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  // compute displayed reviews according to selected sort
  const displayedReviews = (() => {
    if (sortRating === 'rating_desc') return [...reviews].sort((a, b) => (b.rating || 0) - (a.rating || 0));
    if (sortRating === 'rating_asc') return [...reviews].sort((a, b) => (a.rating || 0) - (b.rating || 0));
    return reviews;
  })();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!token || role !== 'member') return alert('You must be logged in as a member to post a review');
    if (!text.trim()) return;
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('text', text.trim());
      formData.append('rating', rating);
      if (files && files.length) {
        for (let i = 0; i < files.length; i++) {
          formData.append('images', files[i]);
        }
      }

      await api.post('/reviews', formData);
      setText('');
      setRating(5);
      setFiles(null);
      const fileInput = document.querySelector('input[type=file]');
      if (fileInput) fileInput.value = null;
      fetchReviews();
    } catch (err) {
      console.error(err);
      alert(err?.response?.data?.message || 'Failed to post review');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden px-4 pb-12 pt-24 sm:px-6 lg:px-8">
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-slate-950 via-black to-slate-950" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(900px_500px_at_20%_10%,rgba(99,102,241,0.16),transparent_60%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(900px_500px_at_85%_85%,rgba(56,189,248,0.10),transparent_60%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(700px_420px_at_40%_90%,rgba(245,158,11,0.07),transparent_60%)]" />

      <div className="relative z-10 mx-auto max-w-6xl space-y-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-amber-300">Community</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-50 sm:text-4xl">Reviews</h1>
          <p className="mt-2 text-sm text-slate-200/70 sm:text-base">Read feedback from members or add your own review.</p>
        </div>

        <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-black/25 p-4 shadow-sm shadow-black/70 ring-1 ring-white/10 sm:p-5">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-amber-400/50 via-indigo-500/40 to-sky-400/30" />

          {token && role === 'member' ? (
            <form onSubmit={handleSubmit} className="mb-0 space-y-3">
              <label className="block text-sm font-medium text-slate-200">Your review</label>
              <textarea value={text} onChange={(e) => setText(e.target.value)} rows={4} className="w-full rounded-md bg-slate-900/60 p-3 text-slate-100" />
              <div>
                <label className="block text-sm font-medium text-slate-200">Upload images (optional)</label>
                <input type="file" accept="image/*" multiple onChange={(e) => setFiles(e.target.files)} className="mt-2" />
              </div>
              <div className="flex items-center gap-4">
                <label className="text-sm text-slate-300">Rating</label>
                <select value={rating} onChange={(e) => setRating(Number(e.target.value))} className="rounded-md bg-slate-900/60 p-2 text-slate-100">
                  {[5,4,3,2,1].map(n => (
                    <option key={n} value={n}>{n} star{n>1 ? 's' : ''}</option>
                  ))}
                </select>
                <button type="submit" disabled={loading} className="ml-auto inline-flex items-center justify-center rounded-full bg-indigo-500 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-indigo-500/35 transition hover:bg-indigo-400">
                  {loading ? 'Posting...' : 'Post review'}
                </button>
              </div>
            </form>
          ) : (
            <div className="text-sm text-slate-200/70">Log in as a member to post reviews. Reviews are visible to everyone.</div>
          )}
        </div>

        <section className="space-y-4 rounded-3xl border border-white/10 bg-black/25 p-5 shadow-sm shadow-black/70 ring-1 ring-white/10 backdrop-blur-xl sm:p-6">
          {displayedReviews.length === 0 && (
            <p className="rounded-2xl border border-dashed border-white/15 bg-black/20 px-4 py-4 text-sm text-slate-200/70 ring-1 ring-white/10">No reviews yet.</p>
          )}

          <div className="flex items-center justify-between">
            <div className="text-sm text-slate-300">Showing {displayedReviews.length} review{displayedReviews.length !== 1 ? 's' : ''}</div>
            <div className="flex items-center gap-2">
              <label className="text-sm text-slate-300">Sort by rating</label>
              <select
                value={sortRating}
                onChange={(e) => setSortRating(e.target.value)}
                className="rounded-md bg-slate-900/60 p-2 text-slate-100"
              >
                <option value="none">Default</option>
                <option value="rating_desc">Highest first</option>
                <option value="rating_asc">Lowest first</option>
              </select>
            </div>
          </div>

          <div className="grid gap-4">
            {displayedReviews.map((r) => (
              <article key={r._id} className="group relative overflow-hidden rounded-2xl border border-white/10 bg-black/25 p-4 text-sm shadow-sm shadow-black/70 ring-1 ring-white/10 backdrop-blur-xl">
                <div className="mb-2 flex items-center justify-between">
                  <div className="text-sm font-semibold text-slate-50">{r.author?.name || 'Member'}</div>
                  <div className="text-xs text-slate-400">{new Date(r.createdAt).toLocaleString()}</div>
                </div>

                {Array.isArray(r.images) && r.images.length > 0 && (
                  <div className="mb-3 grid auto-cols-fr grid-flow-col gap-3 overflow-x-auto">
                        {r.images.map((img, idx) => (
                          <img key={idx} src={makeImageUrl(img)} alt={`review-${idx}`} className="h-28 w-auto rounded-md object-cover" />
                        ))}
                  </div>
                )}

                <div className="mt-1 text-slate-200">{r.text}</div>
                {r.rating && <div className="mt-3 text-yellow-400">{'★'.repeat(r.rating)}{'☆'.repeat(5-r.rating)}</div>}
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

export default Reviews;
