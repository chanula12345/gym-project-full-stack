import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

export default function AdminPlans() {
  const navigate = useNavigate();
  const [plans, setPlans] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await api.get('/plans/admin');
        setPlans(res.data || []);
      } catch (err) {
        console.error(err);
        setError('Failed to load plans');
      }
    };
    fetch();
  }, []);

  return (
    <div className="relative min-h-screen w-full px-4 pb-12 pt-24 sm:px-6 lg:px-8">
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-slate-950 via-black to-slate-950" />
      <div className="relative z-10 mx-auto max-w-6xl space-y-8">
        <div className="mx-auto max-w-2xl text-center mb-6">
          <h1 className="text-2xl font-extrabold text-slate-50">Admin – All Plans</h1>
          <p className="mt-1 text-sm text-slate-300">Browse workout plans created across the platform.</p>
        </div>

        <div className="mx-auto max-w-5xl">
          <div className="mb-6 flex items-center justify-between">
            <div />
            <div>
              <button onClick={() => navigate('/admin')} className="rounded-full border border-slate-700 bg-transparent px-3 py-2 text-xs font-semibold text-slate-200">Back to Admin</button>
            </div>
          </div>

          {error && <p className="text-rose-400">{error}</p>}

          <div className="grid gap-4">
            {plans.map((plan) => (
              <div key={plan._id} className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-semibold text-slate-50">{plan.title}</p>
                    {plan.createdBy && <p className="text-xs text-slate-400">Owner: {plan.createdBy.name || plan.createdBy.email} {plan.createdAt ? `• ${new Date(plan.createdAt).toLocaleString()}` : ''}</p>}
                    {plan.description && <p className="mt-2 text-sm text-slate-300">{plan.description}</p>}
                  </div>

                  {plan.exercises && plan.exercises.length > 0 && (
                    <div className="text-sm text-slate-300">
                      <p className="font-medium text-slate-200">Exercises</p>
                      <p>{plan.exercises.map(e => e.name || e).join(', ')}</p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
