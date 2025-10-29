import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Plus, Menu, X, LogOut, User, Settings, Search, Calendar, Phone, Mail, Book, Clock } from "lucide-react";
import { useNavigate, Link } from "react-router-dom";

type Doctor = {
  id: number;
  fullname: string;
  speciality: string;
  experience: number;
  start_time: string;
  end_time: string;
  description?: string;
};

type Appointment = {
  id: number;
  doctor_id: number;
  patient_id: number;
  date: string;
  start_time: string;
  end_time: string;
  status: string;
  queue_number: number;
  doctor_name: string;
  patient_name: string;
  patient_phone?: string;
  specialty: string;
};

export default function Doctors() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchDoctors();
    fetchAppointments();
  }, []);

  // Гирифтани рӯйхати духтурон
  const fetchDoctors = async () => {
    try {
      const response = await fetch("http://127.0.0.1:8000/api/base/doctors");
      if (response.ok) {
        const data = await response.json();
        setDoctors(data);
      }
    } catch (err) {
      console.error("Хатоги дар гирифтани духтурон:", err);
    }
  };

  // Гирифтани рӯйхати навбатҳо
  const fetchAppointments = async () => {
    try {
      const response = await fetch("http://127.0.0.1:8000/api/base/appointments");
      if (response.ok) {
        const data = await response.json();
        setAppointments(data);
      }
    } catch (err) {
      console.error("Хатоги дар гирифтани навбатҳо:", err);
    }
  };

  // Ҷустуҷӯи духтурон
  const searchDoctors = async (term: string) => {
    if (!term.trim()) {
      fetchDoctors(); // Бозгашт ба рӯйхати пурра
      return;
    }

    // Филтр кардани маҳаллӣ
    const filtered = doctors.filter(doctor =>
      doctor.fullname.toLowerCase().includes(term.toLowerCase()) ||
      doctor.speciality.toLowerCase().includes(term.toLowerCase())
    );
    setDoctors(filtered);
  };

  // Ҳазфи духтур
  const deleteDoctor = async (doctorId: number) => {
    if (!window.confirm("Оё шумо мутмаин ҳастед, ки мехоҳед ин духтурро ҳазф кунед?")) {
      return;
    }

    try {
      const response = await fetch(`http://127.0.0.1:8000/api/base/doctors/${doctorId}`, {
        method: "DELETE",
      });

      if (response.ok) {
        alert("Духтур бомуваффақият ҳазф шуд!");
        fetchDoctors(); // Навсозии рӯйхат
      } else {
        throw new Error("Хатоги дар ҳазфи духтур");
      }
    } catch (err) {
      console.error("Хатоги дар ҳазфи духтур:", err);
      alert("Хатоги дар ҳазфи духтур. Лутфан аз нав кӯшиш кунед.");
    }
  };

  // Филтр кардани духтурон барои ҷустуҷӯи маҳаллӣ
  const filteredDoctors = doctors.filter(doctor =>
    doctor.fullname.toLowerCase().includes(searchTerm.toLowerCase()) ||
    doctor.speciality.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Навбатҳои имрӯз
  const todayAppointments = appointments.filter(apt => 
    apt.date === new Date().toISOString().split('T')[0]
  );

  // Ҳисоб кардани навбатҳо барои ҳар як духтур
  const getAppointmentCount = (doctorId: number) => {
    return appointments.filter(apt => apt.doctor_id === doctorId).length;
  };

  // Ҳисоб кардани навбатҳои имрӯз барои ҳар як духтур
  const getTodayAppointmentCount = (doctorId: number) => {
    return todayAppointments.filter(apt => apt.doctor_id === doctorId).length;
  };

  return (
    <div className="min-h-screen bg-indigo-50">
      {/* Header */}
      <motion.header
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-lg border-b border-gray-200/50"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="flex items-center space-x-3 cursor-pointer"
              onClick={() => navigate("/admin")}
            >
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">A</span>
              </div>
              <span className="text-xl font-bold text-indigo-600">AdminPanel</span>
            </motion.div>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center space-x-8">
              <Link
                to="/admin"
                className="text-gray-700 hover:text-indigo-600 font-medium transition-colors"
              >
                Dashboard
              </Link>
              <Link
                to="/doctors"
                className="text-indigo-600 font-medium transition-colors border-b-2 border-indigo-600"
              >
                Табибон
              </Link>
              <Link
                to="/admin"
                className="text-gray-700 hover:text-indigo-600 font-medium transition-colors"
              >
                Беморон
              </Link>
              <Link
                to="/waiting"
                className="text-gray-700 hover:text-indigo-600 font-medium transition-colors"
              >
                Навбатҳо
              </Link>
            </nav>

            {/* User Menu */}
            <div className="hidden md:flex items-center space-x-4">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="p-2 text-gray-500 hover:text-indigo-600 transition-colors"
              >
                <Settings className="w-5 h-5" />
              </motion.button>
              
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="flex items-center space-x-3 bg-white/50 rounded-full px-4 py-2 border border-gray-200/50 cursor-pointer"
              >
                <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center">
                  <User className="w-4 h-4 text-indigo-600" />
                </div>
                <span className="text-sm font-medium text-gray-700">Admin</span>
              </motion.div>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="p-2 text-gray-500 hover:text-red-600 transition-colors"
              >
                <LogOut className="w-5 h-5" />
              </motion.button>
            </div>

            {/* Mobile menu button */}
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden p-2 rounded-lg bg-white/50 border border-gray-200/50"
            >
              {isMenuOpen ? (
                <X className="w-5 h-5 text-gray-700" />
              ) : (
                <Menu className="w-5 h-5 text-gray-700" />
              )}
            </motion.button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white/95 backdrop-blur-lg border-t border-gray-200/50"
          >
            <div className="px-4 py-4 space-y-4">
              <Link
                to="/admin"
                className="block py-2 text-gray-700 hover:text-indigo-600 font-medium"
                onClick={() => setIsMenuOpen(false)}
              >
                Dashboard
              </Link>
              <Link
                to="/doctors"
                className="block py-2 text-indigo-600 font-medium border-r-2 border-indigo-600"
                onClick={() => setIsMenuOpen(false)}
              >
                Табибон
              </Link>
              <Link
                to="/admin"
                className="block py-2 text-gray-700 hover:text-indigo-600 font-medium"
                onClick={() => setIsMenuOpen(false)}
              >
                Беморон
              </Link>
              <Link
                to="/waiting"
                className="block py-2 text-gray-700 hover:text-indigo-600 font-medium"
                onClick={() => setIsMenuOpen(false)}
              >
                Навбатҳо
              </Link>
              
              <div className="pt-4 border-t border-gray-200/50 space-y-3">
                <button className="flex items-center space-x-3 w-full py-2 text-gray-700 hover:text-indigo-600">
                  <Settings className="w-5 h-5" />
                  <span>Танзимот</span>
                </button>
                <button className="flex items-center space-x-3 w-full py-2 text-gray-700 hover:text-red-600">
                  <LogOut className="w-5 h-5" />
                  <span>Баромад</span>
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </motion.header>

      {/* Main Content */}
      <div className="pt-20 p-6">
        <motion.h1
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="text-4xl font-bold text-indigo-600 mb-8"
        >
          Панели идоракунии духтурон
        </motion.h1>

        {/* Search and Actions Section */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            {/* Search Box */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  searchDoctors(e.target.value);
                }}
                placeholder="Ҷустуҷӯи духтур бо ном ё ихтисос..."
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3">
              <motion.button
                whileHover={{ scale: 1.05 }}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-500 shadow-lg"
              >
                <Plus className="w-4 h-4" />
                <Link to="/doctor/create" className="text-white">Сабти духтур</Link>
              </motion.button>
              
              <motion.button
                whileHover={{ scale: 1.05 }}
                onClick={fetchDoctors}
                className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-500 shadow-lg"
              >
                <Calendar className="w-4 h-4" />
                Навсозӣ
              </motion.button>
            </div>
          </div>
        </motion.section>

        {/* Doctors Statistics */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8"
        >
          <div className="bg-white rounded-2xl shadow-lg p-6 text-center">
            <div className="text-3xl font-bold text-indigo-600">{doctors.length}</div>
            <div className="text-gray-600">Ҳамаи духтурон</div>
          </div>
          <div className="bg-white rounded-2xl shadow-lg p-6 text-center">
            <div className="text-3xl font-bold text-green-600">
              {todayAppointments.length}
            </div>
            <div className="text-gray-600">Навбатҳои имрӯз</div>
          </div>
          <div className="bg-white rounded-2xl shadow-lg p-6 text-center">
            <div className="text-3xl font-bold text-blue-600">{appointments.length}</div>
            <div className="text-gray-600">Ҳамаи навбатҳо</div>
          </div>
          <div className="bg-white rounded-2xl shadow-lg p-6 text-center">
            <div className="text-3xl font-bold text-purple-600">
              {doctors.filter(d => getTodayAppointmentCount(d.id) > 0).length}
            </div>
            <div className="text-gray-600">Духтурони фаъол</div>
          </div>
        </motion.div>

        {/* Doctors List */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl shadow-lg overflow-hidden"
        >
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-800">
              Рӯйхати духтурон ({filteredDoctors.length})
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Духтур
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Ихтисос
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Тажриба
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Навбатҳо
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Соати корӣ
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Амалҳо
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredDoctors.map((doctor, idx) => (
                  <motion.tr
                    key={doctor.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: idx * 0.1 }}
                    className="hover:bg-gray-50"
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center">
                          <User className="w-5 h-5 text-indigo-600" />
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {doctor.fullname}
                          </div>
                          <div className="text-sm text-gray-500">
                            ID: {doctor.id}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center text-sm text-gray-900">
                        <Book className="w-4 h-4 mr-2 text-gray-400" />
                        {doctor.speciality}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {doctor.experience} сол
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm">
                        <div className="text-gray-900 font-medium">
                          {getAppointmentCount(doctor.id)} ҳамагӣ
                        </div>
                        <div className="text-green-600 text-xs">
                          {getTodayAppointmentCount(doctor.id)} имрӯз
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center text-sm text-gray-900">
                        <Clock className="w-4 h-4 mr-2 text-gray-400" />
                        {doctor.start_time} - {doctor.end_time}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => navigate(`/admin/doctors/${doctor.id}`)}
                          className="text-indigo-600 hover:text-indigo-900 px-3 py-1 border border-indigo-600 rounded hover:bg-indigo-50"
                        >
                          Дидан
                        </button>
                        <button
                          onClick={() => navigate(`/admin/doctors/edit/${doctor.id}`)}
                          className="text-green-600 hover:text-green-900 px-3 py-1 border border-green-600 rounded hover:bg-green-50"
                        >
                          Таҳрир
                        </button>
                        <button
                          onClick={() => deleteDoctor(doctor.id)}
                          className="text-red-600 hover:text-red-900 px-3 py-1 border border-red-600 rounded hover:bg-red-50"
                        >
                          Ҳазф
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>

            {filteredDoctors.length === 0 && (
              <div className="text-center py-12">
                <User className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <div className="text-gray-500 text-lg">Ягон духтур ёфт нашуд</div>
                <div className="text-gray-400 mt-2">
                  {searchTerm ? "Барои ҷустуҷӯи дигар кӯшиш кунед" : "Духтури нав сабт кунед"}
                </div>
              </div>
            )}
          </div>
        </motion.section>

        {/* Recent Appointments */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-8 bg-white rounded-2xl shadow-lg overflow-hidden"
        >
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-800">
              Охирин навбатҳо
            </h2>
          </div>
          <div className="p-6">
            <div className="grid gap-4">
              {appointments.slice(0, 5).map((appointment, idx) => (
                <motion.div
                  key={appointment.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50"
                >
                  <div>
                    <div className="font-medium text-gray-900">
                      {appointment.patient_name}
                    </div>
                    <div className="text-sm text-gray-500">
                      {appointment.doctor_name} • {appointment.date} • {appointment.start_time} - {appointment.end_time}
                    </div>
                  </div>
                  <div className="text-sm text-gray-500">
                    Рақами навбат: {appointment.queue_number}
                  </div>
                </motion.div>
              ))}
              
              {appointments.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  Ягон навбат нест
                </div>
              )}
            </div>
          </div>
        </motion.section>
      </div>
    </div>
  );
}