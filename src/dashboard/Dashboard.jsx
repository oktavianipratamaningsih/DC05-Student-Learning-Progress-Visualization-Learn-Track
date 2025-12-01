import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDashboardData } from "../hooks/useDashboardData";

export default function Dashboard({ onLogout }) {
  const { user, learningPaths, loading } = useDashboardData();
  const navigate = useNavigate();

  // State untuk menyimpan Path mana yang sedang dibuka
  const [selectedPath, setSelectedPath] = useState(null);

  const displayName =
    user?.user_metadata?.full_name ||
    user?.name ||
    user?.email?.split("@")[0] ||
    "Learner";

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-400">
        Memuat Dashboard...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50">
      {/* Header Tetap Sama */}
      <header className="border-b border-slate-800 bg-slate-950/90 backdrop-blur sticky top-0 z-10">
        <div className="max-w-6xl mx-auto flex items-center justify-between px-4 py-4">
          <div>
            <h1 className="text-lg font-semibold text-slate-50">
              Learning Path Dashboard
            </h1>
            <p className="text-xs text-slate-400">
              Pantau progres belajar karier codingmu.
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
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
        {/* LOGIKA TAMPILAN: Jika belum pilih path, tampilkan daftar Path. Jika sudah, tampilkan daftar Course */}

        {!selectedPath ? (
          /* --- TAMPILAN LEVEL 1: LIST LEARNING PATH --- */
          <>
            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-slate-50 mb-1">
                Pilih Learning Path
              </h2>
              <p className="text-sm text-slate-400">
                Pilih jalur karier yang ingin kamu pelajari hari ini.
              </p>
            </section>

            <section className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {learningPaths.map((path) => (
                <button
                  key={path.path_id}
                  onClick={() => setSelectedPath(path)} // Set path yang dipilih
                  className="group relative flex flex-col rounded-2xl border border-slate-800 bg-slate-900/70 p-6 text-left shadow-lg hover:border-sky-500/50 hover:bg-slate-900/90 transition transform hover:-translate-y-1"
                >
                  <div className="mb-4">
                    <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-sky-500 to-indigo-600 flex items-center justify-center text-white font-bold text-xl mb-3 shadow-lg shadow-sky-900/20">
                      {path.path_name.charAt(0)}
                    </div>
                    <h3 className="text-lg font-bold text-slate-50">
                      {path.path_name}
                    </h3>
                    <p className="text-xs text-slate-400 mt-1">
                      {path.courses.length} Course Tersedia
                    </p>
                  </div>

                  {/* Progress Path  */}
                  <div className="mt-auto pt-4 border-t border-slate-800/50">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[11px] font-medium text-slate-400">
                        Total Progres
                      </span>
                      <span className="text-[11px] font-bold text-sky-400">
                        {Number(path.path_progress_percent).toFixed(0)}%
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                      <div
                        style={{ width: `${path.path_progress_percent}%` }}
                        className="h-full bg-sky-500 transition-all duration-500"
                      />
                    </div>
                  </div>
                </button>
              ))}
            </section>
          </>
        ) : (
          /* --- TAMPILAN LEVEL 2: LIST COURSE (DALAM PATH TERPILIH) --- */
          <>
            <button
              onClick={() => setSelectedPath(null)} // Tombol kembali ke list path
              className="mb-6 inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white transition"
            >
              ← Kembali ke Daftar Path
            </button>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-slate-50 mb-1">
                {selectedPath.path_name}
              </h2>
              <p className="text-sm text-slate-400">
                Daftar course yang tersedia dalam alur belajar ini.
              </p>
            </section>

            <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {selectedPath.courses.map((course) => (
                <div
                  key={course.course_id}
                  className="flex flex-col rounded-xl border border-slate-800 bg-slate-900/40 p-5 hover:bg-slate-900/80 transition"
                >
                  <h4 className="font-semibold text-slate-100 mb-2 line-clamp-2 min-h-[3rem]">
                    {course.course_name}
                  </h4>

                  {/* Cek apakah user sudah enroll (punya enrollment_id)  */}
                  {course.enrollment_id ? (
                    <div className="mt-auto">
                      <div className="flex items-center justify-between mb-2 mt-2">
                        <span className="text-[10px] text-slate-400">
                          Progres Kamu
                        </span>
                        <span className="text-[10px] text-amber-400">
                          {Number(course.progress_percent).toFixed(0)}%
                        </span>
                      </div>
                      <div className="h-1 w-full rounded-full bg-slate-800 mb-4">
                        <div
                          style={{ width: `${course.progress_percent}%` }}
                          className="h-full bg-amber-500"
                        />
                      </div>
                      <button
                        onClick={() =>
                          navigate(
                            `/dashboard/detail?enrollmentId=${course.enrollment_id}`
                          )
                        }
                        className="w-full py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold transition"
                      >
                        Lanjutkan Belajar
                      </button>
                    </div>
                  ) : (
                    <div className="mt-auto pt-4">
                      <button
                        disabled
                        className="w-full py-2 rounded-lg border border-slate-700 text-slate-500 text-xs font-medium cursor-not-allowed bg-slate-950"
                      >
                        Belum Diambil
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </section>
          </>
        )}
      </main>
    </div>
  );
}
