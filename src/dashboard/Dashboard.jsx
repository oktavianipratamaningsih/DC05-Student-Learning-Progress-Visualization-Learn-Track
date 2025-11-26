import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

export default function Dashboard({ email, onLogout }) {
  const [enrollments, setEnrollments] = useState([]);
  const [user, setUser] = useState(null);

  const displayName =
    (user?.name || email?.split("@")[0] || "Learner");

  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    axios
      .get("https://learn-track-backend-production.up.railway.app/api/dashboard", {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })
      .then((response) => {
        setUser(response.data.user);
        setEnrollments(response.data.enrollments ?? []);
        console.log(response.data);
      })
      .catch((error) => {
        console.error("Terjadi error:", error);
      });
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50">
      <header className="border-b border-slate-800 bg-slate-950/90 backdrop-blur">
        <div className="max-w-6xl mx-auto flex items-center justify-between px-4 py-4">
          <div>
            <h1 className="text-lg font-semibold text-slate-50">
              Learning Path Dashboard
            </h1>
            <p className="text-xs text-slate-400">
              Pilih kelas untuk melihat dashboard course dan progres belajarmu.
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-xs text-slate-400">Masuk sebagai</p>
              <p className="text-sm font-medium text-slate-100">
                {displayName}
              </p>
            </div>
            <button
              onClick={onLogout}
              className="text-xs rounded-full border border-slate-700 px-3 py-1.5 text-slate-200 hover:bg-slate-800 transition"
            >
              Keluar
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        <section className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-slate-50 mb-1">
              Pilih Learning Path
            </h2>
            <p className="text-sm text-slate-400 max-w-xl">
              Setiap kartu di bawah ini adalah satu jalur karier. Klik salah
              satu untuk melihat struktur course, modul, dan progres belajarmu.
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs text-slate-400">
            <div className="h-10 w-10 rounded-full bg-gradient-to-br from-sky-500 to-cyan-400 flex items-center justify-center text-slate-950 font-semibold">
              {displayName.charAt(0)?.toUpperCase() || "U"}
            </div>
            <div>
              <p className="font-medium text-slate-100">{displayName}</p>
              <p className="text-[11px] text-slate-500">
                Personalized dashboard • {enrollments.length} learning path
              </p>
            </div>
          </div>
        </section>

        <section className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {enrollments.map((en) => (
            <button
              key={en.enrollment_id}
              onClick={() => navigate(`/dashboard/detail?enrollmentId=${en.enrollment_id}`)}
              className="group relative flex h-full flex-col rounded-2xl border border-slate-800 bg-slate-900/70 p-4 text-left shadow-lg shadow-slate-950/40 hover:border-slate-500/70 hover:bg-slate-900/90 transition transform hover:-translate-y-1 hover:shadow-xl"
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="inline-flex items-center rounded-full bg-slate-800/80 px-3 py-1 text-[11px] font-medium text-slate-200">
                  Learning Path
                </span>
                <span className="text-[11px] text-slate-400">
                  {en.course.learning_path}
                </span>
              </div>
              <h3 className="text-base font-semibold text-slate-50 mb-1">
                {en.course.name}
              </h3>
              <div className="mt-auto">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[11px] text-slate-400">
                    Progres
                  </span>
                  <span className="text-[11px] text-slate-200">
                    {Number(en.progress_percent).toFixed(1)}%
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                  <div
                    style={{ width: `${en.progress_percent}%` }}
                    className="h-full bg-gradient-to-r from-amber-500 to-orange-500 transition-all duration-500"
                  />
                </div>
              </div>
              <div className="pointer-events-none absolute inset-px rounded-2xl opacity-0 group-hover:opacity-100 bg-gradient-to-br from-amber-500 to-orange-500 mix-blend-soft-light transition" />
            </button>
          ))}
        </section>
      </main>
    </div>
  );
}
