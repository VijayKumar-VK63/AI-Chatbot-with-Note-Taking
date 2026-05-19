import { useState } from "react";

import apiClient from "../api/client.js";
import { getErrorMessage } from "../utils/apiError.js";

export default function ShareModal({ noteId, onClose }) {
  const [email, setEmail] = useState("");
  const [permission, setPermission] = useState("view");
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [loading, setLoading] = useState(false);

  const isEmailValid = (value) => /\S+@\S+\.\S+/.test(value);

  const handleShare = async (event) => {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    if (!isEmailValid(email)) {
      setError("Enter a valid email address");
      return;
    }

    setLoading(true);

    try {
      await apiClient.post(`/notes/${noteId}/share`, { email, permission });
      setSuccess("Note shared successfully.");
      setEmail("");
    } catch (err) {
      setError(getErrorMessage(err, "Failed to share note"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-lg">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-ink">Share note</h2>
          <button
            type="button"
            onClick={onClose}
            className="text-sm font-semibold text-slate-500 hover:text-slate-700"
          >
            Close
          </button>
        </div>

        <form className="space-y-4" onSubmit={handleShare}>
          <div>
            <label className="block text-sm font-medium text-slate-600">Email</label>
            <input
              type="email"
              className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-accent focus:outline-none focus:ring-2 focus:ring-accentSoft"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="teammate@example.com"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-600">Permission</label>
            <select
              className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-accent focus:outline-none focus:ring-2 focus:ring-accentSoft"
              value={permission}
              onChange={(event) => setPermission(event.target.value)}
            >
              <option value="view">View only</option>
              <option value="edit">Can edit</option>
            </select>
          </div>

          {error ? (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>
          ) : null}
          {success ? (
            <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-600">
              {success}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-ink px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-900 disabled:opacity-60"
          >
            {loading ? "Sharing..." : "Share"}
          </button>
        </form>
      </div>
    </div>
  );
}
