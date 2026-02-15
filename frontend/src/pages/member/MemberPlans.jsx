import { useEffect, useState } from "react";
import api from "../../api/axios";

const MemberPlans = () => {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchPlans = async () => {
    try {
      const res = await api.get("/plans/member");
      setPlans(res.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlans();
  }, []);

  if (loading) return <p className="text-slate-300">Loading plans...</p>;

  return (
    <div className="relative min-h-screen w-full px-4 pb-12 pt-24 sm:px-6 lg:px-8">
      <div className="relative z-10 mx-auto max-w-6xl space-y-8">
        <div className="mx-auto max-w-2xl text-center mb-6">
          <h1 className="text-2xl font-extrabold text-slate-50">My Plans</h1>
          <p className="mt-1 text-sm text-slate-300">Plans assigned to you by your trainer.</p>
        </div>

        {plans.length === 0 ? (
          <div className="rounded-2xl border-dashed border-white/10 bg-black/20 p-6 text-center text-slate-400">No workout plans assigned yet.</div>
        ) : (
          <ul className="space-y-4">
            {plans.map((plan) => (
              <li key={plan._id} className="rounded-2xl border border-white/10 bg-black/25 p-4 shadow-sm shadow-black/70 ring-1 ring-white/10">
                <p className="font-semibold text-slate-50">{plan.title}</p>
                {plan.description && <p className="mt-1 text-xs text-slate-400">{plan.description}</p>}
                <p className="mt-2 text-xs text-slate-400">Duration: {plan.durationWeeks} weeks</p>

                <div className="mt-3">
                  <p className="text-sm font-semibold text-slate-200">Exercises</p>
                  <ul className="mt-1 text-sm text-slate-300 list-disc list-inside">
                    {plan.exercises.map((e, i) => {
                      const label = e && typeof e === 'object' ? (e.name || e.title) : e;
                      return <li key={i}>{label}</li>;
                    })}
                  </ul>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default MemberPlans;