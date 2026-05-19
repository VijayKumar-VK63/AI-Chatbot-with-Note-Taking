import { useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext.jsx";
import AppLayout from "../layouts/AppLayout.jsx";

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <AppLayout maxWidth="md">
      <div className="rounded-2xl bg-white p-8 shadow-sm border border-slate-100">
        <p className="text-sm text-slate-500">Dashboard</p>
        <h1 className="text-3xl font-semibold text-ink">Welcome back</h1>
        <p className="mt-2 text-sm text-slate-600">
          You are signed in as <span className="font-semibold">{user?.email}</span>.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => navigate("/chat")}
            className="rounded-lg bg-ink px-4 py-2 text-sm font-semibold text-white hover:bg-slate-900"
          >
            Go to Chat
          </button>
          <button
            type="button"
            onClick={() => navigate("/notes")}
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:border-slate-300"
          >
            View Notes
          </button>
        </div>
      </div>
    </AppLayout>
  );
}
