import { Calendar, Check, Clock, Heart, MenuIcon, Plus, User, XIcon } from "lucide-react";
import { useEffect } from "react";
import { useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { useNavigate } from "react-router-dom";


type Doctor = {
  id: number;
  fullname: string;
  specialty: string;

  rating: number;

};

type Appointment = {
  id: number;
  patient: string;
  doctor: string;
  time : string;
  status: string;

};

export default function Home() {
  const [open, setOpen] = useState(false);
  const [role, setRole] = useState<string>(localStorage.getItem("role") || "guest");
  const navigate=useNavigate()

  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);


  const navLinks = [
    { name: "Асосӣ", href: "#" },
    { name: "Дар бораи мо", href: "#" },
    { name: "Табибон", href: "#" },
    { name: "Ворид шудан", href: "#" },
  ];
  const delToken = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    setRole("guest");
  };
  if (role === "admin") {
    navLinks.push({ name: "Панели идоракунии", href: "#" });
  }

  // Fake data
  useEffect(() => {
    const fakeDoctors: Doctor[] = [
      { id: 1, fullname: "Dr. Rustam Azimov", specialty: "Таби умумӣ", rating: 4.6 },
      { id: 2, fullname: "Dr. Malika Kurbonova", specialty: "Кардиолог", rating: 4.9 },
      { id: 3, fullname: "Dr. Farid Najmiddin", specialty: "Педиатр", rating: 4.7 },
      { id: 4, fullname: "Dr. Nigina Rahmonova", specialty: "Невролог", rating: 4.5 },
    ];
    setDoctors(fakeDoctors);

    const fakeAppointments: Appointment[] = [
      { id: 1, patient: "Ali Safarov", doctor: "Dr. Rustam Azimov", time: "10:00", status: "pending" },
      { id: 2, patient: "Malika Rahmon", doctor: "Dr. Malika Kurbonova", time: "11:30", status: "done" },
      { id: 3, patient: "Farid N.", doctor: "Dr. Farid Najmiddin", time: "12:15", status: "pending" },
    ];
    setAppointments(fakeAppointments);
  }, []);

{role=="fuest"?  navigate("/login"):null}
  // Admin panel
  if (role === "admin") {
    return (
      <div className="min-h-screen bg-indigo-50 p-6">
        <motion.h1
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="text-4xl font-bold text-indigo-600 mb-8"
        >
          Панели идоракунии Admin
        </motion.h1>

        {/* Табибон */}
        <section className="mb-12">
          <div className="flex items-center justify-between mb-4">
            <motion.h2 initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} className="text-2xl font-semibold text-gray-800">
              Ҳамаи табибон
            </motion.h2>
            <motion.button
              whileHover={{ scale: 1.05 }}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-full hover:bg-indigo-500 shadow-lg"
            >
              <Link to="/doctors/create"><Plus className="w-4 h-4" /> Сабти табиб</Link>
            </motion.button>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3">
            {doctors.map((d, idx) => (
              <motion.div
                key={d.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                whileHover={{ scale: 1.03 }}
                className="p-5 bg-white rounded-2xl shadow-lg flex flex-col gap-2 cursor-pointer hover:shadow-xl"
              >
                <span className="font-semibold text-lg">{d.fullname}</span>
                <span className="text-gray-500">{d.specialty}</span>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Муштарӣҳо */}
        <section>
          <motion.h2
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            className="text-2xl font-semibold text-gray-800 mb-4"
          >
            Ҳамаи муштарӣҳо
          </motion.h2>
          <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3">
            {appointments.map((appt, idx) => (
              <motion.div
                key={appt.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                whileHover={{ scale: 1.03 }}
                className={`p-5 rounded-2xl shadow-lg bg-white border-l-4 ${
                  appt.status === "done" ? "border-emerald-500" : "border-indigo-500"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold">{appt.patient}</span>
                  <span className="text-gray-500 text-sm">{appt.time}</span>
                </div>
                <div className="text-gray-700">Табиб: {appt.doctor}</div>
                <div
                  className={`text-xs font-medium mt-1 ${
                    appt.status === "done" ? "text-emerald-600" : "text-indigo-600"
                  }`}
                >
                  {appt.status === "done" ? "Бозрасӣ шудааст" : "Дар навбат"}
                </div>
              </motion.div>
            ))}
          </div>
        </section>
      </div>
    );
  }

  // Doctor panel
  if (role === "doctor") {
    return (
      <div className="min-h-screen bg-indigo-50 p-6">
        <motion.h1
          initial={{ x: -50, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className="text-3xl font-bold text-indigo-600 mb-6"
        >
          Салом, Табиб!
        </motion.h1>

        <motion.p
          initial={{ x: 50, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className="text-gray-700 mb-8"
        >
          Ин ҷо шумо метавонед муштарӣҳо ва вақти қабули худро бинед.
        </motion.p>

        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
          {appointments.map((appt) => (
            <motion.div
              key={appt.id}
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.1 * Number(appt.id) }}
              className={`p-4 rounded-2xl shadow-lg flex flex-col gap-3 border-l-4 ${
                appt.status === "done" ? "border-emerald-400 bg-emerald-50" : "border-indigo-400 bg-indigo-50"
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <User className="w-5 h-5 text-indigo-600" />
                  <span className="font-semibold">{appt.patient}</span>
                </div>
                {appt.status === "done" && <Check className="w-5 h-5 text-emerald-500" />}
              </div>
              <div className="flex items-center gap-2 text-gray-600">
                <Clock className="w-4 h-4" />
                <span>{appt.time}</span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    );
  }

  // Guest or default Home
  return (
     <div className="min-h-screen bg-gradient-to-b from-gray-50 via-white to-gray-100 font-inter">
      {/* Навбар */}
      <header className="bg-white/60 backdrop-blur-sm sticky top-0 z-40 shadow-sm">
        <div className="mx-auto max-w-7xl px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.35 }}
              className="flex items-center gap-2"
            >
              <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-indigo-600 text-white shadow-lg">
                <span className="text-lg">🏥</span>
              </div>
              <h1 className="text-xl font-semibold text-indigo-700">Qabuli Bemoron</h1>
            </motion.div>
          </div>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-6">
            {navLinks.map((l) => (
              <a
                key={l.name}
                href={l.href}
                className="text-gray-700 hover:text-indigo-600 transition-colors"
              >
                {l.name}
              </a>
            ))}
           {localStorage.getItem("token") ?   <Link
              to="/login"
            className="ml-2 inline-flex items-center gap-2 rounded-md bg-indigo-600 px-4 py-2 text-white font-semibold shadow hover:bg-indigo-500"
              >
            Баромад
            </Link> : <Link
              to="/login"
              onClick={delToken}
            className="ml-2 inline-flex items-center gap-2 rounded-md bg-indigo-600 px-4 py-2 text-white font-semibold shadow hover:bg-indigo-500"
              >
            Воридшавӣ
            </Link>
            }
        
            
          </nav>

          {/* Mobile menu button */}
          <button
            className="md:hidden inline-flex items-center justify-center p-2 rounded-md text-gray-700 hover:bg-gray-100"
            onClick={() => setOpen((v) => !v)}
            aria-label="menu"
          >
            {open ? <XIcon className="w-6 h-6" /> : <MenuIcon className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile menu panel */}
        <motion.div
          initial={{ height: 0 }}
          animate={{ height: open ? "auto" : 0 }}
          className={`overflow-hidden md:hidden bg-white/80`}
        >
          <div className="px-6 pb-6 pt-2 flex flex-col gap-3">
            {navLinks.map((l) => (
              <a
                key={l.name}
                href={l.href}
                className="block text-gray-700 py-2 rounded-md hover:bg-gray-50 px-3"
              >
                {l.name}
              </a>
            ))}
             {localStorage.getItem("token") ?   <Link
              to="/login"
            className="ml-2 inline-flex items-center gap-2 rounded-md bg-indigo-600 px-4 py-2 text-white font-semibold shadow hover:bg-indigo-500"
              >
            Баромад
            </Link> : <Link
              to="/login"
            className="ml-2 inline-flex items-center gap-2 rounded-md bg-indigo-600 px-4 py-2 text-white font-semibold shadow hover:bg-indigo-500"
              >
            Воридшавӣ
            </Link>
            }
          </div>
        </motion.div>
      </header>

      {/* Hero */}
      <main className="pt-12 pb-20">
        <div className="max-w-7xl mx-auto px-6 flex flex-col lg:flex-row items-center gap-12">
          <motion.section
            initial={{ x: -30, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.6 }}
            className="flex-1"
          >
            <h2 className="text-4xl sm:text-5xl font-extrabold text-gray-900 leading-tight">
              Хуш омадед ба <span className="text-indigo-600">Qabuli Bemoron</span>
            </h2>
            <p className="mt-4 text-lg text-gray-600 max-w-xl">
              Сабти қариб бо як клик — бинависед, табиб интихоб кунед ва вақти мувофиқро пайдо
              кунед. Система барои беморон ва табибон тарҳрезӣ шудааст.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/booking"
                className="inline-flex items-center gap-3 rounded-full bg-indigo-600 px-6 py-3 text-white font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition"
              >
                Сабти қабул
                <Calendar className="w-5 h-5" />
              </Link>

              <Link
                to="/doctors"
                className="inline-flex items-center gap-3 rounded-full border border-indigo-600 px-5 py-3 text-indigo-600 font-semibold hover:bg-indigo-50 transition"
              >
                Дидани табибон
                <User className="w-5 h-5" />
              </Link>
            </div>

            {/* Quick features */}
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-md">
              <motion.div
                whileHover={{ scale: 1.02 }}
                className="flex items-start gap-3 bg-white rounded-2xl p-4 shadow"
              >
                <div className="w-11 h-11 rounded-lg bg-indigo-50 flex items-center justify-center">
                </div>
                <div>
                  <div className="font-semibold text-gray-900">Натиҷаҳои онлайн</div>
                  <div className="text-sm text-gray-500">Дастрасӣ ба натиҷаҳо ва таҳлилиҳо.</div>
                </div>
              </motion.div>

              <motion.div
                whileHover={{ scale: 1.02 }}
                className="flex items-start gap-3 bg-white rounded-2xl p-4 shadow"
              >
                <div className="w-11 h-11 rounded-lg bg-indigo-50 flex items-center justify-center">
                  <Heart className="w-5 h-5 text-indigo-600" />
                </div>
                <div>
                  <div className="font-semibold text-gray-900">Пешниҳодҳои беҳтарин</div>
                  <div className="text-sm text-gray-500">Тавсияҳои мувофиқ ва ёдраскуниҳо.</div>
                </div>
              </motion.div>
            </div>
          </motion.section>

          {/* Hero illustration / card */}
          <motion.aside
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.6 }}
            className="flex-1 max-w-md w-full"
          >
            <div className="bg-gradient-to-br from-white to-indigo-50 rounded-3xl p-6 shadow-xl">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-gray-500">Настройка вақти шумо</div>
                  <div className="font-semibold text-gray-900 text-lg">Дуруст пас аз 10 дақ</div>
                </div>
                <div className="text-xs text-indigo-600 font-semibold">Онлайн</div>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-4">
                <div className="bg-white rounded-xl p-3 shadow-inner">
                  <div className="text-xs text-gray-500">Давра</div>
                  <div className="font-semibold">Табиби умумӣ</div>
                </div>
                <div className="bg-white rounded-xl p-3 shadow-inner">
                  <div className="text-xs text-gray-500">Муҳлати</div>
                  <div className="font-semibold">20 дақ</div>
                </div>
                <div className="col-span-2 mt-2">
                  <button className="w-full rounded-lg bg-indigo-600 px-4 py-2 text-white font-semibold">Брони вақт</button>
                </div>
              </div>
            </div>
          </motion.aside>
        </div>
      </main>

      {/* Секцияи хидматҳо */}
      <section className="bg-transparent py-16">
        <div className="max-w-7xl mx-auto px-6">
          <h3 className="text-2xl font-bold text-center text-gray-900 mb-10">Хидматҳои мо</h3>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                title: "Қабули умумӣ",
                desc: "Барои мушоҳида ва ташхиси аввал, қабули умумӣ дастрас аст.",
                icon: <User className="w-6 h-6 text-indigo-600" />,
              },
              {
                title: "Ташхисҳои лабораторӣ",
                desc: "Шумо метавонед таҳлилҳо ва натиҷаҳои худро онлайн бинед."
              },
              {
                title: "Сабти қабул ба табиб",
                desc: "Бо чанд клик табиб ва вақти мувофиқро интихоб кунед.",
                icon: <Calendar className="w-6 h-6 text-indigo-600" />,
              },
            ].map((s) => (
              <motion.div
                key={s.title}
                whileHover={{ y: -6 }}
                className="p-6 bg-white rounded-2xl shadow hover:shadow-lg transition"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-lg bg-indigo-50 flex items-center justify-center">{s.icon}</div>
                  <div>
                    <h4 className="text-lg font-semibold text-gray-900">{s.title}</h4>
                    <p className="text-sm text-gray-500">{s.desc}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-indigo-700 text-white py-8 mt-12">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <div className="font-semibold">Qabuli Bemoron</div>
            <div className="text-sm text-indigo-100/80">© 2025. Ҳамаи ҳуқуқҳо ҳифз шудаанд.</div>
          </div>

          <div className="flex items-center gap-4">
            <a href="#" className="text-indigo-100/90 hover:text-white">Тамос</a>
            <a href="#" className="text-indigo-100/90 hover:text-white">Кӯмак</a>
          </div>
        </div>
      </footer>
    </div>




    
  );
}

