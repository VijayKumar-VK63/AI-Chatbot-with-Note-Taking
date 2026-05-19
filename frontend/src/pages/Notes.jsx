import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import apiClient from "../api/client.js";
import AppLayout from "../layouts/AppLayout.jsx";
import NoteCard from "../components/NoteCard.jsx";
import { getErrorMessage } from "../utils/apiError.js";

export default function Notes() {
  const [notes, setNotes] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNotes = async () => {
      try {
        const response = await apiClient.get("/notes/");
        setNotes(response.data.notes || []);
      } catch (err) {
        setError(getErrorMessage(err, "Failed to load notes"));
      } finally {
        setLoading(false);
      }
    };

    fetchNotes();
  }, []);

  return (
    <AppLayout maxWidth="lg">
      <div className="mb-6 flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-500">Notes</p>
            <h1 className="text-2xl font-semibold text-ink">Your summaries</h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              to="/shared-notes"
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:border-slate-300"
            >
              Shared with me
            </Link>
            <Link
              to="/chat"
              className="rounded-lg bg-ink px-4 py-2 text-sm font-semibold text-white hover:bg-slate-900"
            >
              New Chat
            </Link>
          </div>
        </div>

      {loading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
          Loading notes...
        </div>
      ) : error ? (
        <div className="rounded-xl border border-red-100 bg-red-50 p-6 text-sm text-red-600">
          {error}
        </div>
      ) : notes.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 bg-white p-6 text-sm text-slate-500">
          No notes yet. Finalize a chat to generate your first note.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {notes.map((note) => (
            <NoteCard key={note.id} note={note} />
          ))}
        </div>
      )}
    </AppLayout>
  );
}
