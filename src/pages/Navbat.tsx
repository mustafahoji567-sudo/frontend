import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Clock, User, Monitor, Volume2, RotateCcw, Stethoscope } from "lucide-react";

type Appointment = {
  id: number;
  patient_id: number;
  patient_name: string;
  patient_phone?: string;
  queue_number: number;
  doctor_id: number;
  doctor_name: string;
  specialty: string;
  estimated_wait_time?: number;
  status: 'waiting' | 'in_progress' | 'completed' | 'cancelled';
  start_time: string;
  date: string;
};

type WaitingRoomResponse = {
  appointments: Appointment[];
};

export default function WaitingRoomScreen() {
  const [currentAppointments, setCurrentAppointments] = useState<Appointment[]>([]);
  const [currentPatient, setCurrentPatient] = useState<Appointment | null>(null);
  const [nextPatients, setNextPatients] = useState<Appointment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState(new Date());

  // Овозхон барои эълон кардани навбат
  const speakText = (text: string) => {
    if ('speechSynthesis' in window) {
      const speech = new SpeechSynthesisUtterance();
      speech.text = text;
      speech.lang = 'tg-TJ';
      speech.rate = 0.8;
      window.speechSynthesis.speak(speech);
    }
  };

  // Гирифтани навбатҳои кунунӣ аз API
  const fetchCurrentAppointments = async () => {
    try {
      setIsLoading(true);
      const response = await fetch("http://127.0.0.1:8000/api/base/waiting-room");
      
      if (response.ok) {
        const data: WaitingRoomResponse = await response.json();
        const appointments: Appointment[] = data.appointments || [];
        
        console.log("Навбатҳои гирифташуда:", appointments);
        
        setCurrentAppointments(appointments);
        
        // Бемори ҷорӣ (аввалин дар рӯйхат бо статуси in_progress)
        const current = appointments.find(apt => apt.status === 'in_progress') || null;
        setCurrentPatient(current);
        
        // Беморонҳои навбатӣ (бо статуси waiting)
        const next = appointments
          .filter(apt => apt.status === 'waiting')
          .sort((a, b) => a.queue_number - b.queue_number)
          .slice(0, 4);
        setNextPatients(next);
        
      } else {
        throw new Error(`API response not ok: ${response.status}`);
      }
    } catch (err) {
      console.error("Хатоги дар гирифтани навбатҳо:", err);
      
      // Агар API кор накунад, аз appointments гирем
      try {
        const appointmentsResponse = await fetch("http://127.0.0.1:8000/api/base/appointments");
        if (appointmentsResponse.ok) {
          const allAppointments: Appointment[] = await appointmentsResponse.json();
          const today = new Date().toISOString().split('T')[0];
          
          // Филтр кардани навбатҳои имрӯз
          const todayAppointments = allAppointments.filter(apt => 
            apt.date === today && 
            (apt.status === 'waiting' || apt.status === 'in_progress')
          ).sort((a, b) => a.queue_number - b.queue_number);
          
          setCurrentAppointments(todayAppointments);
          
          const current = todayAppointments.find(apt => apt.status === 'in_progress') || null;
          setCurrentPatient(current);
          
          const next = todayAppointments
            .filter(apt => apt.status === 'waiting')
            .slice(0, 4);
          setNextPatients(next);
        } else {
          throw new Error('Failed to fetch appointments');
        }
      } catch (fallbackError) {
        console.error("Хатоги дар гирифтани навбатҳои ивазшаванда:", fallbackError);
        // Бо маълумоти санҷишӣ идома додан
        useMockData();
      }
    } finally {
      setIsLoading(false);
      setLastUpdate(new Date());
    }
  };

  // Истифодаи маълумоти санҷишӣ
  const useMockData = () => {
    const mockAppointments: Appointment[] = [
      {
        id: 1,
        patient_id: 1,
        patient_name: "Али Валиев",
        patient_phone: "+992123456789",
        queue_number: 1,
        doctor_id: 1,
        doctor_name: "Доктор Раҳимов",
        specialty: "Кардиология",
        status: 'in_progress',
        start_time: "09:00",
        date: new Date().toISOString().split('T')[0]
      },
      {
        id: 2,
        patient_id: 2,
        patient_name: "Салима Каримова",
        patient_phone: "+992987654321",
        queue_number: 2,
        doctor_id: 1,
        doctor_name: "Доктор Раҳимов",
        specialty: "Кардиология",
        status: 'waiting',
        start_time: "09:30",
        date: new Date().toISOString().split('T')[0]
      },
      {
        id: 3,
        patient_id: 3,
        patient_name: "Фаррух Ҷумъаев",
        patient_phone: "+992555666777",
        queue_number: 3,
        doctor_id: 2,
        doctor_name: "Доктор Алиева",
        specialty: "Неврология",
        status: 'waiting',
        start_time: "10:00",
        date: new Date().toISOString().split('T')[0]
      },
      {
        id: 4,
        patient_id: 4,
        patient_name: "Малика Ҳасанова",
        patient_phone: "+992111222333",
        queue_number: 4,
        doctor_id: 3,
        doctor_name: "Доктор Саидова",
        specialty: "Педиатрия",
        status: 'waiting',
        start_time: "10:30",
        date: new Date().toISOString().split('T')[0]
      }
    ];
    
    setCurrentAppointments(mockAppointments);
    setCurrentPatient(mockAppointments[0]);
    setNextPatients(mockAppointments.slice(1, 4));
  };

  useEffect(() => {
    fetchCurrentAppointments();
    
    // Навсозӣ ҳар 30 сония
    const interval = setInterval(() => {
      fetchCurrentAppointments();
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  // Эълон кардани бемор
  const announcePatient = (patient: Appointment) => {
    const text = `Бемори рақами ${patient.queue_number}, ${patient.patient_name}, лутфан ба ҳуҷраи духтур ${patient.doctor_name} биравед`;
    speakText(text);
  };

  // Формат кардани вақт
  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('tg-TJ', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Формат кардани сана
  const formatDate = (date: Date) => {
    return date.toLocaleDateString('tg-TJ', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  // Ҳисоб кардани омори имрӯз
  const getTodayStats = () => {
    const waiting = currentAppointments.filter(a => a.status === 'waiting').length;
    const inProgress = currentAppointments.filter(a => a.status === 'in_progress').length;
    const completed = currentAppointments.filter(a => a.status === 'completed').length;
    const total = currentAppointments.length;

    return { waiting, inProgress, completed, total };
  };

  const stats = getTodayStats();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-900 to-purple-900 flex items-center justify-center">
        <div className="text-center text-white">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-white mx-auto mb-4"></div>
          <p className="text-xl">Дар ҳоли боргирии навбатҳо...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 to-purple-900 text-white">
      {/* Header */}
      <div className="bg-black/50 backdrop-blur-lg py-4 px-6 border-b border-white/20">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center">
              <Stethoscope className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">Зали Интизорӣ</h1>
              <p className="text-white/70">Шифохонаи "Саломатӣ" - {formatDate(new Date())}</p>
            </div>
          </div>
          
          <div className="text-right">
            <div className="text-2xl font-mono">{formatTime(new Date())}</div>
            <div className="text-white/70 text-sm">
              Охирин навсозӣ: {formatTime(lastUpdate)}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto py-8 px-4">
        {/* Бемори ҷорӣ */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold flex items-center space-x-2">
              <User className="w-6 h-6" />
              <span>БЕМОРИ ҶОРӢ</span>
            </h2>
            {currentPatient && (
              <button
                onClick={() => announcePatient(currentPatient)}
                className="bg-orange-500 hover:bg-orange-600 px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
              >
                <Volume2 className="w-4 h-4" />
                <span>Эълон кардан</span>
              </button>
            )}
          </div>

          <AnimatePresence>
            {currentPatient ? (
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border-2 border-green-500 shadow-lg"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="bg-green-500 rounded-full w-16 h-16 flex items-center justify-center">
                      <span className="text-2xl font-bold">{currentPatient.queue_number}</span>
                    </div>
                    <div>
                      <h3 className="text-3xl font-bold">{currentPatient.patient_name}</h3>
                      <p className="text-white/70 text-lg">
                        Ба назди духтур {currentPatient.doctor_name}
                      </p>
                      <p className="text-white/50 text-sm">
                        {currentPatient.specialty} • {currentPatient.start_time}
                      </p>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <div className="text-4xl font-mono text-green-400">ҶОРӢ</div>
                    <div className="text-white/70">Лутфан ба ҳуҷра биравед</div>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 text-center"
              >
                <p className="text-2xl text-white/70">Ягон бемор дар ҳоли муоина нест</p>
                <p className="text-white/50 mt-2">Навбатҳои интизорӣ дар қисми поёнӣ намоиш дода мешаванд</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Беморонҳои навбатӣ ва омор */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Навбати оянда */}
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6">
            <h3 className="text-xl font-bold mb-4 flex items-center space-x-2">
              <Clock className="w-5 h-5" />
              <span>НАВБАТИ ОЯНДА</span>
            </h3>
            
            <div className="space-y-3">
              {nextPatients.length > 0 ? (
                nextPatients.map((patient, index) => (
                  <motion.div
                    key={patient.id}
                    initial={{ x: -20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: index * 0.1 }}
                    className="bg-white/5 rounded-xl p-4 border border-white/10 hover:bg-white/10 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="bg-blue-500 rounded-full w-10 h-10 flex items-center justify-center">
                          <span className="font-bold">{patient.queue_number}</span>
                        </div>
                        <div>
                          <h4 className="font-semibold text-lg">{patient.patient_name}</h4>
                          <p className="text-white/70 text-sm">
                            Духтур: {patient.doctor_name}
                          </p>
                          <p className="text-white/50 text-xs">
                            {patient.specialty} • {patient.start_time}
                          </p>
                        </div>
                      </div>
                      
                      <button
                        onClick={() => announcePatient(patient)}
                        className="p-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors"
                        title="Эълон кардан"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </div>
                  </motion.div>
                ))
              ) : (
                <div className="text-center py-8 text-white/50">
                  <Clock className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>Ягон бемори навбатӣ нест</p>
                </div>
              )}
            </div>
          </div>

          {/* Омори имрӯз */}
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6">
            <h3 className="text-xl font-bold mb-4 flex items-center space-x-2">
              <Monitor className="w-5 h-5" />
              <span>ОМОРИ ИМРӮЗ</span>
            </h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white/5 rounded-xl p-4 text-center">
                <div className="text-3xl font-bold text-green-400">
                  {stats.inProgress}
                </div>
                <div className="text-white/70">Дар ҳоли муоина</div>
              </div>
              
              <div className="bg-white/5 rounded-xl p-4 text-center">
                <div className="text-3xl font-bold text-blue-400">
                  {stats.waiting}
                </div>
                <div className="text-white/70">Дар интизорӣ</div>
              </div>
              
              <div className="bg-white/5 rounded-xl p-4 text-center">
                <div className="text-3xl font-bold text-yellow-400">
                  {stats.completed}
                </div>
                <div className="text-white/70">Анҷом ёфта</div>
              </div>
              
              <div className="bg-white/5 rounded-xl p-4 text-center">
                <div className="text-3xl font-bold text-purple-400">
                  {stats.total}
                </div>
                <div className="text-white/70">Ҳамагӣ имрӯз</div>
              </div>
            </div>

            {/* Тугмаи навсозӣ */}
            <button
              onClick={fetchCurrentAppointments}
              className="w-full mt-4 bg-white/20 hover:bg-white/30 py-3 rounded-xl flex items-center justify-center space-x-2 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Навсозии навбатҳо</span>
            </button>
          </div>
        </div>

        {/* Рӯйхати пурраи навбатҳои имрӯз */}
        <div className="mt-8 bg-white/10 backdrop-blur-lg rounded-2xl p-6">
          <h3 className="text-xl font-bold mb-4">ҲАМАИ НАВБАТҲОИ ИМРӮЗ ({currentAppointments.length})</h3>
          
          {currentAppointments.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/20">
                    <th className="text-left py-3 px-4">Рақами навбат</th>
                    <th className="text-left py-3 px-4">Номи бемор</th>
                    <th className="text-left py-3 px-4">Духтур</th>
                    <th className="text-left py-3 px-4">Вақт</th>
                    <th className="text-left py-3 px-4">Ҳолат</th>
                  </tr>
                </thead>
                <tbody>
                  {currentAppointments.map((appointment) => (
                    <tr key={appointment.id} className="border-b border-white/10 hover:bg-white/5">
                      <td className="py-3 px-4">
                        <span className="bg-white/20 rounded-full px-3 py-1 font-mono">
                          {appointment.queue_number}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-semibold">{appointment.patient_name}</td>
                      <td className="py-3 px-4">
                        <div>{appointment.doctor_name}</div>
                        <div className="text-white/50 text-sm">{appointment.specialty}</div>
                      </td>
                      <td className="py-3 px-4 font-mono">{appointment.start_time}</td>
                      <td className="py-3 px-4">
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                          appointment.status === 'in_progress' 
                            ? 'bg-green-500/20 text-green-300 border border-green-500/30'
                            : appointment.status === 'completed'
                            ? 'bg-gray-500/20 text-gray-300 border border-gray-500/30'
                            : appointment.status === 'cancelled'
                            ? 'bg-red-500/20 text-red-300 border border-red-500/30'
                            : 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                        }`}>
                          {appointment.status === 'in_progress' ? 'Дар ҳоли муоина' : 
                           appointment.status === 'completed' ? 'Анҷом ёфт' :
                           appointment.status === 'cancelled' ? 'Бекор шуд' : 'Дар интизорӣ'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-8 text-white/50">
              <p className="text-lg">Ягон навбат барои имрӯз нест</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}