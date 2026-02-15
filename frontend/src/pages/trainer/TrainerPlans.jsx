import { useEffect, useState } from "react";
import api from "../../api/axios";
import Button from "../../components/ui/button";

const TrainerPlans = () => {
  const [plans, setPlans] = useState([]);
  const [members, setMembers] = useState([]);
  const [availableExercises, setAvailableExercises] = useState([]);
  const [loading, setLoading] = useState(true);

  // modals
  const [showFormModal, setShowFormModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);

  // edit state
  const [editingPlanId, setEditingPlanId] = useState(null);

  // form fields
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [durationWeeks, setDurationWeeks] = useState("");
  const [exerciseInput, setExerciseInput] = useState("");
  const [exercises, setExercises] = useState([]);

  // assign
  const [selectedPlanId, setSelectedPlanId] = useState(null);
  const [selectedMemberId, setSelectedMemberId] = useState("");

  const fetchPlans = async () => {
    const res = await api.get("/plans/trainer");
    setPlans(res.data || []);
  };

  const fetchMembers = async () => {
    const res = await api.get("/users/members");
    setMembers(res.data || []);
  };

  const fetchAvailableExercises = async () => {
    try {
      const res = await api.get("/exercises");
      setAvailableExercises(res.data || []);
    } catch (err) {
      console.error("Failed to load exercises", err);
      setAvailableExercises([]);
    }
  };

  useEffect(() => {
    const load = async () => {
      await Promise.all([fetchPlans(), fetchMembers(), fetchAvailableExercises()]);
      setLoading(false);
    };
    load();
  }, []);

  const openCreateModal = () => {
    setEditingPlanId(null);
    setTitle("");
    setDescription("");
    setDurationWeeks("");
    setExercises([]);
    setExerciseInput("");
    setShowFormModal(true);
  };

  const openEditModal = (plan) => {
    setEditingPlanId(plan._id);
    setTitle(plan.title);
    setDescription(plan.description || "");
    setDurationWeeks(plan.durationWeeks || "");
    // plans now return populated exercises; store their ids for editing
    setExercises((plan.exercises || []).map((e) => (e && e._id) || e));
    setExerciseInput("");
    setShowFormModal(true);
  };

  const addExercise = () => {
    if (!exerciseInput.trim()) return;
    // exerciseInput is now the exercise id from select (or a free-text string)
    setExercises([...exercises, exerciseInput.trim()]);
    setExerciseInput("");
  };

  const removeExercise = (index) => {
    setExercises(exercises.filter((_, i) => i !== index));
  };

  const handleSavePlan = async () => {
    if (!title || !durationWeeks || exercises.length === 0) {
      alert("Title, duration and at least one exercise are required");
      return;
    }

    const payload = {
      title,
      description,
      durationWeeks,
      exercises,
    };

    try {
      if (editingPlanId) {
        await api.put(`/plans/${editingPlanId}`, payload);
      } else {
        await api.post("/plans", payload);
      }

      setShowFormModal(false);
      fetchPlans();
    } catch (err) {
      console.error(err);
      alert("Failed to save plan");
    }
  };

  const openAssignModal = (planId) => {
    setSelectedPlanId(planId);
    setSelectedMemberId("");
    setShowAssignModal(true);
  };

  const handleAssignPlan = async () => {
    if (!selectedMemberId) return;

    try {
      await api.post("/plans/assign", {
        planId: selectedPlanId,
        memberId: selectedMemberId,
      });
      setShowAssignModal(false);
    } catch (err) {
      console.error(err);
      alert("Failed to assign plan");
    }
  };

  const handleDeletePlan = async (planId) => {
    if (!window.confirm("Delete this plan?")) return;
    try {
      await api.delete(`/plans/${planId}`);
      fetchPlans();
    } catch (err) {
      console.error(err);
      alert("Failed to delete plan");
    }
  };

  if (loading) return <p className="text-slate-300">Loading…</p>;

  return (
    <div className="relative min-h-screen w-full px-4 pb-12 pt-24 sm:px-6 lg:px-8">
      <div className="relative z-10 mx-auto max-w-6xl space-y-8">
        <div className="mx-auto max-w-2xl text-center mb-6">
          <h1 className="text-2xl font-extrabold text-slate-50">Trainer Plans</h1>
          <p className="mt-1 text-sm text-slate-300">Create and manage workout plans for your members.</p>
        </div>

        <div className="flex justify-end">
          <Button onClick={openCreateModal} className="bg-amber-500 text-slate-900">Create Plan</Button>
        </div>

        <ul className="space-y-4">
          {plans.map((plan) => (
            <li key={plan._id} className="rounded-2xl border border-white/10 bg-black/25 p-4 shadow-sm shadow-black/70 ring-1 ring-white/10">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-semibold text-slate-50">{plan.title}</p>
                  {plan.description && <p className="mt-1 text-xs text-slate-400">{plan.description}</p>}
                  <p className="mt-2 text-xs text-slate-400">Duration: {plan.durationWeeks} weeks</p>

                  <div className="mt-3">
                    <p className="text-sm font-semibold text-slate-200">Exercises</p>
                    <ul className="mt-1 text-sm text-slate-300 list-disc list-inside">
                        {plan.exercises.map((e, i) => {
                          const found = availableExercises.find(a => a._id === e || a._id === (e && e._id) || a.name === e);
                          const label = found ? (found.name || found.title) : (e && e.name) || e;
                          return <li key={i}>{label}</li>;
                        })}
                      </ul>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Button size="small" onClick={() => openAssignModal(plan._id)} className="bg-indigo-500 text-white">Assign</Button>
                  <Button size="small" onClick={() => openEditModal(plan)} className="bg-emerald-500 text-slate-900">Edit</Button>
                  <Button size="small" onClick={() => handleDeletePlan(plan._id)} className="bg-red-600 text-white">Delete</Button>
                </div>
              </div>
            </li>
          ))}
        </ul>

        {/* form modal */}
        {showFormModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
            <div className="w-full max-w-2xl rounded-2xl bg-slate-900/90 p-6">
              <h3 className="text-lg font-semibold text-slate-50">{editingPlanId ? 'Edit Plan' : 'Create Plan'}</h3>

              <div className="mt-4 grid gap-3">
                <input className="w-full rounded-md border border-slate-700 bg-slate-900/50 px-3 py-2 text-sm text-slate-100" placeholder="Plan title" value={title} onChange={(e)=>setTitle(e.target.value)} />
                <textarea className="w-full rounded-md border border-slate-700 bg-slate-900/50 px-3 py-2 text-sm text-slate-100" placeholder="Description" value={description} onChange={(e)=>setDescription(e.target.value)} />
                <input className="w-full rounded-md border border-slate-700 bg-slate-900/50 px-3 py-2 text-sm text-slate-100" type="number" placeholder="Duration (weeks)" value={durationWeeks} onChange={(e)=>setDurationWeeks(e.target.value)} />

                <div className="flex items-center gap-2">
                  {availableExercises.length > 0 ? (
                      <select
                        className="flex-1 rounded-md border border-slate-700 bg-slate-900/50 px-3 py-2 text-sm text-slate-100"
                        value={exerciseInput}
                        onChange={(e) => setExerciseInput(e.target.value)}
                      >
                        <option value="">Select exercise</option>
                        {availableExercises.map((ex) => (
                          <option key={ex._id} value={ex._id}>{ex.name || ex.title}</option>
                        ))}
                      </select>
                    ) : (
                      <input className="flex-1 rounded-md border border-slate-700 bg-slate-900/50 px-3 py-2 text-sm text-slate-100" placeholder="Enter exercise" value={exerciseInput} onChange={(e)=>setExerciseInput(e.target.value)} />
                    )}

                  <Button onClick={addExercise} className="bg-amber-500 text-slate-900">Add</Button>
                </div>

                <ul className="space-y-2">
                  {exercises.map((e,i)=> {
                    // find label from availableExercises if possible
                    const found = availableExercises.find(a => a._id === e || a._id === (e && e._id));
                    const label = found ? (found.name || found.title) : (e && e.name) || e;
                    return (
                      <li key={i} className="flex items-center justify-between rounded-md bg-slate-800/60 px-3 py-2">
                        <span className="text-sm text-slate-100">{label}</span>
                        <button onClick={()=>removeExercise(i)} className="text-xs text-rose-400">Remove</button>
                      </li>
                    );
                  })}
                </ul>

                <div className="flex justify-end gap-2">
                  <Button onClick={handleSavePlan} className="bg-emerald-500 text-slate-900">Save</Button>
                  <Button onClick={()=>setShowFormModal(false)} className="border border-slate-700 text-slate-200">Cancel</Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* assign modal */}
        {showAssignModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
            <div className="w-full max-w-md rounded-2xl bg-slate-900/90 p-6">
              <h3 className="text-lg font-semibold text-slate-50">Assign Plan</h3>
              <select className="mt-4 w-full rounded-md border border-slate-700 bg-slate-900/50 px-3 py-2 text-sm text-slate-100" value={selectedMemberId} onChange={(e)=>setSelectedMemberId(e.target.value)}>
                <option value="">Select member</option>
                {members.map((m)=> <option key={m._id} value={m._id}>{m.name || m.email}</option>)}
              </select>

              <div className="mt-4 flex justify-end gap-2">
                <Button onClick={handleAssignPlan} className="bg-amber-500 text-slate-900">Assign</Button>
                <Button onClick={()=>setShowAssignModal(false)} className="border border-slate-700 text-slate-200">Cancel</Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TrainerPlans;