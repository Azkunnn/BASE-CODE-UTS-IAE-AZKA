"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { authApi } from "../../lib/api";



const API_GATEWAY = process.env.NEXT_PUBLIC_API_GATEWAY_URL || "http://localhost:3000"; 

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const router = useRouter();

async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    try {
      const res = await authApi.login({ email: username, password });
      const token = res?.data?.token;
      if (!token) throw new Error("No token received");
      localStorage.setItem("token", token);
      router.push("/task");
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || err.message || "Login failed");
    }
  }

  return (
    <div 
      className="flex min-h-screen items-center justify-center bg-cover bg-center" 
      style={{ backgroundImage: "url('/Aliran Biru Bermandikan Cahaya.png')" }}
    >
        {/* Latar belakang abstrak untuk efek glassmorphism */}
        <div className="absolute inset-0 bg-black bg-opacity-30 backdrop-filter backdrop-blur-lg"></div>

        <div className="relative w-full max-w-md rounded-2xl bg-white bg-opacity-10 p-8 shadow-xl border border-white border-opacity-20 text-white transform transition-all duration-300 hover:scale-105">
            <h1 className="text-4xl font-extrabold text-center text-white mb-8 drop-shadow-lg">
                Task Manager Login
            </h1>

            <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                    <label className="block text-sm font-semibold text-white mb-2">
                        Email
                    </label>
                    <input
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="Masukkan email Anda"
                        className="w-full rounded-lg border border-white border-opacity-30 bg-white bg-opacity-15 px-4 py-3 text-white placeholder-gray-200 focus:outline-none focus:ring-2 focus:ring-white focus:border-transparent transition-colors duration-200"
                    />
                </div>

                <div>
                    <label className="block text-sm font-semibold text-white mb-2">
                        Password
                    </label>
                    <input
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Masukkan password Anda"
                        type="password"
                        className="w-full rounded-lg border border-white border-opacity-30 bg-white bg-opacity-15 px-4 py-3 text-white placeholder-gray-200 focus:outline-none focus:ring-2 focus:ring-white focus:border-transparent transition-colors duration-200"
                    />
                </div>

                {error && (
                    <div className="rounded-lg bg-red-600 bg-opacity-30 p-3 text-sm text-white border border-red-400 border-opacity-50 shadow-md">
                        {error}
                    </div>
                )}

                <button
                    type="submit"
                    className="w-full rounded-lg bg-white bg-opacity-30 py-3 text-white font-bold text-lg hover:bg-opacity-40 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-white focus:border-transparent transform hover:scale-105"
                >
                    Login
                </button>
            </form>
        </div>
    </div>
  );
}