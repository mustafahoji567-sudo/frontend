import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Calendar, Clock, User, Filter, X } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";

type Doctor = {
  id: number;
  fullname: string;
  speciality: string;
  experience: number;
  start_time: string;
  end_time: string;
};

type FreeSlot = {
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

type FreeSlotsResponse = {
  doctor_id: number;
  doctor_name: string;
  date: string;
  free_slots: FreeSlot[];
};

export default function CreateAppointment() {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [filteredDoctors, setFilteredDoctors] = useState<Doctor[]>([]);
  const [freeSlots, setFreeSlots] = useState<{ [key: number]: FreeSlot[] }>({});
  const [selectedDoctor, setSelectedDoctor] = useState<number | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<FreeSlot | null>(null);
  const [patientName, setPatientName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [showCalendar, setShowCalendar] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [patient, setPatient] = useState<Patient | null>(null);
  const [specialtyFilter, setSpecialtyFilter] = useState<string>("");
  const [showSpecialtyFilter, setShowSpecialtyFilter] = useState(false);
  const [doctorSearchTerm, setDoctorSearchTerm] = useState("");

  // Оғоз кардани моҳҳо барои календар
  const monthNames = [
    'Январ', 'Феврал', 'Март', 'Апрел', 'Май', 'Июн',
    'Июл', 'Август', 'Сентябр', 'Октябр', 'Ноябр', 'Декабр'
  ];

  const dayNames = ['Я', 'Д', 'С', 'Ч', 'П', 'Ҷ', 'Ш'];

  useEffect(() => {
    fetchDoctors();
    if (id) {
      fetchPatientInfo(id);
    }
  }, [id]);

  useEffect(() => {
    if (doctors.length > 0 && selectedDate) {
      fetchFreeSlotsForAllDoctors();
    }
  }, [doctors, selectedDate]);

  useEffect(() => {
    filterDoctors();
  }, [doctors, specialtyFilter, doctorSearchTerm]);

  // Гирифтани маълумоти бемор
  const fetchPatientInfo = async (patientId: string) => {
    try {
      // Аввал аз endpoint-и patients кӯшиш мекунем
      const baseResponse = await fetch(`http://127.0.0.1:8000/api/base/patients/${patientId}`);
      if (baseResponse.ok) {
        const patientData = await baseResponse.json();
        setPatient(patientData);
        setPatientName(patientData.fullname || '');
        return;
      }

      // Агар наёмад, аз auth/user кӯшиш мекунем
      const authResponse = await fetch(`http://127.0.0.1:8000/api/auth/user/${patientId}`);
      if (authResponse.ok) {
        const userData = await authResponse.json();
        setPatient(userData);
        setPatientName(userData.fullname || '');
      }
    } catch (err) {
      console.error("Хатоги дар гирифтани маълумоти бемор:", err);
    }
  };

  // Гирифтани рӯйхати духтурон
  const fetchDoctors = async () => {
    try {
      const response = await fetch("http://127.0.0.1:8000/api/base/doctors");
      if (response.ok) {
        const data = await response.json();
        setDoctors(data);
      } else {
        console.error("Хатоги дар гирифтани духтурон:", response.status);
      }
    } catch (err) {
      console.error("Хатоги дар гирифтани духтурон:", err);
    }
  };

  // Филтр кардани духтурон
  const filterDoctors = () => {
    let filtered = doctors;

    if (specialtyFilter) {
      filtered = filtered.filter(doctor => 
        doctor.speciality.toLowerCase().includes(specialtyFilter.toLowerCase())
      );
    }

    if (doctorSearchTerm) {
      filtered = filtered.filter(doctor =>
        doctor.fullname.toLowerCase().includes(doctorSearchTerm.toLowerCase())
      );
    }

    setFilteredDoctors(filtered);
  };

  // Гирифтани вақтҳои холӣ барои ҳамаи духтурон
  const fetchFreeSlotsForAllDoctors = async () => {
    setIsLoading(true);
    const slots: { [key: number]: FreeSlot[] } = {};
    
    for (const doctor of doctors) {
      try {
        const response = await fetch(
          `http://127.0.0.1:8000/api/base/doctors/${doctor.id}/free-slots?date=${selectedDate}`
        );
        if (response.ok) {
          const data: FreeSlotsResponse = await response.json();
          slots[doctor.id] = data.free_slots || [];
        } else {
          slots[doctor.id] = [];
        }
      } catch (err) {
        console.error(`Хатоги дар гирифтани вақтҳои духтур ${doctor.id}:`, err);
        slots[doctor.id] = [];
      }
    }
    
    setFreeSlots(slots);
    setIsLoading(false);
  };

  // Гирифтани рӯйхати ихтисосҳои ягона
  const getUniqueSpecialties = () => {
    const specialties = doctors.map(doctor => doctor.speciality);
    return [...new Set(specialties)].sort();
  };

  // Сохтани навбат
  const createAppointment = async () => {
    if (!selectedDoctor || !selectedSlot || !patient) {
      alert("Лутфан ҳамаи маълумотҳоро пур кунед");
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch("http://127.0.0.1:8000/api/base/appointments/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          doctor_id: selectedDoctor,
          patient_id: patient.id,
          date: selectedDate,
          start_time: selectedSlot.start_time,
          end_time: selectedSlot.end_time
        }),
      });

      if (response.ok) {
        const result = await response.json();
        alert(`Навбат бомуваффақият сохта шуд! Рақами навбат: ${result.appointment.queue_number}`);
        navigate("/admin");
      } else {
        const errorData = await response.json();
        throw new Error(errorData.detail || "Хатоги дар сохтани навбат");
      }
    } catch (err: any) {
      console.error("Хатоги дар сохтани навбат:", err);
      alert(err.message || "Хатоги дар сохтани навбат. Лутфан аз нав кӯшиш кунед.");
    } finally {
      setIsLoading(false);
    }
  };

  // Формат кардани сана
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('tg-TJ', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  // Санҷидани рӯзи имрӯз
  const isToday = (dateString: string) => {
    const today = new Date().toISOString().split('T')[0];
    return dateString === today;
  };

  // Функсияҳои календар
  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const generateCalendarDays = () => {
    const daysInMonth = getDaysInMonth(currentMonth);
    const firstDayOfMonth = getFirstDayOfMonth(currentMonth);
    const days = [];

    for (let i = 0; i < firstDayOfMonth; i++) {
      days.push(null);
    }

    for (let i = 1; i <= daysInMonth; i++) {
      const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), i);
      days.push(date);
    }

    return days;
  };

  const goToPreviousMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  };

  const goToNextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
  };

  const isDateAvailable = (date: Date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return date >= today;
  };

  const isDateSelected = (date: Date) => {
    const dateString = date.toISOString().split('T')[0];
    return dateString === selectedDate;
  };

  const handleDateSelect = (date: Date) => {
    const dateString = date.toISOString().split('T')[0];
    if (isDateAvailable(date)) {
      setSelectedDate(dateString);
      setShowCalendar(false);
      // Навсозии вақтҳои холӣ барои санаи нав
      if (doctors.length > 0) {
        fetchFreeSlotsForAllDoctors();
      }
    }
  };

  const calendarDays = generateCalendarDays();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-lg border-b border-gray-200/50 sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate("/admin")}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-5 h-5 text-gray-600" />
              </button>
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-sm">M</span>
                </div>
                <span className="text-xl font-bold text-indigo-600">Сабти навбат</span>
              </div>
            </div>

            <button
              onClick={() => setShowCalendar(true)}
              className="flex items-center space-x-2 bg-indigo-100/50 px-4 py-2 rounded-full hover:bg-indigo-200/50 cursor-pointer"
            >
              <Calendar className="w-4 h-4 text-indigo-600" />
              <span className="text-sm font-medium text-indigo-700">
                {formatDate(selectedDate)}
                {isToday(selectedDate) && (
                  <span className="ml-2 px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full">
                    Имрӯз
                  </span>
                )}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Calendar Modal */}
      {showCalendar && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-semibold text-gray-800">Интихоби рӯз</h3>
                <button
                  onClick={() => setShowCalendar(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg"
                >
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>
            </div>

            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <button
                  onClick={goToPreviousMonth}
                  className="p-2 hover:bg-gray-100 rounded-lg"
                >
                  ‹
                </button>
                
                <h4 className="text-lg font-semibold text-gray-800">
                  {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
                </h4>
                
                <button
                  onClick={goToNextMonth}
                  className="p-2 hover:bg-gray-100 rounded-lg"
                >
                  ›
                </button>
              </div>

              <div className="grid grid-cols-7 gap-1 mb-2">
                {dayNames.map(day => (
                  <div key={day} className="text-center text-sm font-medium text-gray-500 py-2">
                    {day}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1">
                {calendarDays.map((date, index) => (
                  <div key={index} className="aspect-square">
                    {date ? (
                      <button
                        onClick={() => handleDateSelect(date)}
                        disabled={!isDateAvailable(date)}
                        className={`w-full h-full rounded-lg text-sm font-medium transition-all ${
                          isDateSelected(date)
                            ? 'bg-indigo-600 text-white'
                            : isDateAvailable(date)
                            ? 'bg-white text-gray-700 hover:bg-indigo-100 hover:text-indigo-700 border border-transparent'
                            : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                        } ${
                          isToday(date.toISOString().split('T')[0]) && !isDateSelected(date)
                            ? 'border-2 border-green-500'
                            : ''
                        }`}
                      >
                        {date.getDate()}
                      </button>
                    ) : (
                      <div className="w-full h-full bg-transparent" />
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl shadow-lg p-6"
        >
          <h2 className="text-2xl font-semibold text-gray-800 mb-6">
            Сабти навбати нав - {formatDate(selectedDate)}
          </h2>
          
          <div className="space-y-6">
            {/* Patient Info Display */}
            {patient && (
              <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                <div className="text-sm text-green-700 flex items-center space-x-2">
                  <User className="w-4 h-4" />
                  <span>Бемор: <strong>{patient.fullname}</strong></span>
                </div>
                {patient.phone && (
                  <div className="text-sm text-green-600 mt-1">
                    Телефон: {patient.phone}
                  </div>
                )}
                {patient.email && (
                  <div className="text-sm text-green-600">
                    Email: {patient.email}
                  </div>
                )}
              </div>
            )}

            {/* Doctor Selection with Filters */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium text-gray-700">
                  Интихоби духтур *
                </label>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setShowSpecialtyFilter(!showSpecialtyFilter)}
                    className="flex items-center space-x-1 px-3 py-1 text-sm border border-gray-300 rounded-lg hover:bg-gray-50"
                  >
                    <Filter className="w-4 h-4" />
                    <span>Филтр</span>
                    {specialtyFilter && (
                      <span className="w-2 h-2 bg-indigo-600 rounded-full"></span>
                    )}
                  </button>
                </div>
              </div>

              {/* Filter Section */}
              {showSpecialtyFilter && (
                <div className="mb-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-medium text-gray-800">Филтрҳо</h4>
                    <button
                      onClick={() => {
                        setSpecialtyFilter("");
                        setDoctorSearchTerm("");
                      }}
                      className="text-sm text-indigo-600 hover:text-indigo-700"
                    >
                      Тоза кардан
                    </button>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Ҷустуҷӯи духтур
                      </label>
                      <input
                        type="text"
                        value={doctorSearchTerm}
                        onChange={(e) => setDoctorSearchTerm(e.target.value)}
                        placeholder="Номи духтур..."
                        className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Ихтисос
                      </label>
                      <select
                        value={specialtyFilter}
                        onChange={(e) => setSpecialtyFilter(e.target.value)}
                        className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                      >
                        <option value="">Ҳамаи ихтисосҳо</option>
                        {getUniqueSpecialties().map(specialty => (
                          <option key={specialty} value={specialty}>
                            {specialty}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Active Filters */}
                  {(specialtyFilter || doctorSearchTerm) && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {specialtyFilter && (
                        <span className="inline-flex items-center px-2 py-1 bg-indigo-100 text-indigo-800 text-sm rounded-full">
                          Ихтисос: {specialtyFilter}
                          <button
                            onClick={() => setSpecialtyFilter("")}
                            className="ml-1 hover:text-indigo-900"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      )}
                      {doctorSearchTerm && (
                        <span className="inline-flex items-center px-2 py-1 bg-blue-100 text-blue-800 text-sm rounded-full">
                          Ном: {doctorSearchTerm}
                          <button
                            onClick={() => setDoctorSearchTerm("")}
                            className="ml-1 hover:text-blue-900"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      )}
                    </div>
                  )}
                </div>
              )}

              <select
                value={selectedDoctor || ""}
                onChange={(e) => {
                  setSelectedDoctor(Number(e.target.value));
                  setSelectedSlot(null);
                }}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                required
              >
                <option value="">Духтурро интихоб кунед</option>
                {filteredDoctors.map(doctor => (
                  <option key={doctor.id} value={doctor.id}>
                    {doctor.fullname} - {doctor.speciality} ({doctor.experience} сол тажриба)
                  </option>
                ))}
              </select>

              <div className="mt-2 text-sm text-gray-500">
                {filteredDoctors.length} духтур ёфт шуд
                {doctors.length !== filteredDoctors.length && 
                  ` (аз ${doctors.length})`
                }
              </div>
            </div>

            {/* Free Slots Display */}
            {selectedDoctor && freeSlots[selectedDoctor] && (
              <div>
                <h3 className="text-lg font-medium text-gray-800 mb-4">
                  Вақтҳои холӣ барои {doctors.find(d => d.id === selectedDoctor)?.fullname}:
                </h3>
                {isLoading ? (
                  <div className="text-center py-8 text-gray-500">
                    Дар ҳоли боргирии вақтҳо...
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
                      {freeSlots[selectedDoctor].map((slot, index) => (
                        <button
                          key={index}
                          onClick={() => setSelectedSlot(slot)}
                          className={`p-3 rounded-lg border-2 text-center transition-all ${
                            selectedSlot?.start_time === slot.start_time
                              ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                              : "border-gray-200 bg-white text-gray-700 hover:border-indigo-400"
                          }`}
                        >
                          <Clock className="w-4 h-4 mx-auto mb-1" />
                          <div className="text-sm font-medium">
                            {slot.start_time} - {slot.end_time}
                          </div>
                        </button>
                      ))}
                    </div>
                    
                    {freeSlots[selectedDoctor].length === 0 && (
                      <div className="text-center py-8 text-gray-500">
                        Ягон вақти холӣ барои ин рӯз нест
                      </div>
                    )}
                  </>
                )}
              </div>
            )}

            {/* Submit Button */}
            <div className="flex gap-4 pt-4">
              <button
                onClick={() => navigate("/admin")}
                className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition-colors"
              >
                Бекор кардан
              </button>
              <button
                onClick={createAppointment}
                disabled={isLoading || !selectedDoctor || !selectedSlot || !patient}
                className="flex-1 px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:bg-gray-400 disabled:cursor-not-allowed font-medium transition-colors"
              >
                {isLoading ? "Дар ҳоли сабт..." : "Сабти навбат"}
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}