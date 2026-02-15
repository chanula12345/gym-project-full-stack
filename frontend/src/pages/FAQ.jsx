import { useEffect, useState } from "react";

function FAQ() {
  const [faqs, setFaqs] = useState([]);
  const [openIndex, setOpenIndex] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch('/data/faq.json');
        const data = await res.json();
        setFaqs(data || []);
      } catch (err) {
        console.error('Failed to load FAQ', err);
      }
    };
    load();
  }, []);

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-black text-slate-50">
      <div
        className="pointer-events-none absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: "url('/contact-background.jpg')" }}
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-black/50 via-black/60 to-black/90" />

      <div className="relative z-10 mx-auto w-full max-w-6xl px-8 pb-16 pt-24 sm:px-12 sm:pb-20 sm:pt-28 lg:px-16 lg:pb-24 lg:pt-32">
        <div className="relative z-10 mx-auto max-w-4xl space-y-8">
          <div className="mx-auto max-w-2xl text-center mb-6">
            <h1 className="text-3xl font-extrabold text-slate-50">Frequently Asked Questions</h1>
            <p className="mt-2 text-sm text-slate-300">Answers to common questions about memberships, training, and using the app.</p>
          </div>

          <div className="rounded-2xl bg-black/40 p-6 shadow-sm ring-1 ring-slate-800">
            <div className="space-y-2">
              {faqs.length === 0 ? (
                <p className="text-slate-400">No FAQs available.</p>
              ) : (
                faqs.map((f, i) => (
                  <div key={i} className="border-b border-white/5 last:border-b-0">
                    <button
                      onClick={() => setOpenIndex(openIndex === i ? null : i)}
                      className="w-full text-left py-3 flex items-center justify-between gap-4"
                      aria-expanded={openIndex === i}
                    >
                      <span className="font-medium text-slate-100">{f.question}</span>
                      <span className="text-slate-400">{openIndex === i ? '−' : '+'}</span>
                    </button>

                    <div
                      className={`overflow-hidden transition-all duration-200 ${openIndex === i ? 'max-h-96 py-2' : 'max-h-0'}`}
                    >
                      <p className="text-sm text-slate-300">{f.answer}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="text-sm text-slate-400">
            <p>If you don't find an answer here, contact support at <a href="/contact" className="text-amber-400 underline">Contact</a>.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default FAQ;
