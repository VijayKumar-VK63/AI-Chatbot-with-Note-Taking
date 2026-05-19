import { useState } from "react";

export default function ChatInput({ onSend, loading }) {
  const [message, setMessage] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!message.trim()) {
      return;
    }
    onSend(message);
    setMessage("");
  };

  return (
    <form className="flex gap-3" onSubmit={handleSubmit}>
      <input
        type="text"
        className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-accent focus:outline-none focus:ring-2 focus:ring-accentSoft"
        value={message}
        onChange={(event) => setMessage(event.target.value)}
        placeholder="Type your message..."
        disabled={loading}
      />
      <button
        type="submit"
        disabled={loading || !message.trim()}
        className="rounded-lg bg-ink px-4 py-2 text-sm font-semibold text-white hover:bg-slate-900 disabled:opacity-60"
      >
        {loading ? "Sending..." : "Send"}
      </button>
    </form>
  );
}
