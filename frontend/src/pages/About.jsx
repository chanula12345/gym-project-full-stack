import { useNavigate } from "react-router-dom";

function About() {
  const navigate = useNavigate();

  const whyChooseUs = [
    {
      title: "Progress you can measure",
      description:
        "Track workouts, plans, schedules, and progress with clean, consistent data — so improvements aren’t a guess.",
      accent: "text-sky-300",
    },
    {
      title: "Built for every role",
      description:
        "Admins stay organized, trainers stay focused, and members stay motivated — each with the tools they need.",
      accent: "text-emerald-300",
    },
    {
      title: "Simple, fast workflows",
      description:
        "Less time clicking. More time training. Everything important is one or two steps away.",
      accent: "text-amber-300",
    },
    {
      title: "Consistency-first design",
      description:
        "A calm UI, clear structure, and repeatable routines that support real gym journeys — not quick fixes.",
      accent: "text-indigo-300",
    },
  ];

  const trainers = [
    {
      name: "Nimal Fernando",
      role: "Strength & Conditioning",
      description:
        "Focuses on safe progressive overload, technique, and repeatable weekly structure.",
      badge: "text-emerald-300",
    },
    {
      name: "Ayesha Perera",
      role: "Body Recomposition",
      description:
        "Combines smart lifting with sustainable habits and realistic targets you can maintain.",
      badge: "text-sky-300",
    },
    {
      name: "Kavindu Silva",
      role: "Athletic Performance",
      description:
        "Improves power, speed, and conditioning with structured blocks and recovery awareness.",
      badge: "text-amber-300",
    },
    {
      name: "Dilani Jayasinghe",
      role: "Mobility & Core",
      description:
        "Helps members move better, lift stronger, and stay consistent with joint-friendly programming.",
      badge: "text-indigo-300",
    },
  ];

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-black text-slate-50">
      <div
        className="pointer-events-none absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: "url('/about-background.jpg')" }}
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-black/50 via-black/60 to-black/90" />

      <div className="relative z-10 mx-auto w-full max-w-6xl px-8 pb-16 pt-24 sm:px-12 sm:pb-20 sm:pt-28 lg:px-16 lg:pb-24 lg:pt-32">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="space-y-5 lg:col-span-7">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-amber-300">
              About
            </p>
            <h1 className="text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">
              Built for real gym journeys, not quick fixes.
            </h1>
            <p className="text-sm text-slate-200/80 sm:text-base">
              This platform keeps admins organized, trainers focused, and members
              motivated. Track workouts, plans, schedules, and progress in one
              clean, data-driven dashboard.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate("/")}
                className="inline-flex items-center justify-center rounded-full bg-indigo-500 px-6 py-2 text-xs font-semibold uppercase tracking-wide text-slate-50 shadow-md shadow-indigo-500/40 transition hover:bg-indigo-400"
              >
                Back to home
              </button>
              <div className="rounded-full border border-slate-500/60 bg-black/30 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-200/90 shadow-sm shadow-black/40 ring-1 ring-slate-800/70">
                One system • One routine • One goal
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
              <div className="rounded-2xl bg-black/40 p-5 shadow-sm shadow-black/50 ring-1 ring-slate-800/70">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-300">
                  Our mission
                </p>
                <p className="mt-2 text-sm text-slate-200/85">
                  Make training simple to plan, easy to follow, and effortless to
                  track — so consistency becomes your default.
                </p>
              </div>
              <div className="rounded-2xl bg-black/40 p-5 shadow-sm shadow-black/50 ring-1 ring-slate-800/70">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sky-300">
                  What we believe
                </p>
                <p className="mt-2 text-sm text-slate-200/85">
                  Progress is a process. Data helps you stay honest, routines help
                  you stay consistent.
                </p>
              </div>
            </div>
          </div>
        </div>

        <section className="mt-14 sm:mt-16">
          <div className="flex flex-col gap-3 text-center">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-amber-300">
              Why choose us
            </p>
            <h2 className="text-2xl font-extrabold sm:text-3xl">
              A platform that respects your time.
            </h2>
            <p className="mx-auto max-w-2xl text-sm text-slate-200/75 sm:text-base">
              Whether you manage the gym, coach the sessions, or follow the plan —
              everything stays clear and consistent.
            </p>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {whyChooseUs.map((item) => (
              <div
                key={item.title}
                className="rounded-2xl bg-black/40 p-5 shadow-sm shadow-black/50 ring-1 ring-slate-800/70"
              >
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 rounded-xl bg-black/40 p-2 ring-1 ring-slate-700/70">
                    <svg
                      viewBox="0 0 24 24"
                      className={`h-5 w-5 ${item.accent}`}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M12 6v6l4 2M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                  </div>
                  <div>
                    <p className={`text-sm font-semibold ${item.accent}`}>{item.title}</p>
                    <p className="mt-2 text-sm text-slate-200/80">{item.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-14 sm:mt-16">
          <div className="flex flex-col gap-3 text-center">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-amber-300">
              Our trainers
            </p>
            <h2 className="text-2xl font-extrabold sm:text-3xl">
              Coaches who keep you consistent.
            </h2>
            <p className="mx-auto max-w-2xl text-sm text-slate-200/75 sm:text-base">
              Structured plans, clear cues, and steady support — so you can train
              with confidence.
            </p>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {trainers.map((trainer, index) => (
              <div
                key={trainer.name}
                className="rounded-2xl bg-black/40 p-5 shadow-sm shadow-black/50 ring-1 ring-slate-800/70"
              >
                <div className="flex items-center gap-4">
                  <div className="grid h-14 w-14 place-items-center rounded-2xl bg-black/40 ring-1 ring-slate-700/70">
                    <svg
                      viewBox="0 0 64 64"
                      className="h-10 w-10"
                      fill="none"
                      aria-hidden="true"
                    >
                      <circle
                        cx="32"
                        cy="32"
                        r="26"
                        className={
                          index % 4 === 0
                            ? "fill-emerald-500/25"
                            : index % 4 === 1
                              ? "fill-sky-500/25"
                              : index % 4 === 2
                                ? "fill-amber-500/25"
                                : "fill-indigo-500/25"
                        }
                      />
                      <path
                        d="M22 42c3-6 17-6 20 0"
                        className="stroke-slate-200/80"
                        strokeWidth="3"
                        strokeLinecap="round"
                      />
                      <path
                        d="M24 28c0-5 3-9 8-9s8 4 8 9-3 10-8 10-8-5-8-10z"
                        className="stroke-slate-200/80"
                        strokeWidth="3"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-50">
                      {trainer.name}
                    </p>
                    <p
                      className={`truncate text-xs font-semibold uppercase tracking-[0.18em] ${trainer.badge}`}
                    >
                      {trainer.role}
                    </p>
                  </div>
                </div>

                <p className="mt-4 text-sm text-slate-200/80">
                  {trainer.description}
                </p>

                <div className="mt-5 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-200/70">
                  <span className="rounded-full bg-black/40 px-3 py-1 ring-1 ring-slate-700/70">
                    Structured
                  </span>
                  <span className="rounded-full bg-black/40 px-3 py-1 ring-1 ring-slate-700/70">
                    Supportive
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-14 sm:mt-16">
          <div className="rounded-3xl bg-black/40 p-6 shadow-sm shadow-black/60 ring-1 ring-slate-800/70 sm:p-8">
            <div className="grid gap-8 lg:grid-cols-3">
              <div className="lg:col-span-1">
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-amber-300">
                  How it works
                </p>
                <h3 className="mt-2 text-xl font-extrabold sm:text-2xl">
                  A simple loop that keeps you improving.
                </h3>
                <p className="mt-3 text-sm text-slate-200/75">
                  Plan the week, follow the sessions, and review the numbers.
                  Repeat — and your progress becomes inevitable.
                </p>
              </div>
              <div className="grid gap-4 sm:grid-cols-3 lg:col-span-2">
                <div className="rounded-2xl bg-black/40 p-5 ring-1 ring-slate-700/70">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sky-300">
                    01 • Plan
                  </p>
                  <p className="mt-2 text-sm text-slate-200/80">
                    Set workouts, schedules, and goals that match your routine.
                  </p>
                </div>
                <div className="rounded-2xl bg-black/40 p-5 ring-1 ring-slate-700/70">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-300">
                    02 • Train
                  </p>
                  <p className="mt-2 text-sm text-slate-200/80">
                    Follow the session, keep it clean, and log what you actually did.
                  </p>
                </div>
                <div className="rounded-2xl bg-black/40 p-5 ring-1 ring-slate-700/70">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-300">
                    03 • Track
                  </p>
                  <p className="mt-2 text-sm text-slate-200/80">
                    Review progress trends and adjust the next week with confidence.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default About;
