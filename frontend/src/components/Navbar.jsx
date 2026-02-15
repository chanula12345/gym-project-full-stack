import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "../api/axios";

function Navbar() {
  const navigate = useNavigate();
  const isBrowser = typeof window !== "undefined";
  const isLoggedIn = isBrowser && !!localStorage.getItem("token");
  const role = isBrowser ? localStorage.getItem("role") : null;
  const [userName, setUserName] = useState(null);
  const [avatarInitials, setAvatarInitials] = useState(null);

  useEffect(() => {
    let mounted = true;
    const fetchProfile = async () => {
      try {
        const res = await api.get('/users/me');
        if (!mounted) return;
        const name = (res.data.name || '').toString().trim();
        if (mounted) {
          setUserName(name || null);
          const parts = name ? name.split(/\s+/) : [];
          const initials = parts.length === 0 ? 'U' : parts.slice(0, 2).map(p => p[0]).join('').toUpperCase();
          setAvatarInitials(initials);
        }
      } catch (err) {
        // ignore - avatar stays default
      }
    };

    if (isLoggedIn) fetchProfile();

    return () => { mounted = false; };
  }, [isLoggedIn]);

  const getDashboardPath = () => {
    if (role === "admin") return "/admin";
    if (role === "trainer") return "/trainer";
    if (role === "member") return "/member";
    return "/";
  };

  return (
    <header className="absolute inset-x-0 top-0 z-30 flex items-center justify-center px-10 py-5 text-base text-slate-100">
      <nav className="flex items-center justify-center gap-6 rounded-full bg-black/40 px-10 py-3 text-base font-medium text-slate-200/90 shadow-sm shadow-black/60 ring-1 ring-slate-700/70 backdrop-blur-md">
        <button
          type="button"
          onClick={() => navigate("/")}
          className="rounded-full px-3 py-1 text-[13px] tracking-wide transition-colors duration-200 hover:bg-indigo-500 hover:text-white"
        >
          Home
        </button>
        <button
          type="button"
          onClick={() => navigate("/about")}
          className="rounded-full px-3 py-1 text-[13px] tracking-wide transition-colors duration-200 hover:bg-indigo-500 hover:text-white"
        >
          About
        </button>
        <button
          type="button"
          onClick={() => navigate("/faq")}
          className="rounded-full px-4 py-1.5 text-sm tracking-wide transition-colors duration-200 hover:bg-indigo-500 hover:text-white"
        >
          FAQ
        </button>
        <button
          type="button"
          onClick={() => navigate("/contact")}
          className="rounded-full px-3 py-1 text-[13px] tracking-wide transition-colors duration-200 hover:bg-indigo-500 hover:text-white"
        >
          Contact
        </button>
        <button
          type="button"
          onClick={() => navigate('/reviews')}
          className="rounded-full px-3 py-1 text-[13px] tracking-wide transition-colors duration-200 hover:bg-indigo-500 hover:text-white"
        >
          Reviews
        </button>
        {!isLoggedIn && (
          <button
            type="button"
            onClick={() => navigate("/login")}
            className="rounded-full bg-indigo-500 px-5 py-1.5 text-[12px] font-semibold text-white shadow-sm shadow-indigo-500/60 transition-transform duration-200 hover:scale-[1.03] hover:bg-indigo-400 hover:shadow-md hover:shadow-indigo-500/70"
          >
            Login
          </button>
        )}
      </nav>
      {isLoggedIn && (
        <div className="absolute right-10 top-1/2 flex -translate-y-1/2 items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/profile')}
            title={userName || 'Profile'}
            className="flex items-center justify-center rounded-full border-2 border-white/10 bg-gradient-to-br from-indigo-600 to-purple-600 p-0 shadow-lg hover:scale-105 transition-transform"
          >
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-transparent text-sm font-semibold text-white">
              {avatarInitials || 'U'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigate(getDashboardPath())}
            className="rounded-full border border-slate-500/70 bg-black/60 px-4 py-1.5 text-xs font-semibold text-slate-50 shadow-sm shadow-black/60 backdrop-blur-md transition hover:border-indigo-400 hover:bg-black/80"
          >
            Dashboard
          </button>

          <button
            type="button"
            onClick={() => {
              localStorage.removeItem("token");
              localStorage.removeItem("role");
              navigate("/login");
            }}
            className="rounded-full border border-red-400/70 bg-black/60 px-4 py-1.5 text-xs font-semibold text-red-200 shadow-sm shadow-black/60 backdrop-blur-md transition hover:border-red-300 hover:bg-black/80 hover:text-red-100"
          >
            Logout
          </button>
        </div>
      )}
    </header>
  );
}

export default Navbar;
