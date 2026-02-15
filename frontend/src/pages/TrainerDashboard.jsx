import { useEffect, useState } from "react";
import Button from "../components/ui/button";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

const TrainerDashboard = () => {
  const navigate = useNavigate();

  const [exercises, setExercises] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // search for exercises
  const [exerciseSearch, setExerciseSearch] = useState("");

  // create form
  const [name, setName] = useState("");
  const [muscleGroup, setMuscleGroup] = useState("");
  const [equipment, setEquipment] = useState("");

  // edit state
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState("");
  const [editMuscleGroup, setEditMuscleGroup] = useState("");
  const [editEquipment, setEditEquipment] = useState("");

  const fetchExercises = async () => {
    try {
      const res = await api.get("/exercises");
      setExercises(res.data);
    } catch {
      setError("Failed to load exercises");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExercises();
  }, []);

  const handleCreateExercise = async () => {
    if (!name || !muscleGroup) {
      alert("Name and muscle group are required");
      return;
    }

    try {
      await api.post("/exercises", {
        name,
        muscleGroup,
        equipment,
      });

      setName("");
      setMuscleGroup("");
      setEquipment("");
      fetchExercises();
    } catch {
      alert("Failed to create exercise");
    }
  };

  const startEdit = (exercise) => {
    setEditingId(exercise._id);
    setEditName(exercise.name);
    setEditMuscleGroup(exercise.muscleGroup);
    setEditEquipment(exercise.equipment || "");
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditName("");
    setEditMuscleGroup("");
    setEditEquipment("");
  };

  const saveEdit = async (id) => {
    if (!editName || !editMuscleGroup) {
      alert("Name and muscle group are required");
      return;
    }

    try {
      await api.put(`/exercises/${id}`, {
        name: editName,
        muscleGroup: editMuscleGroup,
        equipment: editEquipment,
      });

      cancelEdit();
      fetchExercises();
    } catch {
      alert("Failed to update exercise");
    }
  };

  const handleDeleteExercise = async (id) => {
    if (!window.confirm("Delete this exercise?")) return;

    try {
      await api.delete(`/exercises/${id}`);
      fetchExercises();
    } catch {
      alert("Failed to delete exercise");
    }
  };

  return (
    <div className="relative min-h-screen w-full px-4 pb-12 pt-24 sm:px-6 lg:px-8">
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-slate-950 via-black to-slate-950" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(900px_500px_at_20%_10%,rgba(99,102,241,0.16),transparent_60%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(900px_500px_at_85%_85%,rgba(56,189,248,0.10),transparent_60%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(700px_420px_at_40%_90%,rgba(245,158,11,0.07),transparent_60%)]" />

      <div className="relative z-10 mx-auto max-w-6xl space-y-8">
        <div className="mx-auto max-w-2xl text-center mb-6">
          <h1 className="text-2xl font-extrabold text-slate-50">Trainer Dashboard</h1>
          <p className="mt-1 text-sm text-slate-300">Create exercises and manage your library.</p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <section className="rounded-2xl bg-slate-900/60 p-4 shadow-sm ring-1 ring-slate-800">
              <h2 className="text-sm font-semibold text-slate-200">Create Exercise</h2>
              <p className="mt-1 text-xs text-slate-400">Add exercises to your personal library.</p>

              <div className="mt-4 space-y-3">
                <input
                  type="text"
                  placeholder="Exercise name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-md border border-slate-700 bg-slate-900/50 px-3 py-2 text-sm text-slate-100"
                />

                <input
                  type="text"
                  placeholder="Muscle group (e.g. Chest)"
                  value={muscleGroup}
                  onChange={(e) => setMuscleGroup(e.target.value)}
                  className="w-full rounded-md border border-slate-700 bg-slate-900/50 px-3 py-2 text-sm text-slate-100"
                />

                <input
                  type="text"
                  placeholder="Equipment (optional)"
                  value={equipment}
                  onChange={(e) => setEquipment(e.target.value)}
                  className="w-full rounded-md border border-slate-700 bg-slate-900/50 px-3 py-2 text-sm text-slate-100"
                />

                <div className="flex justify-end">
                  <button
                    onClick={handleCreateExercise}
                    className="inline-flex items-center rounded-md bg-amber-500 px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-amber-400"
                  >
                    Add Exercise
                  </button>
                </div>
              </div>
            </section>

            <section className="rounded-2xl bg-slate-900/60 p-4 shadow-sm ring-1 ring-slate-800">
              <h2 className="text-sm font-semibold text-slate-200">Exercises</h2>
              <div className="mt-2">
                <input
                  type="text"
                  placeholder="Search exercises by name"
                  value={exerciseSearch}
                  onChange={(e) => setExerciseSearch(e.target.value)}
                  className="w-full rounded-md border border-slate-700 bg-slate-900/50 px-3 py-2 text-sm text-slate-100"
                />
              </div>
              {loading && <p className="text-slate-400">Loading…</p>}
              {error && <p className="text-rose-400">{error}</p>}

              <ul className="mt-4 space-y-3">
                {exercises
                  .filter((exercise) => exercise.name?.toLowerCase().includes(exerciseSearch.toLowerCase()))
                  .map((exercise) => (
                  <li key={exercise._id} className="flex items-start justify-between gap-3 rounded-md border border-slate-800 bg-slate-900/70 p-3">
                    <div className="flex-1">
                      {editingId === exercise._id ? (
                        <div className="space-y-2 w-full">
                          <input
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            className="w-full rounded-md border border-slate-700 bg-slate-900/50 px-3 py-2 text-sm text-slate-100"
                            placeholder="Exercise name"
                          />

                          <input
                            value={editMuscleGroup}
                            onChange={(e) => setEditMuscleGroup(e.target.value)}
                            className="w-full rounded-md border border-slate-700 bg-slate-900/50 px-3 py-2 text-sm text-slate-100"
                            placeholder="Muscle group"
                          />

                          <input
                            value={editEquipment}
                            onChange={(e) => setEditEquipment(e.target.value)}
                            className="w-full rounded-md border border-slate-700 bg-slate-900/50 px-3 py-2 text-sm text-slate-100"
                            placeholder="Equipment (optional)"
                          />
                        </div>
                      ) : (
                        <div>
                          <p className="font-semibold text-slate-50">{exercise.name}</p>
                          <p className="mt-1 text-xs text-slate-300">{exercise.muscleGroup}{exercise.equipment ? ` — ${exercise.equipment}` : ''}</p>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      {editingId === exercise._id ? (
                        <>
                          <button onClick={() => saveEdit(exercise._id)} className="rounded-md bg-emerald-500 px-3 py-1 text-xs font-semibold text-slate-900">Save</button>
                          <button onClick={cancelEdit} className="rounded-md border border-slate-700 px-3 py-1 text-xs text-slate-200">Cancel</button>
                        </>
                      ) : (
                        <>
                          <Button size="small" className="bg-emerald-500 hover:bg-emerald-400 text-slate-900" onClick={() => startEdit(exercise)}>Edit</Button>
                          <button onClick={() => handleDeleteExercise(exercise._id)} className="rounded-md bg-red-600 px-3 py-1 text-xs font-semibold text-white">Delete</button>
                        </>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <aside className="rounded-2xl bg-slate-900/60 p-4 shadow-sm ring-1 ring-slate-800 space-y-4 h-72 overflow-y-auto">
            <div>
              <h3 className="text-sm font-semibold text-slate-200">Quick Actions</h3>
              <p className="mt-1 text-xs text-slate-400">Common trainer tasks.</p>

              <div className="mt-4 flex flex-col gap-3">
                <button
                  onClick={() => navigate('/trainer/workouts')}
                  className="w-full rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
                >
                  Manage Workouts
                </button>

                  <button
                    onClick={() => navigate('/trainer/plans')}
                    className="w-full rounded-md bg-amber-500 px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-amber-400"
                  >
                    Manage Plans
                  </button>

                <button
                  onClick={() => navigate('/trainer/schedule')}
                  className="w-full rounded-md border border-slate-700 bg-transparent px-4 py-2 text-sm font-semibold text-slate-200 hover:border-white"
                >
                  Schedule
                </button>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default TrainerDashboard;