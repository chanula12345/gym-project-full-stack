import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import LogoutButton from "../components/LogoutButton";

function MemberSchedule() {
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchSchedule = async () => {
      try {
        const res = await api.get("/schedules/member");

        if (Array.isArray(res.data)) {
          setSchedules(res.data);
        } else {
          setSchedules([]);
        }
      } catch (err) {
        console.error(err);
        // If not authenticated, redirect to login
        if (err?.response?.status === 401) {
          navigate('/login');
          return;
        }

        setError(err?.response?.data?.message || "Failed to load schedule");
      } finally {
        setLoading(false);
      }
    };

    fetchSchedule();
  }, []);

  if (loading) return <p className="text-slate-300">Loading…</p>;

  return (
    <div className="relative min-h-screen w-full px-4 pb-12 pt-24 sm:px-6 lg:px-8">
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-slate-950 via-black to-slate-950" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(900px_500px_at_20%_10%,rgba(99,102,241,0.16),transparent_60%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(900px_500px_at_85%_85%,rgba(56,189,248,0.10),transparent_60%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(700px_420px_at_40%_90%,rgba(245,158,11,0.07),transparent_60%)]" />

      <div className="relative z-10 mx-auto max-w-6xl space-y-8">
        <div className="mx-auto max-w-2xl text-center mb-6">
          <h1 className="text-2xl font-extrabold text-slate-50">My Schedule</h1>
          <p className="mt-1 text-sm text-slate-300">Your upcoming workouts and assigned sessions.</p>
        </div>

        <div className="mx-auto max-w-4xl">
          {error && <p className="text-rose-400">{error}</p>}

          <section className="rounded-2xl bg-slate-900/60 p-4 shadow-sm ring-1 ring-slate-800">
            {schedules.length === 0 ? (
              <p className="rounded-lg border border-dashed border-slate-700 bg-slate-900/60 px-4 py-3 text-sm text-slate-400">No workouts scheduled yet.</p>
            ) : (
              <ul className="space-y-4">
                {schedules.map((s) => (
                  <li key={s._id} className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-slate-50">{(s.workout && (s.workout.title || s.workout.name)) || s.workout || 'Untitled workout'}</p>
                        <p className="text-xs text-slate-400">Date: {isNaN(new Date(s.scheduledDate).getTime()) ? 'Unknown' : new Date(s.scheduledDate).toLocaleString()}</p>
                        {s.workout && (s.workout.notes || s.notes) && <p className="mt-1 text-sm text-slate-300">Notes: {s.workout?.notes || s.notes}</p>}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

export default MemberSchedule;