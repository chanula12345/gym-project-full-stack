import { useState } from "react";
import api from "../api/axios";
import { useNavigate } from "react-router-dom";
import { validateEmail, validatePassword } from "../utils/validation";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async () => {
    setError("");
    const e = validateEmail(email);
    if (!e.valid) return setError(e.message);
    const p = validatePassword(password);
    if (!p.valid) return setError(p.message);

    setLoading(true);
    try {
      const res = await api.post("/users/login", { email, password });
      const token = res.data.token;
      const decoded = (function parseJwt(token) {
        try {
          const base64Url = token.split('.')[1];
          const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
          const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
            return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
          }).join(''));
          return JSON.parse(jsonPayload);
        } catch (e) {
          return {};
        }
      })(token);

      // Store token for API clients and role for quick UI checks.
      localStorage.setItem("token", token);
      localStorage.setItem("role", decoded.role);

      // Also rely on server-side session cookie (set by backend) for browser
      // authentication. Server will set `connect.sid` cookie; axios is
      // configured to send credentials.

      if (decoded.role === "admin") navigate("/admin");
      else if (decoded.role === "trainer") navigate("/trainer");
      else navigate("/member");
    } catch (err) {
      console.error("LOGIN ERROR:", err.response?.data || err.message);
      const msg = err.response?.data?.message || "Login failed";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[70vh] items-center justify-center">
      <div className="w-full max-w-md rounded-2xl bg-slate-900/70 p-8 shadow-xl shadow-slate-950/60 ring-1 ring-slate-800">
        <h2 className="mb-1 text-center text-2xl font-semibold tracking-tight text-slate-50">
          Welcome back
        </h2>
        <p className="mb-6 text-center text-sm text-slate-400">
          Sign in to access your personalized workout dashboard.
        </p>

        <div className="space-y-4">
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
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {error && <p className="text-sm text-rose-400">{error}</p>}

          <button
            onClick={handleLogin}
            disabled={loading}
            className="mt-2 inline-flex w-full items-center justify-center rounded-lg bg-indigo-500 px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-indigo-500/40 transition hover:bg-indigo-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/70 disabled:opacity-60"
          >
            {loading ? 'Signing in…' : 'Log in'}
          </button>
        </div>

        <p className="mt-4 text-center text-xs text-slate-400">
          {"Don't have an account? "}
          <button
            type="button"
            onClick={() => navigate("/register")}
            className="font-medium text-indigo-400 underline-offset-2 hover:text-indigo-300 hover:underline"
          >
            Register
          </button>
        </p>
      </div>
    </div>
  );
}

export default Login;
