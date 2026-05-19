import { Link } from "react-router-dom";

export default function NoteCard({ note }) {
  const plainText = note.content.replace(/<[^>]+>/g, "");
  const preview = plainText.length > 140 ? `${plainText.slice(0, 140)}...` : plainText;

  return (
    <Link
      to={`/notes/${note.id}`}
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-slate-300"
    >
      <h3 className="text-lg font-semibold text-ink">{note.title}</h3>
      <p className="mt-2 text-sm text-slate-600 line-clamp-3">{preview}</p>
      <p className="mt-4 text-xs text-slate-400">
        {new Date(note.created_at).toLocaleDateString()}
      </p>
    </Link>
  );
}
