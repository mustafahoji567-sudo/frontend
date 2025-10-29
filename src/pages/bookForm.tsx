import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Clock, Loader2 } from "lucide-react";

type FreeSlot = {
  from_time: string;
  to_time: string;
};

export default function BookingForm() {
  const location = useLocation();
  const navigate = useNavigate();

  const doctorId = location.state?.doctorId; // аз саҳифаи Doctors
  const slots: FreeSlot[] = location.state?.slots || []; // вақти холӣ

  const [selectedSlot, setSelectedSlot] = useState<FreeSlot | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const today = new Date().toISOString().split("T")[0]; // YYYY-MM-DD

  const handleSubmit = async () => {
    if (!selectedSlot || !doctorId) return;

    setLoading(true);
    setError("");

    try {
      const res = await fetch("http://127.0.0.1:8000/api/base/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          doctor_id: doctorId,
          date: today,
          start_time: selectedSlot.from_time,
          end_time: selectedSlot.to_time,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.detail || "Хатогӣ дар сабт");
      }

      setSuccess(true);
      setTimeout(() => navigate("/doctors"), 2000); // пас аз 2 сония баргаштан ба рӯйхат
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-6 flex items-center gap-2">
          <Clock className="w-7 h-7 text-indigo-600" /> Сабти вақти духтур
        </h1>

        {slots.length === 0 && <p className="text-gray-500">Вақтҳои холӣ вуҷуд надоранд.</p>}

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          {slots.map((slot, index) => {
            const label = `${slot.from_time} — ${slot.to_time}`;
            return (
              <button
                key={index}
                onClick={() => setSelectedSlot(slot)}
                className={`rounded-xl p-4 border text-center font-medium transition ${
                  selectedSlot === slot
                    ? "bg-indigo-600 text-white border-indigo-600"
                    : "bg-white text-gray-700 border-gray-200 hover:bg-indigo-50"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        {error && <p className="text-red-500 mb-4">{error}</p>}
        {success && <p className="text-green-600 mb-4">Брон бо муваффақият сабт шуд!</p>}

        <button
          onClick={handleSubmit}
          disabled={!selectedSlot || loading}
          className="rounded-full bg-indigo-600 text-white px-6 py-2 font-semibold hover:bg-indigo-500 transition disabled:opacity-50"
        >
          {loading ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : "Тасдиқ кардани брон"}
        </button>
      </div>
    </div>
  );
}
