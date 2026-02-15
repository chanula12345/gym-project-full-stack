import { useNavigate } from "react-router-dom";

function Home() {
  const navigate = useNavigate();
  const isLoggedIn = typeof window !== "undefined" && !!localStorage.getItem("token");

  return (
    <div className="relative flex min-h-screen w-full items-stretch justify-center overflow-hidden bg-black">
      {/* background image overlay – replace url with your own gym image in /public */}
      <div
        className="pointer-events-none absolute inset-0 bg-cover bg-center"
        style={{
          // Save your image into frontend/public as home-background.jpg
          backgroundImage: "url('/home-background.jpeg')",
        }}
      />
      {/* soft dark gradient so text stays readable while keeping image visible */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-black/40 via-black/50 to-black/80" />

      {/* main hero content */}
      <div className="relative z-10 flex w-full flex-col items-center justify-center px-8 pb-10 pt-24 sm:px-12 sm:pb-14 sm:pt-28 lg:px-16 lg:pb-16 lg:pt-32">
        {isLoggedIn ? (
          <div className="max-w-2xl space-y-6 text-center text-slate-50">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-amber-300">
              Logged in
            </p>
            <h2 className="text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">
              Lift heavy. Think clear. Come back stronger.
            </h2>
            <p className="text-sm text-slate-200/80 sm:text-base">
              "Discipline is just choosing between what you want now and what you
              want most." Your plans, workouts, and progress are already waiting
              in your dashboard.
            </p>
            <div className="grid gap-4 text-sm text-slate-200/90 sm:grid-cols-3">
              <div className="rounded-xl bg-black/40 p-4 shadow-sm shadow-black/40 ring-1 ring-slate-800/70">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-300">
                  Mindset
                </p>
                <p className="mt-2 text-xs sm:text-sm">
                  "One more rep" is not about ego. It&apos;s about proof that you didn&apos;t
                  stop when it got uncomfortable.
                </p>
              </div>
              <div className="rounded-xl bg-black/40 p-4 shadow-sm shadow-black/40 ring-1 ring-slate-800/70">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-300">
                  Consistency
                </p>
                <p className="mt-2 text-xs sm:text-sm">
                  Small workouts stacked daily beat a perfect plan stacked &quot;some
                  day&quot;.
                </p>
              </div>
              <div className="rounded-xl bg-black/40 p-4 shadow-sm shadow-black/40 ring-1 ring-slate-800/70">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sky-300">
                  Progress
                </p>
                <p className="mt-2 text-xs sm:text-sm">
                  Track the weight, track the reps, track the days. Progress is
                  data, not a guess.
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="max-w-xl space-y-4 text-center text-slate-50">
            <p className="text-[20px] font-semibold uppercase tracking-[0.22em] text-amber-300">
              Guerilla Fitness
            </p>
            <h2 className="text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">
              Your fitness journey starts with us.
            </h2>
            <p className="text-sm text-slate-200/80 sm:text-base">
              Personalized workouts, plans, schedules, and real progress for every
              admin, trainer, and member  all from one clean dashboard.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate("/login")}
                className="inline-flex items-center justify-center rounded-full bg-indigo-500 px-6 py-2 text-xs font-semibold uppercase tracking-wide text-slate-50 shadow-md shadow-indigo-500/40 transition hover:bg-indigo-400"
              >
                {"Let's be fit"}
              </button>

              <button
                type="button"
                onClick={() => navigate("/register?role=trainer")}
                className="inline-flex items-center justify-center rounded-full border border-slate-400/70 bg-black/30 px-5 py-2 text-xs font-semibold uppercase tracking-wide text-slate-50 shadow-sm shadow-black/40 transition hover:border-white hover:bg-black/40"
              >
                Sign up as Trainer
              </button>

              <button
                type="button"
                onClick={() => navigate("/register?role=member")}
                className="inline-flex items-center justify-center rounded-full border border-slate-400/60 bg-transparent px-5 py-2 text-xs font-semibold uppercase tracking-wide text-slate-50 shadow-sm shadow-black/20 transition hover:border-white hover:bg-black/20"
              >
                Sign up as Member
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Home;
