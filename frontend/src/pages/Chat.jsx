import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import apiClient from "../api/client.js";
import AppLayout from "../layouts/AppLayout.jsx";
import ChatInput from "../components/ChatInput.jsx";
import ChatMessage from "../components/ChatMessage.jsx";
import { getErrorMessage } from "../utils/apiError.js";

export default function Chat() {
  const [chatId, setChatId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const chatEndRef = useRef(null);

  useEffect(() => {
    const createChat = async () => {
      try {
        const response = await apiClient.post("/chat/create");
        setChatId(response.data.chat_id);
      } catch (err) {
        setError(getErrorMessage(err, "Failed to create chat"));
      }
    };

    createChat();
  }, []);

  useEffect(() => {
    if (!chatId) {
      return;
    }

    const fetchHistory = async () => {
      try {
        const response = await apiClient.get(`/chat/${chatId}`);
        setMessages(response.data.messages || []);
      } catch (err) {
        setError(getErrorMessage(err, "Failed to load chat history"));
      }
    };

    fetchHistory();
  }, [chatId]);

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  const handleSendMessage = async (content) => {
    if (!chatId) {
      return;
    }

    const trimmed = content.trim();
    if (!trimmed) {
      setError("Message cannot be empty");
      return;
    }

    setError(null);
    setLoading(true);

    const optimisticMessage = {
      id: `temp-${Date.now()}`,
      role: "user",
      content: trimmed
    };

    setMessages((prev) => [...prev, optimisticMessage]);

    try {
      const response = await apiClient.post(`/chat/${chatId}/message`, {
        content: trimmed
      });

      setMessages((prev) => [
        ...prev,
        { id: `assistant-${Date.now()}`, role: "assistant", content: response.data.assistant_message }
      ]);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to send message"));
    } finally {
      setLoading(false);
    }
  };

  const canFinalize = useMemo(() => messages.length > 0, [messages.length]);

  const finalizeChat = async () => {
    if (!chatId || !canFinalize) {
      return;
    }

    setError(null);
    setLoading(true);

    try {
      const response = await apiClient.post(`/chat/${chatId}/finalize`);
      navigate(`/notes/${response.data.id}`);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to finalize chat"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppLayout maxWidth="lg">
      <div className="flex min-h-[70vh] flex-col">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm text-slate-500">Conversation</p>
            <h1 className="text-2xl font-semibold text-ink">Chat with Gemini</h1>
          </div>
          <button
            type="button"
            onClick={finalizeChat}
            disabled={!canFinalize || loading}
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:border-slate-300 disabled:opacity-60"
          >
            Finalize & Generate Notes
          </button>
        </div>

        <div className="flex-1 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="space-y-4 overflow-y-auto pr-2" style={{ maxHeight: "60vh" }}>
            {messages.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-sm text-slate-500">
                Start a conversation to see messages here.
              </div>
            ) : (
              messages.map((message) => (
                <ChatMessage
                  key={message.id}
                  role={message.role}
                  content={message.content}
                />
              ))
            )}
            <div ref={chatEndRef} />
          </div>
          {loading ? (
            <p className="mt-4 text-xs text-slate-500">Gemini is thinking...</p>
          ) : null}
        </div>

        <div className="mt-6">
          {error ? (
            <p className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>
          ) : null}
          <ChatInput onSend={handleSendMessage} loading={loading} />
        </div>
      </div>
    </AppLayout>
  );
}
