import { useEffect, useState } from "react";
import api from "../api/axios";
import { validateNotEmpty } from "../utils/validation";

function AdminAssignTrainer() {
  const [members, setMembers] = useState([]);
  const [trainers, setTrainers] = useState([]);

  const [selectedMember, setSelectedMember] = useState("");
  const [selectedTrainer, setSelectedTrainer] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await api.get("/users");

        const users = res.data || [];
        setMembers(users.filter((u) => u.role === "member"));
        setTrainers(users.filter((u) => u.role === "trainer"));
      } catch (err) {
        console.error(err);
        setError("Failed to load users");
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  const assignTrainer = async () => {
    setError("");
    const m = validateNotEmpty(selectedMember, "Member");
    const t = validateNotEmpty(selectedTrainer, "Trainer");
    if (!m.valid) return setError(m.message);
    if (!t.valid) return setError(t.message);

    setSaving(true);
    try {
      await api.post("/users/assign-trainer", {
        memberId: selectedMember,
        trainerId: selectedTrainer,
      });

      setSelectedMember("");
      setSelectedTrainer("");
      setError("Trainer assigned successfully");
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Assignment failed");
    } finally {
      setSaving(false);
    }
  };

  if (loading)
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-slate-300">Loading users…</p>
      </div>
    );

  return (
    <div className="relative min-h-screen w-full px-4 pb-12 pt-24 sm:px-6 lg:px-8">
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-slate-950 via-black to-slate-950" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(900px_500px_at_20%_10%,rgba(99,102,241,0.16),transparent_60%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(900px_500px_at_85%_85%,rgba(56,189,248,0.10),transparent_60%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(700px_420px_at_40%_90%,rgba(245,158,11,0.07),transparent_60%)]" />

      <div className="relative z-10 mx-auto max-w-6xl space-y-8">
        <div className="mx-auto max-w-2xl text-center mb-6">
          <h1 className="text-2xl font-extrabold text-slate-50">Assign Trainer</h1>
          <p className="mt-1 text-sm text-slate-300">Quickly assign a trainer to a member.</p>
        </div>

        {error && <p className="mb-4 text-sm text-red-400">{error}</p>}

        <div className="rounded-3xl border border-white/10 bg-black/25 p-6 shadow-sm shadow-black/70 ring-1 ring-white/10 backdrop-blur-xl">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">Member</label>
              <select
                value={selectedMember}
                onChange={(e) => setSelectedMember(e.target.value)}
                className="w-full rounded-md border border-slate-700 bg-slate-900/50 px-3 py-2 text-sm text-slate-100"
              >
                <option value="">Select Member</option>
                {members.map((m) => (
                  <option key={m._id} value={m._id}>
                    {m.name ? `${m.name} — ${m.email}` : m.email}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">Trainer</label>
              <select
                value={selectedTrainer}
                onChange={(e) => setSelectedTrainer(e.target.value)}
                className="w-full rounded-md border border-slate-700 bg-slate-900/50 px-3 py-2 text-sm text-slate-100"
              >
                <option value="">Select Trainer</option>
                {trainers.map((t) => (
                  <option key={t._id} value={t._id}>
                    {t.name ? `${t.name} — ${t.email}` : t.email}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-6 flex items-center gap-3">
            <button
              onClick={assignTrainer}
              disabled={saving}
              className="inline-flex items-center justify-center rounded-full bg-amber-500 px-5 py-2 text-sm font-semibold text-slate-900 shadow hover:bg-amber-400 disabled:opacity-60"
            >
              {saving ? 'Assigning…' : 'Assign Trainer'}
            </button>

            <button
              onClick={() => { setSelectedMember(''); setSelectedTrainer(''); }}
              className="inline-flex items-center justify-center rounded-full border border-slate-700 bg-transparent px-4 py-2 text-sm font-medium text-slate-200 hover:border-white"
            >
              Reset
            </button>
          </div>

          <div className="mt-6 text-sm text-slate-400">
            <p>Tip: You can search members or trainers by name in the selects.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminAssignTrainer;