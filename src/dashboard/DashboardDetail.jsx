import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { CircularProgressbar, buildStyles } from 'react-circular-progressbar';
import 'react-circular-progressbar/dist/styles.css';
import { Bar, Pie } from 'react-chartjs-2';
import { Chart, ArcElement, BarElement, CategoryScale, LinearScale, Tooltip, Legend } from 'chart.js';
Chart.register(ArcElement, BarElement, CategoryScale, LinearScale, Tooltip, Legend);

const PAGE_SIZE = 10;

export default function DashboardDetail() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const enrollmentId = searchParams.get('enrollmentId');
  const [detail, setDetail] = useState(null);
  const [loadingUpdate, setLoadingUpdate] = useState(false);

  const [page, setPage] = useState(1);


  console.log(detail)

  useEffect(() => {
    if (!enrollmentId) return;
    fetchDetail();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enrollmentId]);

  function fetchDetail() {
    const token = localStorage.getItem('access_token');
    axios
      .get(`https://learn-track-backend-production.up.railway.app/api/dashboard/${enrollmentId}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })
      .then(res => {
        setDetail(res.data);
        setPage(1);
      })
      .catch(err => {
        console.error("Error fetching detail:", err);
      });
  }

const handleCompleteTutorial = (tutorialId) => {
  if (loadingUpdate) return;
  setLoadingUpdate(true);
  const token = localStorage.getItem('access_token');
  axios
    .post(
      `https://learn-track-backend-production.up.railway.app/api/progress/tutorials/${tutorialId}`,
      { status: "completed" },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        }
      }
    )
    .then(() => {
      fetchDetail();
    })
    .catch(error => {
      console.error('Error updating progress:', error);
    })
    .finally(() => setLoadingUpdate(false));
};

  if (!detail) return <div className="text-center py-20 text-slate-300">Loading...</div>;

  // Data chart
  const total = detail.tutorials.length;
  const completed = detail.tutorials.filter(t => t.status === "completed").length;
  const notStarted = detail.tutorials.filter(t => t.status === "not_started").length;
  const progressPercent = (completed / total) * 100;

  const barData = {
    labels: ["Selesai", "Belum Mulai"],
    datasets: [
      {
        label: "Jumlah Modul",
        backgroundColor: ["#16a34a", "#64748b"],
        data: [completed, notStarted],
      }
    ]
  };
  const pieData = {
    labels: ["Selesai", "Belum Mulai"],
    datasets: [
      {
        data: [completed, notStarted],
        backgroundColor: ["#16a34a", "#a3a3a3"],
        hoverBackgroundColor: ["#15803d", "#475569"],
        borderWidth: 1,
      }
    ]
  };

  // Pagination
  const totalPages = Math.ceil(detail.tutorials.length / PAGE_SIZE);
  const paginatedTutorials = detail.tutorials.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50">
      {/* Header */}
      <header className="sticky top-0 z-20 border-b border-slate-800 bg-slate-950/90 backdrop-blur">
        <div className="max-w-6xl mx-auto flex items-center justify-between px-4 py-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate(-1)}
              className="inline-flex items-center gap-2 text-sm text-slate-300 hover:text-white transition"
            >
              <span className="text-lg">←</span>
              <span>Kembali ke Learning Path</span>
            </button>
          </div>
        </div>
      </header>
      <main className="max-w-6xl mx-auto px-4 py-8">
        <h2 className="text-2xl font-bold mb-2">{detail.course_name}</h2>
        {/* Chart section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="flex flex-col items-center justify-center bg-slate-900 rounded-xl p-4">
            <CircularProgressbar
              value={progressPercent}
              text={`${progressPercent.toFixed(0)}%`}
              styles={buildStyles({
                pathColor: "rgb(251 191 36)",
                textColor: "#fff",
                trailColor: "#334155",
                backgroundColor: "#1e293b",
              })}
            />
            <div className="mt-3 font-semibold text-slate-300 text-sm text-center">{completed}/{total} Modul Selesai</div>
          </div>
          <div className="bg-slate-900 rounded-xl p-4 flex flex-col items-center">
            <div className="text-sm font-medium mb-2">Distribusi Status Modul</div>
            <Pie
              data={pieData}
              options={{
                plugins: {
                  legend: { display: true, position: "bottom", labels: { color: "#f1f5f9", font: { size: 12 } } }
                }
              }}
              style={{ maxHeight: 170 }}
            />
          </div>
          <div className="bg-slate-900 rounded-xl p-4 flex flex-col items-center">
            <div className="text-sm font-medium mb-2">Bar Chart Progress</div>
            <Bar
              data={barData}
              options={{
                indexAxis: 'y',
                plugins: {
                  legend: { display: false },
                },
                scales: {
                  x: { grid: { color: "#334155" }, ticks: { color: "#f1f5f9" }, beginAtZero: true, max: total },
                  y: { grid: { color: "#334155" }, ticks: { color: "#f1f5f9" } },
                },
              }}
              style={{ maxHeight: 170 }}
            />
          </div>
        </div>

        {/* Daftar Tutorial + Paginasi */}
        <section className="mb-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {paginatedTutorials.map(tutorial => (
            <div
              key={tutorial.tutorial_id}
              className="flex flex-col h-full rounded-xl border border-slate-800 bg-slate-900/70 p-4 shadow shadow-slate-950/30"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[13px] font-medium text-slate-100">{tutorial.title}</span>

                {/* Button update status jika belum selesai */}
                {tutorial.status === "not_started" ? (
                  <button
                    className="bg-amber-600 hover:bg-amber-700 text-xs text-white px-3 py-1 rounded-full transition-all disabled:opacity-60"
                    disabled={loadingUpdate}
                    onClick={() => handleCompleteTutorial(tutorial.tutorial_id)}
                  >
                    Tandai Selesai
                  </button>
                ) : (
                  <span className="bg-green-600/90 text-xs text-white px-2 py-1 rounded-full">Selesai</span>
                )}
              </div>
            </div>
          ))}
        </section>
        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-3 mt-4">
            <button
              className="px-3 py-1.5 text-xs bg-slate-800 hover:bg-slate-700 rounded disabled:opacity-40"
              onClick={() => setPage(p => Math.max(p - 1, 1))}
              disabled={page === 1}
            >Prev</button>
            {[...Array(totalPages)].map((_, idx) => (
              <button
                key={idx}
                className={`px-3 py-1.5 text-xs rounded ${page === idx + 1
                  ? "bg-amber-500 text-slate-950 font-bold"
                  : "bg-slate-800 text-slate-100 hover:bg-slate-700"
                  }`}
                onClick={() => setPage(idx + 1)}
              >{idx + 1}</button>
            ))}
            <button
              className="px-3 py-1.5 text-xs bg-slate-800 hover:bg-slate-700 rounded disabled:opacity-40"
              onClick={() => setPage(p => Math.min(p + 1, totalPages))}
              disabled={page === totalPages}
            >Next</button>
          </div>
        )}
      </main>
    </div>
  );
}
