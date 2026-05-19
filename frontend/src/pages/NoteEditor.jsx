import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import LinkExtension from "@tiptap/extension-link";

import apiClient from "../api/client.js";
import AppLayout from "../layouts/AppLayout.jsx";
import { getErrorMessage } from "../utils/apiError.js";

export default function NoteEditor() {
  const { id } = useParams();
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(true);
  const [canEdit, setCanEdit] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const editor = useEditor({
    extensions: [
      StarterKit,
      LinkExtension.configure({
        openOnClick: false,
        autolink: true,
        linkOnPaste: true
      })
    ],
    content: "",
    editorProps: {
      attributes: {
        class:
          "min-h-[260px] w-full rounded-lg border border-slate-200 bg-white p-4 text-sm text-slate-700 focus:outline-none"
      }
    }
  });

  useEffect(() => {
    const fetchNote = async () => {
      try {
        const response = await apiClient.get(`/notes/${id}`);
        setTitle(response.data.title);
        editor?.commands.setContent(response.data.content || "");
        setCanEdit(response.data.permission === "edit");
        if (response.data.permission !== "edit") {
          setError("You only have view access to this note.");
        }
      } catch (err) {
        setError(getErrorMessage(err, "Failed to load note"));
      } finally {
        setLoading(false);
      }
    };

    if (editor) {
      fetchNote();
    }
  }, [id, editor]);

  useEffect(() => {
    if (editor) {
      editor.setEditable(canEdit);
    }
  }, [editor, canEdit]);

  const handleSave = async () => {
    if (!editor || !canEdit) {
      return;
    }

    const htmlContent = editor.getHTML();
    if (!title.trim()) {
      setError("Title is required");
      return;
    }

    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      await apiClient.put(`/notes/${id}`, {
        title: title.trim(),
        content: htmlContent
      });
      setSuccess("Note saved successfully.");
    } catch (err) {
      setError(getErrorMessage(err, "Failed to save note"));
    } finally {
      setSaving(false);
    }
  };

  const toggleLink = () => {
    const previousUrl = editor?.getAttributes("link").href;
    const url = window.prompt("Enter a URL", previousUrl || "");
    if (url === null) {
      return;
    }
    if (url === "") {
      editor?.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }
    editor?.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
  };

  return (
    <AppLayout maxWidth="lg">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-500">Edit note</p>
          <h1 className="text-2xl font-semibold text-ink">Refine your summary</h1>
        </div>
        <Link className="text-sm font-semibold text-accent" to={`/notes/${id}`}>
          Back to note
        </Link>
      </div>

      {loading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
          Loading editor...
        </div>
      ) : error ? (
        <div className="rounded-xl border border-red-100 bg-red-50 p-6 text-sm text-red-600">
          {error}
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4">
            <label className="block text-sm font-medium text-slate-600">Title</label>
            <input
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              disabled={!canEdit}
              className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-accent focus:outline-none focus:ring-2 focus:ring-accentSoft"
              placeholder="Note title"
            />
          </div>

          <div className="mb-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => editor?.chain().focus().toggleBold().run()}
              disabled={!canEdit}
              className={`rounded-lg border px-3 py-1 text-sm font-semibold ${
                editor?.isActive("bold")
                  ? "border-ink bg-ink text-white"
                  : "border-slate-200 text-slate-600"
              }`}
            >
              Bold
            </button>
            <button
              type="button"
              onClick={() => editor?.chain().focus().toggleItalic().run()}
              disabled={!canEdit}
              className={`rounded-lg border px-3 py-1 text-sm font-semibold ${
                editor?.isActive("italic")
                  ? "border-ink bg-ink text-white"
                  : "border-slate-200 text-slate-600"
              }`}
            >
              Italic
            </button>
            <button
              type="button"
              onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}
              disabled={!canEdit}
              className={`rounded-lg border px-3 py-1 text-sm font-semibold ${
                editor?.isActive("heading", { level: 2 })
                  ? "border-ink bg-ink text-white"
                  : "border-slate-200 text-slate-600"
              }`}
            >
              Heading
            </button>
            <button
              type="button"
              onClick={() => editor?.chain().focus().toggleBulletList().run()}
              disabled={!canEdit}
              className={`rounded-lg border px-3 py-1 text-sm font-semibold ${
                editor?.isActive("bulletList")
                  ? "border-ink bg-ink text-white"
                  : "border-slate-200 text-slate-600"
              }`}
            >
              Bullet list
            </button>
            <button
              type="button"
              disabled={!canEdit}
              onClick={toggleLink}
              className={`rounded-lg border px-3 py-1 text-sm font-semibold ${
                editor?.isActive("link")
                  ? "border-ink bg-ink text-white"
                  : "border-slate-200 text-slate-600"
              }`}
            >
              Link
            </button>
          </div>

          <div className="editor-surface">
            <EditorContent editor={editor} />
          </div>

          {success ? (
            <p className="mt-4 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-600">
              {success}
            </p>
          ) : null}

          <div className="mt-6 flex justify-end">
            <button
              type="button"
              onClick={handleSave}
              disabled={saving || !canEdit}
              className="rounded-lg bg-ink px-4 py-2 text-sm font-semibold text-white hover:bg-slate-900 disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save changes"}
            </button>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
