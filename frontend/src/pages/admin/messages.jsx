import { useEffect, useState } from "react";
import axios from "../../api/axios";

function AdminMessages() {
  const [messages, setMessages] = useState([]);
  const [activeReplyId, setActiveReplyId] = useState(null);
  const [replyText, setReplyText] = useState("");
  const [deleteId, setDeleteId] = useState(null);

  const loadMessages = async () => {
    const res = await axios.get("/messages");
    setMessages(res.data);
  };

  useEffect(() => {
    loadMessages();
  }, []);

  const sendReply = async (id) => {
    if (!replyText.trim()) return;

    await axios.put(`/messages/${id}/reply`, { reply: replyText.trim() });
    setReplyText("");
    setActiveReplyId(null);
    loadMessages();
  };

  const confirmDelete = async () => {
    if (!deleteId) return;

    await axios.delete(`/messages/${deleteId}`);
    setDeleteId(null);
    loadMessages();
  };

  return (
    <div className="min-h-screen bg-black px-6 py-8 text-slate-50">
      <h1 className="mb-8 text-3xl font-extrabold tracking-tight">
        Contact Messages
      </h1>

      {messages.length === 0 && (
        <p className="text-slate-400">No messages received yet.</p>
      )}

      <div className="grid gap-6">
        {messages.map((msg) => (
          <div
            key={msg._id}
            className="rounded-3xl border border-slate-700/70 bg-black/40 p-6 shadow-sm shadow-black/60 ring-1 ring-slate-800/70"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-lg font-semibold">{msg.name}</p>
                <p className="text-sm text-slate-300">{msg.email}</p>
              </div>

              {deleteId === msg._id ? (
                <div className="flex gap-2">
                  <button
                    onClick={confirmDelete}
                    className="rounded-full bg-rose-500 px-4 py-1 text-xs font-semibold text-slate-900 hover:bg-rose-400"
                  >
                    Yes, delete
                  </button>
                  <button
                    onClick={() => setDeleteId(null)}
                    className="text-xs font-semibold uppercase tracking-wide text-slate-400 hover:text-slate-300"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setDeleteId(msg._id)}
                  className="text-xs font-semibold uppercase tracking-wide text-rose-400 hover:text-rose-300"
                >
                  Delete
                </button>
              )}
            </div>

            <p className="mt-4 text-slate-200">{msg.message}</p>

            {msg.reply && (
              <div className="mt-4 rounded-2xl bg-black/50 p-4 ring-1 ring-slate-700/70">
                <p className="text-xs font-semibold uppercase tracking-wide text-emerald-300">
                  Admin reply
                </p>
                <p className="mt-2 text-sm text-slate-200">{msg.reply}</p>
              </div>
            )}

            <div className="mt-4">
              {activeReplyId === msg._id ? (
                <>
                  <textarea
                    rows={3}
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Write your reply..."
                    className="w-full resize-none rounded-2xl border border-slate-600/60 bg-black/40 px-4 py-3 text-sm text-slate-50 placeholder:text-slate-400/70 shadow-sm shadow-black/40 ring-1 ring-slate-800/60 outline-none transition focus:border-indigo-400/80 focus:ring-indigo-500/20"
                  />
                  <div className="mt-3 flex gap-3">
                    <button
                      onClick={() => sendReply(msg._id)}
                      className="rounded-full bg-indigo-500 px-5 py-2 text-xs font-semibold uppercase tracking-wide text-slate-50 shadow-md shadow-indigo-500/40 transition hover:bg-indigo-400"
                    >
                      Send reply
                    </button>
                    <button
                      onClick={() => setActiveReplyId(null)}
                      className="text-xs font-semibold uppercase tracking-wide text-slate-400 hover:text-slate-300"
                    >
                      Cancel
                    </button>
                  </div>
                </>
              ) : (
                <button
                  onClick={() => setActiveReplyId(msg._id)}
                  className="mt-3 text-xs font-semibold uppercase tracking-wide text-indigo-400 hover:text-indigo-300"
                >
                  Update / Reply
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default AdminMessages;