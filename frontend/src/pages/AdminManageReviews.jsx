import { useEffect, useState } from 'react';
import api from '../api/axios';

function AdminManageReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filterName, setFilterName] = useState('');
  const [filterRating, setFilterRating] = useState('any');
  const [members, setMembers] = useState([]);
  const [selectedMember, setSelectedMember] = useState('any');
  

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

  const fetchReviews = async () => {
    try {
      setLoading(true);
      const res = await api.get('/reviews');
      setReviews(res.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchMembers = async () => {
    try {
      const res = await api.get('/users/members');
      setMembers(res.data || []);
    } catch (err) {
      console.error('fetchMembers error', err?.response?.data || err.message || err);
    }
  };

  useEffect(() => { fetchReviews(); fetchMembers(); }, []);

  const filteredReviews = (() => {
    const memberId = selectedMember;
    return reviews
      .filter(r => {
        if (memberId && memberId !== 'any') {
          const authorId = r.author && (r.author._id || r.author) ? String(r.author._id || r.author) : '';
          if (authorId !== String(memberId)) return false;
        }
        if (filterRating && filterRating !== 'any') {
          const n = Number(filterRating);
          return (r.rating || 0) === n;
        }
        return true;
      })
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  })();

  const handleDelete = async (id) => {
    if (!confirm('Delete this review? This cannot be undone.')) return;
    try {
      await api.delete(`/reviews/${id}`);
      fetchReviews();
    } catch (err) {
      console.error(err);
      alert(err?.response?.data?.message || 'Failed to delete review');
    }
  };

  
  // render content separately to avoid nested ternary JSX complexity
  const content = loading ? (
    <div className="text-sm text-slate-300">Loading…</div>
  ) : reviews.length === 0 ? (
    <div className="rounded-2xl border border-dashed border-white/15 bg-black/20 px-4 py-4 text-sm text-slate-200/70 ring-1 ring-white/10">No reviews found.</div>
  ) : (
    <div className="grid gap-4">
      {filteredReviews.map((r) => (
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
          {r.rating && <div className="mt-3 text-yellow-400">{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</div>}

          <div className="mt-3 flex gap-2">
            <button onClick={() => handleDelete(r._id)} className="rounded-md bg-rose-600 px-3 py-1 text-xs font-semibold text-white hover:bg-rose-500">Delete</button>
          </div>
        </article>
      ))}
    </div>
  );

  return (
    <div className="relative min-h-screen w-full overflow-hidden px-4 pb-12 pt-24 sm:px-6 lg:px-8">
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-slate-950 via-black to-slate-950" />
      <div className="relative z-10 mx-auto max-w-6xl space-y-8">
        <div className="mx-auto max-w-2xl text-center">
          <h1 className="text-2xl font-extrabold text-slate-50">Manage Reviews</h1>
          <p className="mt-1 text-sm text-slate-300">Edit or delete user reviews.</p>
        </div>

        <div className="space-y-4 rounded-3xl border border-white/10 bg-black/25 p-5 shadow-sm shadow-black/70 ring-1 ring-white/10">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <select value={selectedMember} onChange={(e) => setSelectedMember(e.target.value)} className="rounded-md bg-slate-900/60 px-3 py-2 text-sm text-slate-200 ring-1 ring-slate-700">
                <option value="any">All members</option>
                {members.map(m => (
                  <option key={m._id} value={m._id}>{m.name || m.email}</option>
                ))}
              </select>
              <select value={filterRating} onChange={(e) => setFilterRating(e.target.value)} className="rounded-md bg-slate-900/60 px-3 py-2 text-sm text-slate-200 ring-1 ring-slate-700">
                <option value="any">Any rating</option>
                <option value="5">5 stars</option>
                <option value="4">4 stars</option>
                <option value="3">3 stars</option>
                <option value="2">2 stars</option>
                <option value="1">1 star</option>
              </select>
              <button onClick={() => { setSelectedMember('any'); setFilterRating('any'); }} className="ml-2 rounded-md bg-transparent px-3 py-2 text-sm font-medium text-slate-300 hover:underline">Clear</button>
            </div>
          </div>

          {content}
        </div>
      </div>
    </div>
  );
}

export default AdminManageReviews;
