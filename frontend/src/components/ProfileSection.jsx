import { useEffect, useState } from "react";
import { validateName, validatePassword, validatePasswordMatch, validateEmail } from "../utils/validation";
import api from "../api/axios";
import { useNavigate } from "react-router-dom";

export default function ProfileSection() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [data, setData] = useState({ name: "", email: "" });
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await api.get("/users/me");
        setData({ name: res.data.name || "", email: res.data.email || "" });
      } catch (err) {
        setError("Failed to load profile");
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      // validate password confirmation when provided
      if (password) {
        const p = validatePassword(password);
        if (!p.valid) {
          alert(p.message);
          setSaving(false);
          return;
        }
        const m = validatePasswordMatch(password, confirmPassword);
        if (!m.valid) {
          alert(m.message);
          setSaving(false);
          return;
        }
      }

      const nameCheck = validateName(data.name);
      if (!nameCheck.valid) {
        alert(nameCheck.message);
        setSaving(false);
        return;
      }

      const emailCheck = validateEmail(data.email);
      if (!emailCheck.valid) {
        alert(emailCheck.message);
        setSaving(false);
        return;
      }

      const payload = { name: data.name, email: data.email };
      if (password) payload.password = password;
      const res = await api.put("/users/me", payload);
      setData({ name: res.data.name, email: res.data.email });
      setPassword("");
      setConfirmPassword("");
      alert("Profile updated");
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Update failed");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Delete your account? This cannot be undone.")) return;
    try {
      await api.delete("/users/me");
      localStorage.removeItem("token");
      localStorage.removeItem("role");
      navigate("/");
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Delete failed");
    }
  };

  if (loading) return <div className="p-4">Loading profile…</div>;

  return (
    <div className="rounded-2xl bg-slate-900/60 p-4 shadow-sm ring-1 ring-slate-800">
      <h3 className="text-sm font-semibold text-slate-200">Profile</h3>
      <p className="mt-1 text-xs text-slate-400">Update your details or delete your account.</p>

      <div className="mt-4 space-y-3">
        <input
          value={data.name}
          onChange={(e) => setData((s) => ({ ...s, name: e.target.value }))}
          placeholder="Full name"
          className="w-full rounded-md border border-slate-700 bg-slate-900/50 px-3 py-2 text-sm text-slate-100"
        />

        <input
          value={data.email}
          onChange={(e) => setData((s) => ({ ...s, email: e.target.value }))}
          placeholder="Email"
          className="w-full rounded-md border border-slate-700 bg-slate-900/50 px-3 py-2 text-sm text-slate-100"
        />

        <input
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="New password (leave blank to keep)"
          type="password"
          className="w-full rounded-md border border-slate-700 bg-slate-900/50 px-3 py-2 text-sm text-slate-100"
        />

        <input
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="Confirm new password"
          type="password"
          className="w-full rounded-md border border-slate-700 bg-slate-900/50 px-3 py-2 text-sm text-slate-100"
        />

        <div className="flex items-center justify-between gap-2">
          <button
            onClick={handleSave}
            disabled={saving}
            className="rounded-md bg-amber-500 px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-amber-400 disabled:opacity-60"
          >
            Save
          </button>

          <button
            onClick={handleDelete}
            className="rounded-md bg-red-600 px-3 py-2 text-sm font-semibold text-white hover:bg-red-500"
          >
            Delete account
          </button>
        </div>

        {error && <p className="text-sm text-rose-400">{error}</p>}
      </div>
    </div>
  );
}
