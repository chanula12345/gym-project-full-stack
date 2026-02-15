import { useState } from "react";
import { validateName, validateEmail, validatePassword, validatePasswordMatch } from "../utils/validation";
import api from "../api/axios";
import { useNavigate, useLocation } from "react-router-dom";

function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const roleParam = new URLSearchParams(location.search).get("role");

  const handleRegister = async () => {
  // BASIC FRONTEND VALIDATION
  setError("");
  const nameCheck = validateName(name);
  if (!nameCheck.valid) return setError(nameCheck.message);

  const emailCheck = validateEmail(email);
  if (!emailCheck.valid) return setError(emailCheck.message);

  const passCheck = validatePassword(password);
  if (!passCheck.valid) return setError(passCheck.message);

  const match = validatePasswordMatch(password, confirmPassword);
  if (!match.valid) return setError(match.message);

  try {
    setSaving(true);
    const payload = { name, email, password };
    if (roleParam) payload.role = roleParam.toString().trim().toLowerCase();

      console.log('REGISTER PAYLOAD:', payload);

      await api.post("/users/register", payload);

      // Auto-login after successful registration so users land on the correct dashboard
      try {
        const loginRes = await api.post("/users/login", { email, password });
        const token = loginRes.data.token;
        const role = loginRes.data.role || roleParam || "member";
        localStorage.setItem("token", token);
        localStorage.setItem("role", role);

        if (role === "admin") navigate("/admin");
        else if (role === "trainer") navigate("/trainer");
        else navigate("/member");
      } catch (loginErr) {
        // If auto-login fails, fall back to prompting the user to log in
        console.error("Auto-login failed:", loginErr);
        setError("");
        // show success message briefly before redirecting to login
        alert("Registration successful. Please login.");
        navigate("/login");
      }
  } catch (err) {
    console.log("FULL ERROR OBJECT:", err);
    console.log("RESPONSE:", err.response);
    console.log("RESPONSE DATA:", err.response?.data);
    const msg = err.response?.data?.message || err.message || "Registration failed";
    setError(msg);
  } finally {
    setSaving(false);
  }
};


  return (
    <div className="flex min-h-[70vh] items-center justify-center pt-12">
      <div className="w-full max-w-md rounded-2xl bg-slate-900/70 p-8 shadow-xl shadow-slate-950/60 ring-1 ring-slate-800">
        <h2 className="mb-1 text-center text-2xl font-semibold tracking-tight text-slate-50">
          Create your account
        </h2>
        <p className="mb-6 text-center text-sm text-slate-400">
          Join the platform and start tracking workouts and progress.
        </p>

        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-300">
              Name
            </label>
            <input
              className="block w-full rounded-lg border border-slate-700 bg-slate-900/60 px-3 py-2 text-sm text-slate-100 placeholder-slate-500 outline-none ring-0 transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/60"
              placeholder="John Doe"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-300">
              Email
            </label>
            <input
              className="block w-full rounded-lg border border-slate-700 bg-slate-900/60 px-3 py-2 text-sm text-slate-100 placeholder-slate-500 outline-none ring-0 transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/60"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-300">
              Password
            </label>
            <input
              type="password"
              className="block w-full rounded-lg border border-slate-700 bg-slate-900/60 px-3 py-2 text-sm text-slate-100 placeholder-slate-500 outline-none ring-0 transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/60"
              placeholder="At least 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-300">
              Confirm Password
            </label>
            <input
              type="password"
              className="block w-full rounded-lg border border-slate-700 bg-slate-900/60 px-3 py-2 text-sm text-slate-100 placeholder-slate-500 outline-none ring-0 transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/60"
              placeholder="Repeat password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>

          {error && <p className="text-sm text-rose-400">{error}</p>}

          <button
            onClick={handleRegister}
            disabled={saving}
            className="mt-2 inline-flex w-full items-center justify-center rounded-lg bg-indigo-500 px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-indigo-500/40 transition hover:bg-indigo-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/70 disabled:opacity-60"
          >
            {saving ? 'Registering…' : 'Register'}
          </button>
        </div>

        <p className="mt-4 text-center text-xs text-slate-400">
          {"Already have an account? "}
          <button
            type="button"
            onClick={() => navigate("/login")}
            className="font-medium text-indigo-400 underline-offset-2 hover:text-indigo-300 hover:underline"
          >
            Log in
          </button>
        </p>
      </div>
    </div>
  );
}

export default Register;
