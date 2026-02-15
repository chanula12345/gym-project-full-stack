import { useEffect, useState } from "react";
import api from "../../api/axios";
import { validateName, validateEmail } from "../../utils/validation";

function Users() {
  const [users, setUsers] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [expanded, setExpanded] = useState(false);
  const token = localStorage.getItem("token");

  const fetchUsers = async () => {
    try {
      const res = await api.get("/users", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setUsers(res.data);
    } catch (err) {
      console.error(err);
      alert("Failed to load users");
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    const handler = () => fetchUsers();
    window.addEventListener('users:refresh', handler);
    return () => window.removeEventListener('users:refresh', handler);
  }, []);

  // also refresh on socket events if socket client is available
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const socketClient = await import('../../api/socket');
        socketClient.default.on('users:changed', () => { if (mounted) fetchUsers(); });
      } catch (e) {
        // ignore
      }
    })();
    return () => { mounted = false; };
  }, []);

  const roleOrder = (role) => {
    // define priority for sorting: admin first, then trainer, then member
    if (role === "admin") return 1;
    if (role === "trainer") return 2;
    return 3;
  };

  const visibleUsers = users
    .filter((u) => {
      // role filter
      if (roleFilter !== "all" && u.role !== roleFilter) return false;

      // search by name or email
      if (!query) return true;
      const q = query.toLowerCase();
      return (u.name || "").toLowerCase().includes(q) || (u.email || "").toLowerCase().includes(q);
    });

  const changeRole = async (userId, newRole) => {
    try {
      await api.put(
        `/users/${userId}/role`,
        { role: newRole },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      alert("Role updated");
      fetchUsers();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update role");
    }
  };

  const deleteUser = async (userId) => {
    try {
      await api.delete(`/users/${userId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      alert("User deleted");
      fetchUsers();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete user");
    }
  };

  const updateUser = async (userId) => {
    try {
      const payload = {};
      if (editName) payload.name = editName;
      if (editEmail) payload.email = editEmail;
      if (payload.name) {
        const n = validateName(payload.name);
        if (!n.valid) return alert(n.message);
      }
      if (payload.email) {
        const e = validateEmail(payload.email);
        if (!e.valid) return alert(e.message);
      }

      await api.put(`/users/${userId}`, payload, {
        headers: { Authorization: `Bearer ${token}` },
      });

      alert("User updated");
      setEditingId(null);
      setEditName("");
      setEditEmail("");
      fetchUsers();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update user");
    }
  };

  return (
    <div className="rounded-2xl bg-slate-900/60 p-4 shadow-sm ring-1 ring-slate-800">
      <h2 className="text-lg font-semibold text-slate-100">Admin – Users</h2>
      <div className="mt-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 w-full max-w-lg">
          <input
            placeholder="Search by name or email"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full rounded-md border border-slate-700 bg-slate-900/60 px-3 py-2 text-sm text-slate-100"
          />
        </div>

        <div className="flex items-center gap-2">
          <label className="text-xs text-slate-300">Filter:</label>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="rounded-md border border-slate-700 bg-slate-900/60 px-2 py-1 text-sm text-slate-100"
          >
            <option value="all">All</option>
            <option value="member">Member</option>
            <option value="trainer">Trainer</option>
            <option value="admin">Admin</option>
          </select>

          {/* sort removed — only filtering/search is needed */}
        </div>
      </div>

      <div className="mt-4">
        <div className={`relative overflow-hidden rounded-md ${expanded ? "" : "shadow-sm"}`}>
          <div className={`overflow-x-auto ${expanded ? "max-h-[80vh]" : "max-h-64"} overflow-y-auto` }>
            <table className="w-full table-auto text-sm">
          <thead>
            <tr className="text-left text-slate-300">
              <th className="px-3 py-2">Name</th>
              <th className="px-3 py-2">Email</th>
              <th className="px-3 py-2">Role</th>
              <th className="px-3 py-2">Change Role</th>
              <th className="px-3 py-2">Actions</th>
            </tr>
          </thead>

          <tbody>
            {visibleUsers.map((user) => (
              <tr key={user._id} className="border-t border-slate-800">
                <td className="px-3 py-2">
                  {editingId === user._id ? (
                    <input
                      className="w-full rounded-md border border-slate-700 bg-slate-900/60 px-2 py-1 text-sm text-slate-100"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                    />
                  ) : (
                    <span className="text-slate-100">{user.name}</span>
                  )}
                </td>

                <td className="px-3 py-2">
                  {editingId === user._id ? (
                    <input
                      className="w-full rounded-md border border-slate-700 bg-slate-900/60 px-2 py-1 text-sm text-slate-100"
                      value={editEmail}
                      onChange={(e) => setEditEmail(e.target.value)}
                    />
                  ) : (
                    <span className="text-slate-300">{user.email}</span>
                  )}
                </td>

                <td className="px-3 py-2">
                  <span className="rounded-full bg-slate-800/60 px-2 py-1 text-xs text-slate-200">{user.role}</span>
                </td>

                <td className="px-3 py-2">
                  {user.role === 'admin' ? (
                    <span className="rounded-full bg-slate-800/60 px-2 py-1 text-xs text-slate-200">admin</span>
                  ) : (
                    <select
                      value={user.role}
                      onChange={(e) => changeRole(user._id, e.target.value)}
                      className="rounded-md border border-slate-700 bg-slate-900/60 px-2 py-1 text-sm text-slate-100"
                    >
                      <option value="member">member</option>
                      <option value="trainer">trainer</option>
                      <option value="admin">admin</option>
                    </select>
                  )}
                </td>

                <td className="px-3 py-2">
                  {user.role === 'admin' ? (
                    <span className="text-slate-400">—</span>
                  ) : editingId === user._id ? (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => updateUser(user._id)}
                        className="rounded-md bg-emerald-500 px-3 py-1 text-xs font-semibold text-slate-900 hover:bg-emerald-400"
                      >
                        Save
                      </button>

                      <button
                        onClick={() => {
                          setEditingId(null);
                          setEditName("");
                          setEditEmail("");
                        }}
                        className="rounded-md border border-slate-700 bg-transparent px-3 py-1 text-xs text-slate-200 hover:border-white"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          setEditingId(user._id);
                          setEditName(user.name || "");
                          setEditEmail(user.email || "");
                        }}
                        className="rounded-md bg-indigo-500 px-3 py-1 text-xs font-semibold text-white hover:bg-indigo-400"
                      >
                        Update
                      </button>

                      <button
                        onClick={() => {
                          if (window.confirm("Are you sure?")) {
                            deleteUser(user._id);
                          }
                        }}
                        className="rounded-md bg-red-600 px-3 py-1 text-xs font-semibold text-white hover:bg-red-500"
                      >
                        Delete
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
            </table>
          </div>

          {/* fade overlay when collapsed and content overflows */}
          {!expanded && users.length > 6 && (
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-slate-900/80 to-transparent" />
          )}
        </div>

        {/* see more / show less */}
        {users.length > 6 && (
          <div className="mt-3 flex justify-end">
            <button
              onClick={() => setExpanded((v) => !v)}
              className="rounded-md border border-slate-700 bg-transparent px-3 py-1 text-sm text-slate-200 hover:bg-slate-800/40"
            >
              {expanded ? "Show less" : "See more"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default Users;
