import { useState } from "react";
import axios from "axios";  // Import axios untuk request HTTP

export default function Login({ onLogin }) {
  const [form, setForm] = useState({
    email: "",
    password: "",
  });
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.email || !form.password) {
      setError("Email dan password wajib diisi.");
      return;
    }

    setError("");

    try {
      // Kirim permintaan login ke backend
      const response = await axios.post('https://learn-track-backend-production.up.railway.app/api/auth/login', {
        email: form.email,
        password: form.password,
      });

    if (response.data.session) {
      // Jika login sukses, simpan token dan panggil onLogin
      const token = response.data.session.access_token;
      localStorage.setItem("access_token", token);  // Menyimpan token di localStorage

      onLogin(form.email);  // Panggil onLogin setelah login berhasil
      } else {
        setError("Email atau password salah.");
      }
    } catch (err) {
      console.error("Login error:", err);  // Cek jika ada error dari axios
      setError("Terjadi kesalahan saat login, coba lagi.");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center px-4">
      <div className="w-full max-w-2xl">
        <div className="bg-slate-900/95 rounded-3xl shadow-2xl overflow-hidden flex">
          <div className="w-20 bg-gradient-to-b from-sky-400 to-cyan-400" />

          <div className="flex-1 px-10 py-10">
            <div className="mb-8">
              <h1 className="text-3xl font-semibold text-white mb-2 flex items-center gap-2">
                Selamat datang <span className="text-3xl">👋</span>
              </h1>
              <p className="text-sm text-slate-400">
                Masuk untuk mengakses dashboard progres belajar kamu.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-slate-200 mb-2">
                  Email
                </label>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="nama@email.com"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950/70 text-slate-100 px-4 py-3 text-sm placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-200 mb-2">
                  Password
                </label>
                <input
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950/70 text-slate-100 px-4 py-3 text-sm placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
                />
              </div>

              {error && <p className="text-sm text-red-500">{error}</p>}

              <button
                type="submit"
                className="w-full mt-2 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-base font-semibold py-3 transition active:scale-[0.97] shadow-lg shadow-sky-900/40"
              >
                Masuk
              </button>
            </form>

            <div className="mt-5 text-center">
              <span className="text-sm text-slate-400">
                Lupa password?{" "}
                <button
                  type="button"
                  className="text-sm text-slate-200 underline underline-offset-2 hover:text-white"
                >
                  Hubungi admin
                </button>
              </span>
            </div>

            <p className="mt-8 text-[11px] text-slate-500">
              * Halaman login ini hanya contoh UI. Proses autentikasi akan
              dihubungkan ke backend pada tahap pengembangan berikutnya.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
