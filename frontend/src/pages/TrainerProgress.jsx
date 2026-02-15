import { useEffect, useState } from "react";
import api from "../api/axios";

const TrainerProgress = () => {
  const [progress, setProgress] = useState([]);

  useEffect(() => {
    const fetchProgress = async () => {
      const res = await api.get("/progress/trainer");
      setProgress(res.data);
    };
    fetchProgress();
  }, []);

  return (
    <div className="min-h-[70vh] w-full px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <div className="mb-6">
          <h1 className="text-2xl font-extrabold text-slate-50">Member Progress</h1>
          <p className="mt-1 text-sm text-slate-300">Review notes and stats from your assigned members.</p>
        </div>

        {progress.length === 0 ? (
          <p className="rounded-lg border border-dashed border-slate-700 bg-slate-900/60 px-4 py-3 text-sm text-slate-400">No member progress yet.</p>
        ) : (
          <ul className="space-y-4">
            {progress.map((p) => (
              <li key={p._id} className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-semibold text-slate-50">{p.user?.name || p.user?.email}</p>
                    <p className="text-xs text-slate-400">{new Date(p.date).toLocaleDateString()}</p>
                  </div>

                  <div className="text-sm text-slate-300">
                    {p.weight && <div>Weight: {p.weight}</div>}
                    {p.reps && <div>Reps: {p.reps}</div>}
                  </div>
                </div>

                {p.notes && <div className="mt-3 text-sm text-slate-300">Notes: <span className="text-slate-200">{p.notes}</span></div>}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default TrainerProgress;