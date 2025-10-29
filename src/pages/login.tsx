import React, { useState } from "react";
import { motion } from "framer-motion";
import { Lock, Mail, LogIn, User } from "lucide-react";
import { Link } from "react-router-dom";
import { useNavigate } from "react-router-dom";
interface User{
  email: string;
  password:string;
}
export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
   const navigate = useNavigate();

const fetchLogin = async () => {
  try {
    const res = await fetch("http://127.0.0.1:8000/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",  // ❗ ин ҳатмӣ аст
      },
      body: JSON.stringify({
        email: email,
        password: password,
      }),
    });

    const data = await res.json();
    console.log("Response:", data);

    if (res.ok) {
      console.log("✅ Login success!");
      localStorage.setItem("token", data.acsess_token);
      localStorage.setItem("role", data.role);
       navigate("/");
    } else {
      console.error("❌ Backend error:", data);
      alert(data.detail?.[0]?.msg || "Login failed!");
    }
  } catch (error) {
    console.error("🚨 Network error:", error);
    
  }
 
};



  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!email || !password) {
      setError("Лутфан ҳамаи майдонҳоро пур кунед!");
      return;
    }

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      if (email === "admin@gmail.com" && password === "123456") {
        setSuccess(true);
      } else {
        setError("Почта ё парол нодуруст аст!");
      }
    }, 1200);
  };
  console.log(email);
  console.log(password);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 to-white px-4">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md bg-white shadow-lg rounded-2xl p-8"
      >
        <div className="text-center mb-6">
          <div className="mx-auto w-14 h-14 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center">
            <Lock className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-semibold text-gray-800 mt-3">Вуруд ба система</h1>
          <p className="text-gray-500 text-sm mt-1">Лутфан маълумоти худро ворид намоед.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Email */}
          <div>
            <label className="text-sm font-medium text-gray-700">Почтаи электронӣ</label>
            <div className="relative mt-1">
              <Mail className="absolute left-3 top-3.5 w-5 h-5 text-gray-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="example@gmail.com"
                className="w-full rounded-lg border border-gray-200 pl-10 pr-4 py-3 focus:ring-2 focus:ring-indigo-200 focus:outline-none transition"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="text-sm font-medium text-gray-700">Парол</label>
            <div className="relative mt-1">
              <Lock className="absolute left-3 top-3.5 w-5 h-5 text-gray-400" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••"
                className="w-full rounded-lg border border-gray-200 pl-10 pr-4 py-3 focus:ring-2 focus:ring-indigo-200 focus:outline-none transition"
              />
            </div>
          </div>

          {error && <div className="text-red-500 text-sm">{error}</div>}

          <button
            type="submit"
            onClick={fetchLogin }
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 bg-indigo-600 text-white font-semibold py-3 rounded-full hover:bg-indigo-700 transition transform hover:-translate-y-0.5 shadow"
          >
            {loading ? "Боқӣ монед..." : "Вуруд кардан"}
            <LogIn className="w-4 h-4" />
          </button>
        </form>

        {success && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 text-center text-emerald-600 font-medium"
          >
            ✅ Вуруд муваффақона анҷом ёфт!
          </motion.div>
        )}

        <div className="text-center mt-5 text-sm text-gray-500">
          Ҳоло ҳисоб надорӣ?{" "}
          <Link to={'/register'} className="text-indigo-600 hover:underline">
            Сабти ном
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
