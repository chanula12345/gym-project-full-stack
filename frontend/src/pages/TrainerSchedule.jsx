import { useEffect, useState } from "react";
import api from "../api/axios";
import { validateNotEmpty, validateDateNotPast } from "../utils/validation";
import LogoutButton from "../components/LogoutButton";
import Button from "../components/ui/button";

function TrainerSchedule() {
  const [members, setMembers] = useState([]);
  const [workouts, setWorkouts] = useState([]);
  const [schedules, setSchedules] = useState([]);

  const [selectedMember, setSelectedMember] = useState("");
  const [selectedWorkout, setSelectedWorkout] = useState("");
  const [date, setDate] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(true);
  const [editingScheduleId, setEditingScheduleId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [workoutFilter, setWorkoutFilter] = useState("");
  const [saving, setSaving] = useState(false);

  /* ========================= fetch initial data ========================= */
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [membersRes, workoutsRes, schedulesRes] = await Promise.all([
          api.get("/users/members"),
          api.get("/workouts/trainer"),
          api.get("/schedules/trainer"),
        ]);

        setMembers(membersRes.data);
        setWorkouts(workoutsRes.data);
        setSchedules(schedulesRes.data);
      } catch (err) {
        console.error(err);
        setError("Failed to load schedule data");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // allow manual refresh of members (useful when dropdown appears empty)
  async function refreshMembers() {
    try {
      const res = await api.get("/users/members");
      console.log("refreshMembers:", res.data);
      setMembers(res.data);
    } catch (err) {
      console.error("Failed to refresh members", err);
      alert("Failed to refresh members");
    }
  }

  // clear success message after a short delay
  useEffect(() => {
    if (!success) return;
    const t = setTimeout(() => setSuccess(""), 4000);
    return () => clearTimeout(t);
  }, [success]);

  /* ========================= create schedule ========================= */
  const handleSchedule = async () => {
    setError("");
    setSuccess("");
    const m = validateNotEmpty(selectedMember, "Member");
    if (!m.valid) return setError(m.message);
    const w = validateNotEmpty(selectedWorkout, "Workout");
    if (!w.valid) return setError(w.message);
    const d = validateDateNotPast(date);
    if (!d.valid) return setError(d.message);

    const payload = {
      memberId: selectedMember,
      workoutId: selectedWorkout,
      scheduledDate: date,
    };

    setSaving(true);
    try {
      if (editingScheduleId) {
        try {
          await api.put(`/schedules/${editingScheduleId}`, payload);
        } catch (putErr) {
          const putStatus = putErr?.response?.status;
          // If schedule not found or not owned by current trainer, query the schedule
          // to determine actual ownership and show a helpful error instead of creating duplicates.
          if (putStatus === 404) {
            try {
              const resCheck = await api.get(`/schedules/${editingScheduleId}`);
              // If we can fetch it, server allowed us to view it -> but PUT still failed
              // Treat this as a permissions/ownership mismatch
              alert("Cannot edit this schedule — you likely don't have permission to update it.");
            } catch (checkErr) {
              const checkStatus = checkErr?.response?.status;
              if (checkStatus === 403) {
                alert("You don't own this schedule and cannot edit it.");
              } else if (checkStatus === 404) {
                alert("The schedule no longer exists.");
              } else {
                alert("Unable to verify schedule ownership. Edit aborted.");
              }
            }
            // Do not create a new schedule automatically — abort edit to avoid duplicates
            throw putErr;
          } else {
            throw putErr;
          }
        }
      } else {
        await api.post("/schedules", payload);
      }

      setSuccess("Workout scheduled successfully");

      // refresh schedules
      const res = await api.get("/schedules/trainer");
      setSchedules(res.data);

      // reset form
      setSelectedMember("");
      setSelectedWorkout("");
      setDate("");
      setEditingScheduleId(null);
    } catch (err) {
      // If member isn't assigned to this trainer, attempt to assign and retry
      const status = err?.response?.status;
      const message = err?.response?.data?.message;

      if (status === 403 && message && message.toLowerCase().includes("member not assigned")) {
        try {
          // get current user id
          const me = await api.get("/users/me");
          const trainerId = me.data._id;

          // assign member to current trainer
          await api.post("/users/assign-trainer", { memberId: selectedMember, trainerId });

          // retry scheduling (respect edit vs create)
          if (editingScheduleId) {
            await api.put(`/schedules/${editingScheduleId}`, payload);
          } else {
            await api.post("/schedules", payload);
          }

          setSuccess("Workout scheduled successfully");
          const res2 = await api.get("/schedules/trainer");
          setSchedules(res2.data);
          setSelectedMember("");
          setSelectedWorkout("");
          setDate("");
          setEditingScheduleId(null);
        } catch (innerErr) {
          console.error("Auto-assign or retry failed", innerErr);
          const innerStatus = innerErr?.response?.status;
          const innerMsg = innerErr?.response?.data?.message;

          if (innerStatus === 400 && innerMsg && innerMsg.toLowerCase().includes("invalid trainer")) {
            setError("Auto-assign failed: you must be a trainer to auto-assign members. Assign the member manually.");
          } else if (innerStatus === 400 && innerMsg && innerMsg.toLowerCase().includes("invalid member")) {
            setError("Auto-assign failed: the selected member is invalid.");
          } else {
            setError(innerMsg || "Failed to assign member or schedule workout");
          }
        }
        return;
      }

      console.error(err);
      setError(err.response?.data?.message || "Failed to schedule workout");
    } finally {
      setSaving(false);
    }
  };

  const startEditSchedule = (s) => {
    setEditingScheduleId(s._id);
    setSelectedMember(s.member?._id || s.member);
    setSelectedWorkout(s.workout?._id || s.workout);
    // format date for input[type=date]
    const d = new Date(s.scheduledDate);
    setDate(d.toISOString().slice(0, 10));
  };

  /* ========================= delete schedule ========================= */
  const deleteSchedule = async (id) => {
    if (!window.confirm("Delete this schedule?")) return;

    try {
      await api.delete(`/schedules/${id}`);
      setSchedules(schedules.filter((s) => s._id !== id));
    } catch (err) {
      alert("Failed to delete schedule");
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
          <h1 className="text-2xl font-extrabold text-slate-50">Trainer Schedule</h1>
          <p className="mt-1 text-sm text-slate-300">Create and manage scheduled workouts for your members.</p>
        </div>

        {success && <p className="text-emerald-400">{success}</p>}
        {error && <p className="text-rose-400">{error}</p>}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <main className="lg:col-span-2 space-y-6">
            <div className="rounded-3xl border border-white/10 bg-black/25 p-4 shadow-sm shadow-black/70 ring-1 ring-white/10 backdrop-blur-xl">
              <h2 className="text-sm font-semibold text-slate-200">Schedule Workout</h2>

              <div className="mt-4 grid gap-3 md:grid-cols-3">
                <select className="relative z-20 rounded-md border border-slate-700 bg-slate-900/50 px-3 py-2 text-sm text-slate-100" value={selectedMember} onChange={(e)=>setSelectedMember(e.target.value)}>
                  <option value="">Select Member</option>
                  {members.map((m)=> <option key={m._id} value={m._id}>{m.name || m.email}</option>)}
                </select>

                <select className="relative z-20 rounded-md border border-slate-700 bg-slate-900/50 px-3 py-2 text-sm text-slate-100" value={selectedWorkout} onChange={(e)=>setSelectedWorkout(e.target.value)}>
                  <option value="">Select Workout</option>
                  {workouts.map((w)=> <option key={w._id} value={w._id}>{w.title}</option>)}
                </select>

                <input className="rounded-md border border-slate-700 bg-slate-900/50 px-3 py-2 text-sm text-slate-100" type="date" value={date} onChange={(e)=>setDate(e.target.value)} />
              </div>

              <div className="mt-4 flex items-center gap-3">
                <button onClick={handleSchedule} disabled={saving} className="rounded-md bg-amber-500 px-4 py-2 text-sm font-semibold text-slate-900 disabled:opacity-60">{saving ? 'Saving…' : (editingScheduleId ? 'Save' : 'Schedule')}</button>
                {editingScheduleId && (
                  <button onClick={() => { setEditingScheduleId(null); setSelectedMember(''); setSelectedWorkout(''); setDate(''); }} className="rounded-md border border-slate-700 px-4 py-2 text-sm text-slate-200">Cancel</button>
                )}
              </div>
            </div>

            <section>
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-slate-50">My Scheduled Workouts</h2>
                <div className="text-sm text-slate-400">Showing {schedules.length} total</div>
              </div>

              <div className="mt-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search by workout or member name"
                  className="w-full md:max-w-sm rounded-md border border-slate-700 bg-slate-900/50 px-3 py-2 text-sm text-slate-100"
                />

                <div className="flex items-center gap-2">
                  <select
                    value={workoutFilter}
                    onChange={(e) => setWorkoutFilter(e.target.value)}
                    className="rounded-md border border-slate-700 bg-slate-900/50 px-3 py-2 text-sm text-slate-100"
                  >
                    <option value="">All workouts</option>
                    {workouts.map((w) => (
                      <option key={w._id} value={w._id}>{w.title}</option>
                    ))}
                  </select>

                  <button
                    onClick={() => { setSearchTerm(''); setWorkoutFilter(''); }}
                    className="rounded-md border border-slate-700 px-3 py-2 text-sm text-slate-200"
                  >
                    Clear
                  </button>
                </div>
              </div>

              {/* filtered list */}
              {(() => {
                const q = searchTerm.trim().toLowerCase();
                const filtered = schedules.filter((s) => {
                  if (workoutFilter && s.workout?._id !== workoutFilter) return false;
                  if (!q) return true;
                  const title = (s.workout?.title || '').toLowerCase();
                  const member = ((s.member?.name || s.member?.email) || '').toLowerCase();
                  return title.includes(q) || member.includes(q);
                });

                if (filtered.length === 0) {
                  return (
                    <div className="mt-4 rounded-2xl border-dashed border-white/10 bg-black/20 px-4 py-4 text-sm text-slate-400">No schedules match.</div>
                  );
                }

                return (
                  <ul className="space-y-4 mt-4">
                    {filtered.map((s) => (
                      <li key={s._id} className="rounded-2xl border border-white/10 bg-black/25 p-4 shadow-sm shadow-black/70 ring-1 ring-white/10">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-semibold text-slate-50">{s.workout?.title}</p>
                            <p className="text-xs text-slate-400">Member: {s.member?.name || s.member?.email}</p>
                            <p className="text-xs text-slate-400">Date: {new Date(s.scheduledDate).toLocaleDateString()}</p>
                          </div>

                          <div className="flex items-center gap-2">
                            <Button size="small" onClick={() => startEditSchedule(s)} className="bg-emerald-500 hover:bg-emerald-400 text-slate-900">Edit</Button>
                            <button onClick={() => deleteSchedule(s._id)} className="rounded-md bg-red-600 px-3 py-1 text-xs font-semibold text-white">Delete</button>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                );
              })()}
            </section>
          </main>

          <aside className="rounded-2xl bg-slate-900/60 p-4 shadow-sm ring-1 ring-slate-800 space-y-4 h-72 overflow-y-auto">
            <div>
              <h3 className="text-sm font-semibold text-slate-200">Members</h3>
              <p className="mt-1 text-xs text-slate-400">Your assigned members</p>

              <div className="mt-3">
                {members.length === 0 ? (
                  <p className="text-sm text-slate-400">No members assigned.</p>
                ) : (
                  <ul className="space-y-2">
                    {members.map((m) => (
                      <li key={m._id} className="flex items-center justify-between rounded-md border border-slate-800 bg-slate-900/70 px-3 py-2">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-slate-50">{m.name || m.email}</p>
                          <p className="truncate text-xs text-slate-400">{m.email}</p>
                        </div>
                        <button onClick={()=>setSelectedMember(m._id)} className="ml-3 rounded-md border border-slate-700 px-2 py-1 text-xs text-slate-200">Select</button>
                      </li>
                    ))}
              <div className="mt-3 flex items-center gap-3 text-xs text-slate-300">
                <span>Members: {members.length}</span>
                <button onClick={refreshMembers} className="rounded-md border border-slate-700 bg-transparent px-2 py-1 text-xs text-slate-200">Refresh members</button>
              </div>
                  </ul>
                )}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

export default TrainerSchedule;