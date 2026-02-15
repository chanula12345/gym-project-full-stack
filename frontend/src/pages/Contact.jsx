import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "../api/axios";

function Contact() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    message: "",
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // ✅ name: letters and spaces only
  const isValidName = (name) => {
    return /^[A-Za-z ]+$/.test(name.trim());
  };

  // ✅ email validation
  const isValidEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  };

  const submitHandler = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    const cleanedForm = {
      name: form.name.trim(),
      email: form.email.trim(),
      message: form.message.trim(),
    };

    if (!cleanedForm.name) {
      setError("Name is required.");
      return;
    }

    if (!isValidName(cleanedForm.name)) {
      setError("Name can only contain letters and spaces.");
      return;
    }

    if (!isValidEmail(cleanedForm.email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!cleanedForm.message) {
      setError("Message cannot be empty.");
      return;
    }

    try {
      setSubmitting(true);
      await axios.post("/messages", cleanedForm);
      setSuccess("Your message has been sent successfully.");

      setForm({
        name: "",
        email: "",
        message: "",
      });
    } catch (err) {
      console.error(err);
      setError("Failed to send message. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-black text-slate-50">
      <div
        className="pointer-events-none absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: "url('/contact-background.jpg')" }}
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-black/50 via-black/60 to-black/90" />

      <div className="relative z-10 mx-auto w-full max-w-6xl px-8 pb-16 pt-24 sm:px-12 sm:pb-20 sm:pt-28 lg:px-16 lg:pb-24 lg:pt-32">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="space-y-5 lg:col-span-7">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-amber-300">
              Contact
            </p>
            <h1 className="text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">
              Get in touch. We’ll keep it simple.
            </h1>
            <p className="text-sm text-slate-200/80 sm:text-base">
              Questions about memberships, schedules, or your training plan?
              Reach out and we’ll point you to the right place.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate("/")}
                className="inline-flex items-center justify-center rounded-full bg-indigo-500 px-6 py-2 text-xs font-semibold uppercase tracking-wide text-slate-50 shadow-md shadow-indigo-500/40 transition hover:bg-indigo-400"
              >
                Back to home
              </button>
            </div>
          </div>
        </div>

        <section className="mt-14 sm:mt-16">
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="rounded-3xl bg-black/40 p-6 shadow-sm shadow-black/60 ring-1 ring-slate-800/70 sm:p-8 lg:col-span-7">
              <div className="flex flex-col gap-2">
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-amber-300">
                  Send a message
                </p>
                <h2 className="text-xl font-extrabold sm:text-2xl">
                  Tell us what you need.
                </h2>
              </div>

              <form className="mt-6 grid gap-4" onSubmit={submitHandler}>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="grid gap-2 text-sm">
                    <span className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-200/80">
                      Name
                    </span>
                    <input
                      type="text"
                      value={form.name}
                      onChange={(e) =>
                        setForm({ ...form, name: e.target.value })
                      }
                      placeholder="Your name"
                      className="w-full rounded-2xl border border-slate-600/60 bg-black/40 px-4 py-3 text-sm text-slate-50 placeholder:text-slate-400/70 shadow-sm shadow-black/40 ring-1 ring-slate-800/60 outline-none transition focus:border-indigo-400/80 focus:ring-indigo-500/20"
                    />
                  </label>

                  <label className="grid gap-2 text-sm">
                    <span className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-200/80">
                      Email
                    </span>
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) =>
                        setForm({ ...form, email: e.target.value })
                      }
                      placeholder="you@example.com"
                      className="w-full rounded-2xl border border-slate-600/60 bg-black/40 px-4 py-3 text-sm text-slate-50 placeholder:text-slate-400/70 shadow-sm shadow-black/40 ring-1 ring-slate-800/60 outline-none transition focus:border-indigo-400/80 focus:ring-indigo-500/20"
                    />
                  </label>
                </div>

                <label className="grid gap-2 text-sm">
                  <span className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-200/80">
                    Message
                  </span>
                  <textarea
                    rows={5}
                    value={form.message}
                    onChange={(e) =>
                      setForm({ ...form, message: e.target.value })
                    }
                    placeholder="Tell us what you're looking for…"
                    className="w-full resize-none rounded-2xl border border-slate-600/60 bg-black/40 px-4 py-3 text-sm text-slate-50 placeholder:text-slate-400/70 shadow-sm shadow-black/40 ring-1 ring-slate-800/60 outline-none transition focus:border-indigo-400/80 focus:ring-indigo-500/20"
                  />
                </label>

                {/* ERROR */}
                {error && (
                  <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2 text-sm text-rose-300">
                    {error}
                  </div>
                )}

                {/* SUCCESS */}
                {success && (
                  <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2 text-sm text-emerald-300">
                    {success}
                  </div>
                )}

                <div className="flex justify-end pt-1">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center justify-center rounded-full bg-indigo-500 px-6 py-2 text-xs font-semibold uppercase tracking-wide text-slate-50 shadow-md shadow-indigo-500/40 transition hover:bg-indigo-400 disabled:opacity-60"
                  >
                    {submitting ? "Sending…" : "Send message"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default Contact;