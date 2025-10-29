import React, { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Plus, ArrowLeft, User, Book, Clock, Calendar } from "lucide-react";

type DoctorFormData = {
  fullname: string;
  speciality: string;
  experience: number;
  description: string;
  start_time: string;
  end_time: string;
};

export default function DoctorCreate() {
  const [formData, setFormData] = useState<DoctorFormData>({
    fullname: "",
    speciality: "",
    experience: 0,
    description: "",
    start_time: "",
    end_time: "",
  });

  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData({ 
      ...formData, 
      [name]: name === "experience" ? Number(value) : value 
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage("");

    try {
      const res = await fetch('http://127.0.0.1:8000/api/base/doctors', {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });
      
      if (res.ok) {
        const data = await res.json();
        setMessage("Духтур бомуваффақият сабт шуд!");
        setFormData({
          fullname: "",
          speciality: "",
          experience: 0,
          description: "",
          start_time: "",
          end_time: "",
        });
        setTimeout(() => navigate("/doctors"));
      } else {
        const errorData = await res.json();
        setMessage(errorData.detail || "Хатоги дар сабти духтур!");
      }
    } catch (err) {
      console.error(err);
      setMessage("Хатоги дар пайваст шудан ба сервер!");
    } finally {
      setIsLoading(false);
    }
  };

  // Рӯйхати ихтисосҳои маъмул
  const specialties = [
    "Кардиология",
    "Неврология",
    "Педиатрия",
    "Дерматология",
    "Офтальмология",
    "Стоматология",
    "Оториноларингология",
    "Гастроэнтерология",
    "Эндокринология",
    "Ортопедия",
    "Хирургия",
    "Гинекология",
    "Урология",
    "Пульмонология",
    "Аллергология"
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8">
      <div className="max-w-2xl mx-auto px-4">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-8"
        >
          <button
            onClick={() => navigate("/doctors")}
            className="flex items-center gap-2 text-gray-600 hover:text-indigo-600 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            Бозгашт
          </button>
          <h1 className="text-3xl font-bold text-indigo-600 text-center">
            Сабти духтури нав
          </h1>
          <div className="w-10"></div> {/* Spacer for alignment */}
        </motion.div>

        <motion.form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl shadow-xl p-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Ном ва насаб */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4" />
                  Ном ва насаби пурра
                </div>
              </label>
              <input
                type="text"
                name="fullname"
                value={formData.fullname}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                placeholder="Ном ва насаби духтур"
              />
            </div>

            {/* Ихтисос */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <div className="flex items-center gap-2">
                  <Book className="w-4 h-4" />
                  Ихтисос
                </div>
              </label>
              <select
                name="speciality"
                value={formData.speciality}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
              >
                <option value="">Ихтисосро интихоб кунед</option>
                {specialties.map((specialty) => (
                  <option key={specialty} value={specialty}>
                    {specialty}
                  </option>
                ))}
                <option value="other">Дигар</option>
              </select>
              {formData.speciality === "other" && (
                <input
                  type="text"
                  name="speciality"
                  value={formData.speciality}
                  onChange={handleChange}
                  placeholder="Ихтисоси худро ворид кунед"
                  className="w-full mt-2 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                />
              )}
            </div>

            {/* Тажриба */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Солҳои тажриба
              </label>
              <input
                type="number"
                name="experience"
                min="0"
                max="50"
                value={formData.experience}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                placeholder="0"
              />
            </div>

            {/* Вақти оғоз */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  Вақти оғози кор
                </div>
              </label>
              <input
                type="time"
                name="start_time"
                value={formData.start_time}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
              />
            </div>

            {/* Вақти поён */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  Вақти поёни кор
                </div>
              </label>
              <input
                type="time"
                name="end_time"
                value={formData.end_time}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
              />
            </div>

            {/* Тавсифи иловагӣ */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Тавсифи иловагӣ
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={3}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors resize-none"
                placeholder="Тавсифи кӯтоҳ дар бораи ихтисос ва таҷрибаи духтур..."
              />
            </div>
          </div>

          {/* Тугмаҳои амалӣ */}
          <div className="flex gap-4 mt-8 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={() => navigate("/doctors")}
              className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition-colors"
            >
              Бекор кардан
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="flex-1 px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:bg-gray-400 disabled:cursor-not-allowed font-medium transition-colors flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Дар ҳоли сабт...
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  Сабти духтур
                </>
              )}
            </button>
          </div>

          {/* Паём */}
          {message && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`mt-4 p-4 rounded-lg text-center font-medium ${
                message.includes("муваффақият") 
                  ? "bg-green-50 text-green-700 border border-green-200" 
                  : "bg-red-50 text-red-700 border border-red-200"
              }`}
            >
              {message}
            </motion.div>
          )}

          {/* Маълумоти пешакӣ */}
          <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
            <h3 className="font-medium text-blue-800 mb-2">Маълумоти сабтшаванда:</h3>
            <div className="text-sm text-blue-700 space-y-1">
              <div><strong>Ном:</strong> {formData.fullname || "---"}</div>
              <div><strong>Ихтисос:</strong> {formData.speciality || "---"}</div>
              <div><strong>Тажриба:</strong> {formData.experience} сол</div>
              <div><strong>Вақти кор:</strong> {formData.start_time} - {formData.end_time || "---"}</div>
            </div>
          </div>
        </motion.form>
      </div>
    </div>
  );
}