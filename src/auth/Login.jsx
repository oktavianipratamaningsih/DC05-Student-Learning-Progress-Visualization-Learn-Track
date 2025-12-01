import { useState } from "react";
import { useAuth } from "../hooks/useAuth"; // Import Controller

export default function Login({ onLogin }) {
  const { login, loading, error } = useAuth(); // Pakai Controller
  const [form, setForm] = useState({ email: "", password: "" });

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.email || !form.password) return;
    // Panggil fungsi login dari Controller
    login(form.email, form.password, onLogin);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center px-4">
      <div className="w-full max-w-2xl">
        <div className="bg-slate-900/95 rounded-3xl shadow-2xl overflow-hidden flex">
          <div className="w-20 bg-gradient-to-b from-sky-400 to-cyan-400" />
          <div className="flex-1 px-10 py-10">
            <h1 className="text-3xl font-semibold text-white mb-2 flex items-center gap-2">
              Selamat datang <span className="text-3xl">👋</span>
            </h1>
            <p className="text-sm text-slate-400 mb-8">
              Masuk untuk mengakses dashboard.
            </p>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-slate-200 mb-2">
                  Email
                </label>
                <input
                  type="email"
                  name="email"
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950/70 text-slate-100 px-4 py-3"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-200 mb-2">
                  Password
                </label>
                <input
                  type="password"
                  name="password"
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950/70 text-slate-100 px-4 py-3"
                  required
                />
              </div>

              {error && <p className="text-sm text-red-500">{error}</p>}

              <button
                disabled={loading}
                type="submit"
                className="w-full mt-2 rounded-xl bg-sky-500 hover:bg-sky-600 text-white font-semibold py-3 transition shadow-lg shadow-sky-900/40 disabled:opacity-50"
              >
                {loading ? "Memuat..." : "Masuk"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
