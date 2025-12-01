import { useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useCourseDetail } from "../hooks/useCourseDetail"; // Import Controller

// Import Chart libs (sama seperti sebelumnya)
import { CircularProgressbar, buildStyles } from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";
import { Bar, Pie } from "react-chartjs-2";
import {
  Chart,
  ArcElement,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
} from "chart.js";
Chart.register(
  ArcElement,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend
);

const PAGE_SIZE = 10;

export default function DashboardDetail() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const enrollmentId = searchParams.get("enrollmentId");

  // [Source: 9, 12] Menggunakan Controller untuk Data & Action
  const { detail, loading, updating, markModuleComplete } =
    useCourseDetail(enrollmentId);
  const [page, setPage] = useState(1);

  if (loading || !detail)
    return (
      <div className="text-center py-20 text-slate-300">Memuat Materi...</div>
    );

  // --- Visual Logic (Chart Data) ---
  const total = detail.tutorials.length;
  const completed = detail.tutorials.filter(
    (t) => t.status === "completed"
  ).length;
  const notStarted = detail.tutorials.filter(
    (t) => t.status === "not_started"
  ).length;
  const progressPercent = total === 0 ? 0 : (completed / total) * 100;

  const barData = {
    labels: ["Selesai", "Belum Mulai"],
    datasets: [
      {
        label: "Jumlah Modul",
        backgroundColor: ["#16a34a", "#64748b"],
        data: [completed, notStarted],
      },
    ],
  };
  const pieData = {
    labels: ["Selesai", "Belum Mulai"],
    datasets: [
      {
        data: [completed, notStarted],
        backgroundColor: ["#16a34a", "#a3a3a3"],
        borderWidth: 1,
      },
    ],
  };

  const totalPages = Math.ceil(total / PAGE_SIZE);
  const paginatedTutorials = detail.tutorials.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50">
      <header className="sticky top-0 z-20 border-b border-slate-800 bg-slate-950/90 backdrop-blur">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 text-sm text-slate-300 hover:text-white transition"
          >
            <span className="text-lg">←</span>
            <span>Kembali ke Learning Path</span>
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        <h2 className="text-2xl font-bold mb-6">{detail.course_name}</h2>

        {/* Chart Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="flex flex-col items-center justify-center bg-slate-900 rounded-xl p-4">
            <CircularProgressbar
              value={progressPercent}
              text={`${progressPercent.toFixed(0)}%`}
              styles={buildStyles({
                pathColor: "rgb(251 191 36)",
                textColor: "#fff",
                trailColor: "#334155",
              })}
            />
            <div className="mt-3 font-semibold text-slate-300 text-sm">
              {completed}/{total} Modul Selesai
            </div>
          </div>
          <div className="bg-slate-900 rounded-xl p-4 flex flex-col items-center">
            <Pie
              data={pieData}
              options={{
                plugins: {
                  legend: { position: "bottom", labels: { color: "#f1f5f9" } },
                },
              }}
              style={{ maxHeight: 170 }}
            />
          </div>
          <div className="bg-slate-900 rounded-xl p-4 flex flex-col items-center">
            <Bar
              data={barData}
              options={{
                indexAxis: "y",
                plugins: { legend: { display: false } },
                scales: {
                  x: { ticks: { color: "#f1f5f9" } },
                  y: { ticks: { color: "#f1f5f9" } },
                },
              }}
              style={{ maxHeight: 170 }}
            />
          </div>
        </div>

        {/* List Tutorial [Source: 10] */}
        <section className="mb-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {paginatedTutorials.map((tutorial) => (
            <div
              key={tutorial.tutorial_id}
              className="flex flex-col h-full rounded-xl border border-slate-800 bg-slate-900/70 p-4 shadow"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[13px] font-medium text-slate-100">
                  {tutorial.title}
                </span>
                {/* [Source: 11] Tombol Action */}
                {tutorial.status === "not_started" ? (
                  <button
                    className="bg-amber-600 hover:bg-amber-700 text-xs text-white px-3 py-1 rounded-full transition-all disabled:opacity-60"
                    disabled={updating}
                    onClick={() => markModuleComplete(tutorial.tutorial_id)}
                  >
                    {updating ? "..." : "Tandai Selesai"}
                  </button>
                ) : (
                  <span className="bg-green-600/90 text-xs text-white px-2 py-1 rounded-full">
                    Selesai
                  </span>
                )}
              </div>
            </div>
          ))}
        </section>

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-3 mt-4">
            <button
              className="px-3 py-1 text-xs bg-slate-800 rounded disabled:opacity-40"
              onClick={() => setPage((p) => Math.max(p - 1, 1))}
              disabled={page === 1}
            >
              Prev
            </button>
            <span className="text-xs text-slate-400">
              Hal {page} dari {totalPages}
            </span>
            <button
              className="px-3 py-1 text-xs bg-slate-800 rounded disabled:opacity-40"
              onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
              disabled={page === totalPages}
            >
              Next
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
