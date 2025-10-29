import Login from "./pages/login"
import Register from "./pages/rejister"
import Home from "./pages/Home"
import { Routes, Route } from "react-router-dom"


import Doctors from "./pages/Doctors"
import BookingForm from "./pages/bookForm"


import AdminDashboard from "./pages/adminDashboard"
import DoctorForm from "./pages/DoctorCreate"
import CreateAppointment from "./pages/Qabul"
import WaitingRoomScreen from "./pages/Navbat"
function App() {

  


  return (
   <>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/booking/:id" element={<CreateAppointment/>} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/doctors" element={<Doctors />} />
        <Route path="/bookform" element={<BookingForm />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/doctor/create" element={<DoctorForm/>} />
        <Route path="/booking/user" element={<BookingForm />} />
        <Route path="/waiting" element={<WaitingRoomScreen/>}/>
   

      </Routes>

   </>
  )
}

export default App
