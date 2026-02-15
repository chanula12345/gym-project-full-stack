import { useEffect, useState } from "react";
import api from "../api/axios";


const MemberProgress = () => {
  const [progress, setProgress] = useState([]);
  const [notes, setNotes] = useState("");
  const [weight, setWeight] = useState("");
  const [reps, setReps] = useState("");
  const [editingId, setEditingId] = useState(null);

  const fetchProgress = async () => {
    const res = await api.get("/progress");
    setProgress(res.data);
  };

  useEffect(() => {
    fetchProgress();
  }, []);

  const addProgress = async () => {
    await api.post("/progress", {
      notes,
      weight,
      reps,
    });

    setNotes("");
    setWeight("");
    setReps("");
    fetchProgress();
  };

  const deleteProgress = async (id) => {
    if (!window.confirm("Delete this progress entry?")) return;
    await api.delete(`/progress/${id}`);
    fetchProgress();
  };

  const updateProgress = async (id) => {
  await api.put(`/progress/${id}`, {
    notes,
    weight,
    reps,
  });

  setEditingId(null);
  setNotes("");
  setWeight("");
  setReps("");
  fetchProgress();
};

  return (
    <div className="space-y-8 pt-24">
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-50">
          My progress
        </h1>
        <p className="text-sm text-slate-400">
          Log today&apos;s effort and watch your journey add up over time.
        </p>
      </div>

      {/* add progress form */}
      <div className="mx-auto max-w-2xl rounded-2xl bg-slate-900/80 p-6 shadow-lg shadow-slate-950/60 ring-1 ring-slate-800/80">
        <h2 className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-300">
          Add progress
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Keep it simple: a few notes, today&apos;s weight, and key reps.
        </p>

        <div className="mt-4 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-300">
              Notes
            </label>
            <textarea
              rows={3}
              placeholder="How did this session feel? What did you hit?"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="block w-full rounded-lg border border-slate-700 bg-slate-900/70 px-3 py-2 text-sm text-slate-100 placeholder-slate-500 outline-none ring-0 transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/60"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Weight (kg)
              </label>
              <input
                type="number"
                placeholder="e.g. 70"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                className="block w-full rounded-lg border border-slate-700 bg-slate-900/70 px-3 py-2 text-sm text-slate-100 placeholder-slate-500 outline-none ring-0 transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/60"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Reps
              </label>
              <input
                type="number"
                placeholder="e.g. 10"
                value={reps}
                onChange={(e) => setReps(e.target.value)}
                className="block w-full rounded-lg border border-slate-700 bg-slate-900/70 px-3 py-2 text-sm text-slate-100 placeholder-slate-500 outline-none ring-0 transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/60"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
            type="button"
            onClick={() =>
              editingId ? updateProgress(editingId) : addProgress()
            }
            className="inline-flex items-center rounded-lg bg-indigo-500 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-white"
          >
            {editingId ? "Update entry" : "Save entry"}
          </button>
          </div>
        </div>
      </div>

      {/* progress history */}
      <div className="mx-auto max-w-4xl space-y-4">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-lg font-semibold text-slate-50">Progress history</h2>
          <span className="text-xs text-slate-500">
            {progress.length} entr{progress.length === 1 ? "y" : "ies"}
          </span>
        </div>

        {progress.length === 0 ? (
          <p className="rounded-lg border border-dashed border-slate-700 bg-slate-900/60 px-4 py-3 text-sm text-slate-400">
            No progress logged yet. Log your first session above.
          </p>
        ) : (
          <ul className="space-y-3">
            {progress.map((p) => (
              <li
                key={p._id}
                className="flex flex-col justify-between gap-2 rounded-xl border border-slate-800 bg-slate-900/80 p-4 text-sm shadow-sm shadow-slate-950/50 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                    {new Date(p.date).toLocaleDateString()}
                  </p>
                  <div className="mt-1 text-xs text-slate-300">
                    {p.notes && <div className="text-slate-200">Notes: {p.notes}</div>}
                    {p.weight && (
                      <div className="text-slate-300">Weight: {p.weight} kg</div>
                    )}
                    {p.reps && <div className="text-slate-300">Reps: {p.reps}</div>}
                  </div>
                </div>

                <div className="flex gap-2">
                <button
                  onClick={() => {
                    setEditingId(p._id);
                    setNotes(p.notes || "");
                    setWeight(p.weight || "");
                    setReps(p.reps || "");
                  }}
                  className="rounded-lg border border-indigo-500/70 bg-indigo-900/40 px-3 py-1.5 text-xs font-semibold text-indigo-100"
                >
                  Update
                </button>

                <button
                  onClick={() => deleteProgress(p._id)}
                  className="rounded-lg border border-rose-500/70 bg-rose-900/40 px-3 py-1.5 text-xs font-semibold text-rose-100"
                >
                  Delete
                </button>
              </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default MemberProgress;