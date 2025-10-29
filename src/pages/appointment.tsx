import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

type Doctor = {
  id: number;
  fullname: string;
  specialty: string;
};

type AppointmentFormData = {
  patient_name: string;
  doctor_id: number;
  start_time: string;
  end_time: string;
};

export default function BookingForm() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [formData, setFormData] = useState<AppointmentFormData>({
    patient_name: "",
    doctor_id: 0,
    start_time: "12:00:00",
    end_time: "12:30:00",
  });

  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  // Fake doctor list, ё fetch аз API
  useEffect(() => {
    async function fetchDoctors() {
      try {
        const res = await fetch("http://127.0.0.1:8000/doctors");
        const data = await res.json();
        setDoctors(data);
      } catch (err) {
        console.error(err);
      }
    }
    fetchDoctors();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: name === "doctor_id" ? Number(value) : value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("http://127.0.0.1:8000/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        setMessage("Қабул муваффақона сабт шуд!");
        setTimeout(() => navigate("/"), 1500);
      } else {
        setMessage("Хато дар сабти қабули бемор!");
      }
    } catch (err) {
      console.error(err);
      setMessage("Хато дар сервер!");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-white p-6">
      <motion.form
        onSubmit={handleSubmit}
        className="bg-white rounded-3xl shadow-xl p-8 w-full max-w-md flex flex-col gap-4"
        initial={{ opacity: 0, y: -50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h2 className="text-2xl font-bold text-center text-gray-800 mb-4">
          Сабти қабули бемор
        </h2>

        <input
          className="input"
          type="text"
          name="patient_name"
          placeholder="Ном ва насаб"
          value={formData.patient_name}
          onChange={handleChange}
          required
        />

        <select
          name="doctor_id"
          value={formData.doctor_id}
          onChange={handleChange}
          className="input"
          required
        >
          <option value={0}>Табибро интихоб кунед</option>
          {doctors.map((d) => (
            <option key={d.id} value={d.id}>
              {d.fullname} ({d.specialty})
            </option>
          ))}
        </select>

        <input
          type="time"
          name="start_time"
          value={formData.start_time}
          onChange={handleChange}
          className="input"
          required
        />
        <input
          type="time"
          name="end_time"
          value={formData.end_time}
          onChange={handleChange}
          className="input"
          required
        />

        <button
          type="submit"
          className="bg-indigo-600 text-white py-2 rounded-xl hover:bg-indigo-500 transition"
        >
          Сабт
        </button>

        {message && <p className="text-center text-green-600 font-medium">{message}</p>}
      </motion.form>
    </div>
  );
}
