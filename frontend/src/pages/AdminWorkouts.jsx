import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

const AdminWorkouts = () => {
  const navigate = useNavigate();
  const [workouts, setWorkouts] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchWorkouts = async () => {
      try {
        const res = await api.get("/workouts");
        setWorkouts(res.data);
      } catch {
        setError("Failed to load workouts");
      }
    };

    fetchWorkouts();
  }, []);

  return (
    <div className="relative min-h-screen w-full px-4 pb-12 pt-24 sm:px-6 lg:px-8">
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-slate-950 via-black to-slate-950" />
      <div className="relative z-10 mx-auto max-w-6xl space-y-8">
        <div className="mx-auto max-w-2xl text-center mb-6">
          <h1 className="text-2xl font-extrabold text-slate-50">Admin – All Workouts</h1>
          <p className="mt-1 text-sm text-slate-300">Browse and review workouts created across the platform.</p>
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
            {workouts.map((workout) => (
              <div key={workout._id} className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-semibold text-slate-50">{workout.title}</p>
                    {workout.createdBy && <p className="text-xs text-slate-400">Owner: {workout.createdBy.name || workout.createdBy.email} {workout.createdAt ? `• ${new Date(workout.createdAt).toLocaleString()}` : ''}</p>}
                  </div>

                  {workout.exercises && workout.exercises.length > 0 && (
                    <div className="text-sm text-slate-300">
                      <p className="font-medium text-slate-200">Exercises</p>
                      <p>{workout.exercises.join(', ')}</p>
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
};

export default AdminWorkouts;