import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import apiClient from "../api/client.js";
import AppLayout from "../layouts/AppLayout.jsx";
import { getErrorMessage } from "../utils/apiError.js";

export default function SharedNotes() {
  const [notes, setNotes] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSharedNotes = async () => {
      try {
        const response = await apiClient.get("/notes/shared-with-me");
        setNotes(response.data || []);
      } catch (err) {
        setError(getErrorMessage(err, "Failed to load shared notes"));
      } finally {
        setLoading(false);
      }
    };

    fetchSharedNotes();
  }, []);

  return (
    <AppLayout maxWidth="lg">
      <div className="mb-6 flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-500">Shared with you</p>
            <h1 className="text-2xl font-semibold text-ink">Shared notes</h1>
          </div>
          <Link
            to="/notes"
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:border-slate-300"
          >
            Back to notes
          </Link>
        </div>

      {loading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
          Loading shared notes...
        </div>
      ) : error ? (
        <div className="rounded-xl border border-red-100 bg-red-50 p-6 text-sm text-red-600">
          {error}
        </div>
      ) : notes.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 bg-white p-6 text-sm text-slate-500">
          No notes have been shared with you yet.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {notes.map((note) => (
            <div
              key={note.note_id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-ink">{note.title}</h3>
                <span className="rounded-full bg-slate-100 px-2 py-1 text-xs text-slate-600">
                  {note.permission}
                </span>
              </div>
              <p className="mt-2 text-sm text-slate-500">Owner: {note.owner_email}</p>
              <div className="mt-4 flex justify-between">
                <Link
                  to={`/notes/${note.note_id}`}
                  className="text-sm font-semibold text-accent"
                >
                  Open note
                </Link>
                <Link
                  to={
                    note.permission === "edit"
                      ? `/notes/${note.note_id}/edit`
                      : `/notes/${note.note_id}`
                  }
                  className="text-sm font-semibold text-slate-600"
                >
                  {note.permission === "edit" ? "Edit" : "View"}
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </AppLayout>
  );
}
