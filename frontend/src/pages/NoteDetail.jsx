import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import apiClient from "../api/client.js";
import AppLayout from "../layouts/AppLayout.jsx";
import ShareModal from "../components/ShareModal.jsx";
import { getErrorMessage } from "../utils/apiError.js";

export default function NoteDetail() {
  const { id } = useParams();
  const [note, setNote] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showShare, setShowShare] = useState(false);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [asking, setAsking] = useState(false);

  useEffect(() => {
    const fetchNote = async () => {
      try {
        const response = await apiClient.get(`/notes/${id}`);
        setNote(response.data);
      } catch (err) {
        setError(getErrorMessage(err, "Failed to load note"));
      } finally {
        setLoading(false);
      }
    };

    fetchNote();
  }, [id]);

  return (
    <AppLayout maxWidth="md">
      <div className="flex items-center justify-between">
          <Link className="text-sm font-semibold text-accent" to="/notes">
            Back to notes
          </Link>
          {note ? (
            <div className="flex items-center gap-2">
              {note.is_owner ? (
                <button
                  type="button"
                  onClick={() => setShowShare(true)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:border-slate-300"
                >
                  Share
                </button>
              ) : null}
              {note.permission === "edit" ? (
                <Link
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:border-slate-300"
                  to={`/notes/${note.id}/edit`}
                >
                  Edit note
                </Link>
              ) : null}
            </div>
          ) : null}
        </div>

        {loading ? (
          <div className="mt-6 rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
            Loading note...
          </div>
        ) : error ? (
          <div className="mt-6 rounded-xl border border-red-100 bg-red-50 p-6 text-sm text-red-600">
            {error}
          </div>
        ) : note ? (
          <div className="mt-6 space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-2xl font-semibold text-ink">{note.title}</h1>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600">
                  {note.is_owner ? "Owner" : `${note.permission} access`}
                </span>
              </div>
              <p className="mt-2 text-sm text-slate-500">
                Created: {new Date(note.created_at).toLocaleString()}
              </p>
              <p className="text-sm text-slate-500">
                Updated: {new Date(note.updated_at).toLocaleString()}
              </p>

              <div
                className="mt-6 text-sm text-slate-700 prose max-w-none"
                dangerouslySetInnerHTML={{ __html: note.content }}
              />
            </div>

            {note.permission === "view" && !note.is_owner ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="text-lg font-semibold text-ink">Ask about this note</h2>
                <p className="mt-1 text-sm text-slate-500">
                  View-only access still allows you to ask questions.
                </p>
                <div className="mt-4 flex flex-col gap-3 md:flex-row">
                  <input
                    type="text"
                    className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-accent focus:outline-none focus:ring-2 focus:ring-accentSoft"
                    placeholder="Ask a question about this note"
                    value={question}
                    onChange={(event) => setQuestion(event.target.value)}
                  />
                  <button
                    type="button"
                    onClick={async () => {
                      const trimmed = question.trim();
                      if (!trimmed) {
                        setAnswer("Please enter a question.");
                        return;
                      }
                      setAsking(true);
                      setAnswer("");
                      try {
                        const response = await apiClient.post(`/notes/${note.id}/ask`, {
                          question: trimmed
                        });
                        setAnswer(response.data.answer);
                      } catch (err) {
                        setAnswer(getErrorMessage(err, "Failed to get answer"));
                      } finally {
                        setAsking(false);
                      }
                    }}
                    disabled={asking}
                    className="rounded-lg bg-ink px-4 py-2 text-sm font-semibold text-white hover:bg-slate-900 disabled:opacity-60"
                  >
                    {asking ? "Asking..." : "Ask"}
                  </button>
                </div>
                {answer ? (
                  <div className="mt-4 rounded-lg bg-slate-50 px-4 py-3 text-sm text-slate-700">
                    {answer}
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>
        ) : null}
      {showShare && note ? (
        <ShareModal noteId={note.id} onClose={() => setShowShare(false)} />
      ) : null}
    </AppLayout>
  );
}
