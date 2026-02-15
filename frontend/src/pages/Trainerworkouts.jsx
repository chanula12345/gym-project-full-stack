import { useEffect, useState } from "react";
import Button from "../components/ui/button";
import api from "../api/axios";
import { validateNotEmpty } from "../utils/validation";

const TrainerWorkouts = () => {
  const [workouts, setWorkouts] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  // search
  const [searchTerm, setSearchTerm] = useState("");

  // modals
  const [showForm, setShowForm] = useState(false);
  const [showAssign, setShowAssign] = useState(false);

  // workout form
  const [editingId, setEditingId] = useState(null);
  const [title, setTitle] = useState("");
  const [duration, setDuration] = useState("");
  const [notes, setNotes] = useState("");
  const [exerciseInput, setExerciseInput] = useState("");
  const [exercises, setExercises] = useState([]);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  // assign
  const [selectedWorkoutId, setSelectedWorkoutId] = useState(null);
  const [selectedMemberId, setSelectedMemberId] = useState("");

  /* ---------------- fetch ---------------- */

  const fetchAll = async () => {
    const [w, m] = await Promise.all([
      api.get("/workouts/trainer"),
      api.get("/users/members"),
    ]);

    setWorkouts(w.data);
    setMembers(m.data);
    setLoading(false);
  };

  useEffect(() => {
    fetchAll();
  }, []);

  /* ---------------- create / edit ---------------- */

  const openCreate = () => {
    setEditingId(null);
    setTitle("");
    setDuration("");
    setNotes("");
    setExercises([]);
    setExerciseInput("");
    setShowForm(true);
  };

  const openEdit = (w) => {
    setEditingId(w._id);
    setTitle(w.title);
    setDuration(w.duration || "");
    setNotes(w.notes || "");
    setExercises(w.exercises || []);
    setExerciseInput("");
    setShowForm(true);
  };

  const addExercise = () => {
    if (!exerciseInput.trim()) return;
    setExercises([...exercises, exerciseInput.trim()]);
    setExerciseInput("");
  };

  const removeExercise = (index) => {
    setExercises(exercises.filter((_, i) => i !== index));
  };

  const saveWorkout = async () => {
  setFormError("");
  const t = validateNotEmpty(title, "Title");
  if (!t.valid) return setFormError(t.message);
  if (!exercises || exercises.length === 0) return setFormError("At least one exercise is required");

  // optional duration numeric validation
  if (duration && isNaN(Number(duration))) {
    return setFormError("Duration must be a number (minutes)");
  }

  const payload = {
    title,
    duration,
    notes,
    exercises,
  };

  try {
    setSaving(true);
    console.log("Saving workout:", payload);

    if (editingId) {
      await api.put(`/workouts/${editingId}`, payload);
    } else {
      await api.post("/workouts", payload);
    }

    setShowForm(false);
    fetchAll();
  } catch (err) {
    console.error("SAVE WORKOUT FAILED:", err);
    setFormError(err?.response?.data?.message || "Failed to save workout (check backend)");
  } finally {
    setSaving(false);
  }
};

  /* ---------------- delete ---------------- */

  const deleteWorkout = async (id) => {
    if (!window.confirm("Delete workout?")) return;
    await api.delete(`/workouts/${id}`);
    fetchAll();
  };

  /* ---------------- assign ---------------- */

  const openAssign = (id) => {
    setSelectedWorkoutId(id);
    setSelectedMemberId("");
    setShowAssign(true);
  };

  const assignWorkout = async () => {
    if (!selectedMemberId) return setFormError("Select a member to assign");

    try {
      await api.post("/workouts/assign", {
        workoutId: selectedWorkoutId,
        memberId: selectedMemberId,
      });
      setShowAssign(false);
      setFormError("");
    } catch (err) {
      console.error(err);
      setFormError(err?.response?.data?.message || "Failed to assign workout");
    }
  };

  if (loading) return <p className="text-slate-300">Loading…</p>;

  return (
    <div className="relative min-h-screen w-full px-4 pb-12 pt-24 sm:px-6 lg:px-8">
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-slate-950 via-black to-slate-950" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(900px_500px_at_20%_10%,rgba(99,102,241,0.16),transparent_60%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(900px_500px_at_85%_85%,rgba(56,189,248,0.10),transparent_60%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(700px_420px_at_40%_90%,rgba(245,158,11,0.07),transparent_60%)]" />

      <div className="relative z-10 mx-auto max-w-6xl space-y-8">
        <div className="mx-auto max-w-2xl text-center mb-6">
          <h1 className="text-2xl font-extrabold text-slate-50">Trainer Workouts</h1>
          <p className="mt-1 text-sm text-slate-300">Create, edit and assign workouts to members.</p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-4">
            <div className="mb-2">
              <input
                type="text"
                placeholder="Search workouts by title"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full rounded-md border border-slate-700 bg-slate-900/50 px-3 py-2 text-sm text-slate-100"
              />
            </div>
            {workouts.length === 0 ? (
              <div className="rounded-2xl border-dashed border-white/10 bg-black/20 p-6 text-center">
                <p className="text-sm font-semibold text-slate-200">No workouts yet</p>
                <p className="mt-2 text-xs text-slate-300">Create your first workout to assign it to members.</p>
                <div className="mt-4 flex justify-center">
                  <button onClick={openCreate} className="rounded-md bg-amber-500 px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-amber-400">Create Workout</button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {workouts
                  .filter((w) => w.title?.toLowerCase().includes(searchTerm.toLowerCase()))
                  .map((w) => (
                  <article key={w._id} className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-black/25 p-5 text-sm shadow-sm shadow-black/70 ring-1 ring-white/10 backdrop-blur-xl transition will-change-transform hover:-translate-y-0.5 hover:border-white/15 hover:bg-black/30">
                    <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-indigo-500/70 via-sky-400/40 to-transparent" />
                    <div className="mb-2 flex items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold text-slate-50">{w.title}</p>
                        {w.exercises && (
                          <p className="mt-2 text-sm text-slate-300">{w.exercises.join(', ')}</p>
                        )}
                        {w.notes && <p className="mt-2 text-xs text-slate-400">{w.notes}</p>}
                      </div>

                      <div className="flex items-center gap-2">
                        <button onClick={() => openAssign(w._id)} className="rounded-md bg-indigo-500 px-3 py-1 text-xs font-semibold text-white hover:bg-indigo-400">Assign</button>
                          <Button size="small" onClick={() => openEdit(w)} className="bg-emerald-500 px-3 py-1 text-xs font-semibold text-slate-900 hover:bg-emerald-400">Edit</Button>
                        <button onClick={() => deleteWorkout(w._id)} className="rounded-md bg-red-600 px-3 py-1 text-xs font-semibold text-white hover:bg-red-500">Delete</button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>

          <aside className="rounded-2xl bg-slate-900/60 p-4 shadow-sm ring-1 ring-slate-800 space-y-4 h-40 flex flex-col justify-center">
            <div>
              <h3 className="text-sm font-semibold text-slate-200">Quick Actions</h3>
              <p className="mt-1 text-xs text-slate-400">Create or assign workouts quickly.</p>

              <div className="mt-4 flex flex-col gap-3">
                <button onClick={openCreate} className="w-full rounded-md bg-amber-500 px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-amber-400">Create Workout</button>
              </div>
            </div>
          </aside>
        </div>

        

        {/* create / edit modal */}
        {showForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
            <div className="w-full max-w-2xl rounded-2xl bg-slate-900/90 p-6">
              <h3 className="text-lg font-semibold text-slate-50">{editingId ? 'Edit Workout' : 'Create Workout'}</h3>

              <div className="mt-4 grid gap-3">
                <input className="w-full rounded-md border border-slate-700 bg-slate-900/50 px-3 py-2 text-sm text-slate-100" placeholder="Workout title" value={title} onChange={(e)=>setTitle(e.target.value)} />
                <input className="w-full rounded-md border border-slate-700 bg-slate-900/50 px-3 py-2 text-sm text-slate-100" placeholder="Duration (minutes)" value={duration} onChange={(e)=>setDuration(e.target.value)} />
                <textarea className="w-full rounded-md border border-slate-700 bg-slate-900/50 px-3 py-2 text-sm text-slate-100" placeholder="Notes" value={notes} onChange={(e)=>setNotes(e.target.value)} />

                <div className="flex items-center gap-2">
                  <input className="flex-1 rounded-md border border-slate-700 bg-slate-900/50 px-3 py-2 text-sm text-slate-100" placeholder="Enter exercise" value={exerciseInput} onChange={(e)=>setExerciseInput(e.target.value)} />
                  <button onClick={addExercise} className="rounded-md bg-amber-500 px-3 py-2 text-sm font-semibold text-slate-900">Add</button>
                </div>

                <ul className="space-y-2">
                  {exercises.map((e,i)=> (
                    <li key={i} className="flex items-center justify-between rounded-md bg-slate-800/60 px-3 py-2">
                      <span className="text-sm text-slate-100">{e}</span>
                      <button onClick={()=>removeExercise(i)} className="text-xs text-rose-400">Remove</button>
                    </li>
                  ))}
                </ul>

                <div className="flex justify-end gap-2">
                  {formError && <p className="text-sm text-rose-400 mr-auto">{formError}</p>}
                  <button onClick={saveWorkout} disabled={saving} className="rounded-md bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-900 disabled:opacity-60">{saving ? 'Saving…' : 'Save'}</button>
                  <button onClick={()=>setShowForm(false)} className="rounded-md border border-slate-700 px-4 py-2 text-sm text-slate-200">Cancel</button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* assign modal */}
        {showAssign && (
          <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/50">
            <div className="w-full max-w-md rounded-2xl bg-slate-900/90 p-6">
              <h3 className="text-lg font-semibold text-slate-50">Assign Workout</h3>
              <select className="mt-4 w-full rounded-md border border-slate-700 bg-slate-900/50 px-3 py-2 text-sm text-slate-100" value={selectedMemberId} onChange={(e)=>setSelectedMemberId(e.target.value)}>
                <option value="">Select member</option>
                {members.map((m)=> <option key={m._id} value={m._id}>{m.name || m.email}</option>)}
              </select>

              <div className="mt-4 flex justify-end gap-2">
                {formError && <p className="text-sm text-rose-400 mr-auto">{formError}</p>}
                <button onClick={assignWorkout} className="rounded-md bg-amber-500 px-4 py-2 text-sm font-semibold text-slate-900">Assign</button>
                <button onClick={()=>setShowAssign(false)} className="rounded-md border border-slate-700 px-4 py-2 text-sm text-slate-200">Cancel</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

/* ---------------- styles ---------------- */

const overlay = {
  position: "fixed",
  inset: 0,
  background: "rgba(0,0,0,0.4)",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
};

const modal = {
  background: "#fff",
  padding: "20px",
  width: "400px",
};

export default TrainerWorkouts;