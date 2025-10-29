import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Plus, Menu, X, LogOut, User, Settings, Search, Calendar, Phone, Mail, Edit, Trash2, Eye } from "lucide-react";
import { useNavigate, Link } from "react-router-dom";

type Doctor = {
  id: number;
  fullname: string;
  speciality: string;
  experience: number;
  start_time: string;
  end_time: string;
};

type Patient = {
  id: number;
  fullname: string;
  phone?: string;
  email?: string;
  role?: string;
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

export default function AdminDashboard() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("patients");
  const navigate = useNavigate();

  useEffect(() => {
    fetchDoctors();
    fetchPatients();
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

  // Гирифтани рӯйхати беморон
  const fetchPatients = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("http://127.0.0.1:8000/api/auth/patients");
      if (response.ok) {
        const allUsers = await response.json();
        // Филтр кардани танҳо беморон (рол = patient)
        const patientsData = allUsers.filter((user: any) => 
          user.role === 'patient' || !user.role // Агар рол муайян нашуда бошад, ҳамаро гирем
        );
        setPatients(patientsData);
      }
    } catch (err) {
      console.error("Хатоги дар гирифтани беморон:", err);
    } finally {
      setIsLoading(false);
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

  // Ҷустуҷӯи беморон
  const searchPatients = async (term: string) => {
    if (!term.trim()) {
      fetchPatients();
      return;
    }

    try {
      const response = await fetch(`http://127.0.0.1:8000/api/base/patients/search?name=${encodeURIComponent(term)}`);
      if (response.ok) {
        const data = await response.json();
        setPatients(data);
      }
    } catch (err) {
      console.error("Хатоги дар ҷустуҷӯи беморон:", err);
      // Филтр кардани маҳаллӣ
      const filtered = patients.filter(patient =>
        patient.fullname.toLowerCase().includes(term.toLowerCase()) ||
        (patient.phone && patient.phone.includes(term)) ||
        (patient.email && patient.email.toLowerCase().includes(term.toLowerCase()))
      );
      setPatients(filtered);
    }
  };

  // Гирифтани бемор бо ID
  const getPatientById = async (patientId: number) => {
    try {
      const response = await fetch(`http://127.0.0.1:8000/api/base/patients/${patientId}`);
      if (response.ok) {
        return await response.json();
      }
      return null;
    } catch (err) {
      console.error("Хатоги дар гирифтани бемор:", err);
      return null;
    }
  };

  // Ҳазфи бемор
  const deletePatient = async (patientId: number) => {
    if (!window.confirm("Оё шумо мутмаин ҳастед, ки мехоҳед ин беморро ҳазф кунед?")) {
      return;
    }

    try {
      // Дар API-и шумо endpoint барои ҳазфи бемор нест, пас маҳаллӣ ҳазф мекунем
      // Агар ба сервер фиристодан лозим бошад, ин кодро иваз кунед:
      /*
      const response = await fetch(`http://127.0.0.1:8000/api/base/patients/${patientId}`, {
        method: "DELETE",
      });

      if (response.ok) {
        alert("Бемор бомуваффақият ҳазф шуд!");
        fetchPatients();
      } else {
        throw new Error("Хатоги дар ҳазфи бемор");
      }
      */
      
      // Ҳазфи маҳаллӣ
      setPatients(prev => prev.filter(p => p.id !== patientId));
      alert("Бемор бомуваффақият ҳазф шуд!");
      
    } catch (err) {
      console.error("Хатоги дар ҳазфи бемор:", err);
      alert("Хатоги дар ҳазфи бемор. Лутфан аз нав кӯшиш кунед.");
    }
  };

  // Навбатҳои имрӯз
  const todayAppointments = appointments.filter(apt => 
    apt.date === new Date().toISOString().split('T')[0]
  );

  // Навбатҳои фаъол
  const activeAppointments = appointments.filter(apt => 
    apt.status === 'waiting' || apt.status === 'in_progress'
  );

  // Ҳисоб кардани навбатҳо барои ҳар як бемор
  const getAppointmentCount = (patientId: number) => {
    return appointments.filter(apt => apt.patient_id === patientId).length;
  };

  // Филтр кардани беморон барои ҷустуҷӯи маҳаллӣ
  const filteredPatients = patients.filter(patient =>
    patient.fullname.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (patient.phone && patient.phone.includes(searchTerm)) ||
    (patient.email && patient.email.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50">
      {/* Header */}
      <motion.header
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="fixed top-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-lg border-b border-gray-200/50 shadow-sm"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="flex items-center space-x-3 cursor-pointer"
              onClick={() => navigate("/admin")}
            >
              <div className="w-8 h-8 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-lg flex items-center justify-center shadow-lg">
                <span className="text-white font-bold text-sm">A</span>
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                AdminPanel
              </span>
            </motion.div>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center space-x-8">
              <Link
                to="/admin"
                className={`font-medium transition-all duration-200 ${
                  activeTab === "dashboard" 
                    ? "text-indigo-600 border-b-2 border-indigo-600" 
                    : "text-gray-600 hover:text-indigo-600"
                }`}
                onClick={() => setActiveTab("dashboard")}
              >
                Dashboard
              </Link>
              <Link
                to="/doctors"
                className={`font-medium transition-all duration-200 ${
                  activeTab === "doctors" 
                    ? "text-indigo-600 border-b-2 border-indigo-600" 
                    : "text-gray-600 hover:text-indigo-600"
                }`}
                onClick={() => setActiveTab("doctors")}
              >
                Табибон
              </Link>
              <Link
                to="/admin"
                className={`font-medium transition-all duration-200 ${
                  activeTab === "patients" 
                    ? "text-indigo-600 border-b-2 border-indigo-600" 
                    : "text-gray-600 hover:text-indigo-600"
                }`}
                onClick={() => setActiveTab("patients")}
              >
                Беморон
              </Link>
              <Link
                to="/waiting"
                className={`font-medium transition-all duration-200 ${
                  activeTab === "appointments" 
                    ? "text-indigo-600 border-b-2 border-indigo-600" 
                    : "text-gray-600 hover:text-indigo-600"
                }`}
                onClick={() => setActiveTab("appointments")}
              >
                Навбатҳо
              </Link>
            </nav>

            {/* User Menu */}
            <div className="hidden md:flex items-center space-x-4">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="p-2 text-gray-500 hover:text-indigo-600 transition-colors rounded-lg hover:bg-indigo-50"
              >
                <Settings className="w-5 h-5" />
              </motion.button>
              
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="flex items-center space-x-3 bg-white/80 rounded-full px-4 py-2 border border-gray-200/50 cursor-pointer shadow-sm"
              >
                <div className="w-8 h-8 bg-gradient-to-r from-indigo-100 to-purple-100 rounded-full flex items-center justify-center">
                  <User className="w-4 h-4 text-indigo-600" />
                </div>
                <span className="text-sm font-medium text-gray-700">Admin</span>
              </motion.div>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="p-2 text-gray-500 hover:text-red-600 transition-colors rounded-lg hover:bg-red-50"
              >
                <LogOut className="w-5 h-5" />
              </motion.button>
            </div>

            {/* Mobile menu button */}
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden p-2 rounded-lg bg-white/80 border border-gray-200/50 shadow-sm"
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
            className="md:hidden bg-white/95 backdrop-blur-lg border-t border-gray-200/50 shadow-lg"
          >
            <div className="px-4 py-4 space-y-4">
              <Link
                to="/admin"
                className="block py-2 text-gray-700 hover:text-indigo-600 font-medium transition-colors"
                onClick={() => setIsMenuOpen(false)}
              >
                Dashboard
              </Link>
              <Link
                to="/admin/doctors"
                className="block py-2 text-gray-700 hover:text-indigo-600 font-medium transition-colors"
                onClick={() => setIsMenuOpen(false)}
              >
                Табибон
              </Link>
              <Link
                to="/admin/patients"
                className="block py-2 text-indigo-600 font-medium border-r-2 border-indigo-600"
                onClick={() => setIsMenuOpen(false)}
              >
                Беморон
              </Link>
              <Link
                to="/admin/appointments"
                className="block py-2 text-gray-700 hover:text-indigo-600 font-medium transition-colors"
                onClick={() => setIsMenuOpen(false)}
              >
                Навбатҳо
              </Link>
              
              <div className="pt-4 border-t border-gray-200/50 space-y-3">
                <button className="flex items-center space-x-3 w-full py-2 text-gray-700 hover:text-indigo-600 transition-colors">
                  <Settings className="w-5 h-5" />
                  <span>Танзимот</span>
                </button>
                <button className="flex items-center space-x-3 w-full py-2 text-gray-700 hover:text-red-600 transition-colors">
                  <LogOut className="w-5 h-5" />
                  <span>Баромад</span>
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </motion.header>

      {/* Main Content */}
      <div className="pt-20 p-6 max-w-7xl mx-auto">
        {/* Header Section */}
        <motion.div
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent mb-2">
            Панели идоракунии беморон
          </h1>
          <p className="text-gray-600 text-lg">
            Идоракуни ва назорати рӯйхати беморон ва навбатҳо
          </p>
        </motion.div>

        {/* Statistics Cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8"
        >
          <div className="bg-white rounded-2xl shadow-lg p-6 border-l-4 border-indigo-500">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-gray-900">{patients.length}</div>
                <div className="text-gray-600 text-sm">Ҳамаи беморон</div>
              </div>
              <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center">
                <User className="w-6 h-6 text-indigo-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6 border-l-4 border-green-500">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-gray-900">{todayAppointments.length}</div>
                <div className="text-gray-600 text-sm">Навбатҳои имрӯз</div>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <Calendar className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6 border-l-4 border-blue-500">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-gray-900">{activeAppointments.length}</div>
                <div className="text-gray-600 text-sm">Навбатҳои фаъол</div>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <Calendar className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6 border-l-4 border-purple-500">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-gray-900">{doctors.length}</div>
                <div className="text-gray-600 text-sm">Духтурони фаъол</div>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                <User className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </div>
        </motion.div>

        {/* Search and Actions Section */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            {/* Search Box */}
            <div className="relative flex-1 max-w-lg">
              <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  searchPatients(e.target.value);
                }}
                placeholder="Ҷустуҷӯи бемор бо ном, телефон ё email..."
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 shadow-sm transition-all duration-200"
              />
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl hover:shadow-lg transition-all duration-200 shadow-md"
              >
                <Plus className="w-5 h-5" />
                <Link to="/register" className="font-medium">Сабти бемор</Link>
              </motion.button>
              
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={fetchPatients}
                disabled={isLoading}
                className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl hover:shadow-lg transition-all duration-200 shadow-md disabled:opacity-50"
              >
                <Calendar className="w-5 h-5" />
                {isLoading ? "Навсозӣ..." : "Навсозӣ"}
              </motion.button>
            </div>
          </div>
        </motion.section>

        {/* Patients List */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-200/50"
        >
          <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-800">
                Рӯйхати беморон 
                <span className="text-indigo-600 ml-2">({filteredPatients.length})</span>
              </h2>
              <div className="text-sm text-gray-500">
                {isLoading ? "Дар ҳоли боргирӣ..." : "Охирин навсозӣ: ҳозир"}
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gradient-to-r from-indigo-50 to-purple-50">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-indigo-900 uppercase tracking-wider">
                    Бемор
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-indigo-900 uppercase tracking-wider">
                    Телефон
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-indigo-900 uppercase tracking-wider">
                    Email
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-indigo-900 uppercase tracking-wider">
                    Навбатҳо
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-indigo-900 uppercase tracking-wider">
                    Амалҳо
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredPatients.map((patient, idx) => (
                  <motion.tr
                    key={patient.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className="hover:bg-gradient-to-r hover:from-indigo-50/50 hover:to-purple-50/50 transition-all duration-200"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <div className="w-12 h-12 bg-gradient-to-r from-indigo-100 to-purple-100 rounded-full flex items-center justify-center shadow-sm">
                          <User className="w-6 h-6 text-indigo-600" />
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-semibold text-gray-900">
                            {patient.fullname}
                          </div>
                          <div className="text-sm text-gray-500">
                            ID: {patient.id}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center text-sm text-gray-900">
                        <Phone className="w-4 h-4 mr-2 text-gray-400" />
                        {patient.phone || "Нест"}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center text-sm text-gray-900">
                        <Mail className="w-4 h-4 mr-2 text-gray-400" />
                        {patient.email || "Нест"}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                          getAppointmentCount(patient.id) > 0 
                            ? "bg-green-100 text-green-800" 
                            : "bg-gray-100 text-gray-800"
                        }`}>
                          {getAppointmentCount(patient.id)} навбат
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => navigate(`/admin/patients/${patient.id}`)}
                          className="flex items-center gap-1 px-3 py-2 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-lg transition-colors duration-200"
                        >
                          <Eye className="w-4 h-4" />
                          Дидан
                        </motion.button>
                        
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => navigate(`/admin/patients/edit/${patient.id}`)}
                          className="flex items-center gap-1 px-3 py-2 text-green-600 hover:text-green-800 hover:bg-green-50 rounded-lg transition-colors duration-200"
                        >
                          <Edit className="w-4 h-4" />
                          Таҳрир
                        </motion.button>
                        
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => deletePatient(patient.id)}
                          className="flex items-center gap-1 px-3 py-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-lg transition-colors duration-200"
                        >
                          <Trash2 className="w-4 h-4" />
                          Ҳазф
                        </motion.button>
                        
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          className="flex items-center gap-1 px-3 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:shadow-lg transition-all duration-200 shadow-md"
                        >
                          <Plus className="w-4 h-4" />
                          <Link to={`/booking/${patient.id}`} className="text-white">
                            Навбат
                          </Link>
                        </motion.button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>

            {filteredPatients.length === 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-16"
              >
                <div className="w-24 h-24 bg-gradient-to-r from-gray-100 to-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
                  <User className="w-12 h-12 text-gray-400" />
                </div>
                <div className="text-gray-500 text-lg font-medium mb-2">
                  {searchTerm ? "Ягон бемор ёфт нашуд" : "Ягон бемор сабт нашудааст"}
                </div>
                <div className="text-gray-400 mb-6">
                  {searchTerm ? "Барои ҷустуҷӯи дигар кӯшиш кунед" : "Бемори нав сабт кунед"}
                </div>
                {!searchTerm && (
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl shadow-md hover:shadow-lg transition-all duration-200"
                  >
                    <Link to="/register" className="flex items-center gap-2">
                      <Plus className="w-5 h-5" />
                      Сабти бемори нав
                    </Link>
                  </motion.button>
                )}
              </motion.div>
            )}
          </div>
        </motion.section>

        {/* Recent Appointments */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-8 bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-200/50"
        >
          <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white">
            <h2 className="text-xl font-semibold text-gray-800">
              Охирин навбатҳо
              <span className="text-indigo-600 ml-2">({appointments.slice(0, 5).length})</span>
            </h2>
          </div>
          
          <div className="p-6">
            <div className="space-y-4">
              {appointments.slice(0, 5).map((appointment, idx) => (
                <motion.div
                  key={appointment.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 + 0.4 }}
                  className="flex items-center justify-between p-4 bg-gradient-to-r from-gray-50 to-white border border-gray-200 rounded-xl hover:shadow-md transition-all duration-200"
                >
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <div className="font-semibold text-gray-900">
                        {appointment.patient_name}
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        appointment.status === 'completed' 
                          ? 'bg-green-100 text-green-800'
                          : appointment.status === 'cancelled'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-blue-100 text-blue-800'
                      }`}>
                        {appointment.status}
                      </span>
                    </div>
                    <div className="text-sm text-gray-600 flex items-center gap-4">
                      <span className="flex items-center gap-1">
                        <User className="w-4 h-4" />
                        {appointment.doctor_name}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        {appointment.date}
                      </span>
                      <span>
                        {appointment.start_time} - {appointment.end_time}
                      </span>
                    </div>
                  </div>
                  <div className="text-sm font-semibold text-indigo-600 ml-4">
                    №{appointment.queue_number}
                  </div>
                </motion.div>
              ))}
              
              {appointments.length === 0 && (
                <div className="text-center py-12 text-gray-500">
                  <Calendar className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                  <div className="text-lg font-medium">Ягон навбат нест</div>
                  <div className="text-gray-400 mt-2">Навбати нав эҷод кунед</div>
                </div>
              )}
            </div>
          </div>
        </motion.section>
      </div>
    </div>
  );
}