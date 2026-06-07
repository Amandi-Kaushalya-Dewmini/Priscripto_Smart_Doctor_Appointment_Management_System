import Navbar from "./components/Navbar";
import { Routes, Route, useLocation } from "react-router-dom";
import Footer from "./components/Footer";

// Pages
import Home from "./pages/Home";
import Login from "./pages/Login";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Doctor from "./pages/Doctor";
import MyAppointment from "./pages/MyAppointment";
import MyProfile from "./pages/MyProfile";
import Appointment from "./pages/MyAppointment";
import SpecialityMenu from "./components/SpecialityMenu";
import Bottom_Banner from "./components/Bottom_Banner";
import CreateAccount from "./pages/CreateAccount";
import ViewCanceling from "./pages/ViewCanceling";
import BookAppointment from "./pages/BookAppointment";
import Reschedule from "./pages/Reschedule";
import OurBranches from "./pages/OurBranches";
import DoctorProfile from "./pages/DoctorProfile";
import FeedBack from "./pages/FeedBack";
import Payment from "./pages/Payment";
import DoctorCalendarUI from "./components/DoctorCalendarUI";

// Admin
import Dashboard from "./pages/admin/Dashboard";
import ManageUsers from "./pages/admin/ManageUsers";
import AdminBranchPage from "./pages/admin/AdminBranchPage";
import AddBranchForm from "./pages/admin/AddBranchForm";
import BranchDetails from "./pages/admin/BranchDetails";
import AttendancePage from "./pages/admin/AttendancePage";
import BookingsPage from "./pages/admin/BookingsPage";
import SettingsPage from "./pages/admin/SettingsPage";

const App = () => {

  const location = useLocation();

  // Check Admin Pages
  const isAdminPage = location.pathname.startsWith("/admin");

  return (
    <div>

      {/* Hide Navbar in Admin Pages */}
      {!isAdminPage && <Navbar />}

      {/* Main Content */}
      <div className={!isAdminPage ? "mx-4 sm:mx-[10%]" : ""}>

        <Routes>

          {/* User Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/Login" element={<Login />} />
          <Route path="/About" element={<About />} />
          <Route path="/Contact" element={<Contact />} />
          <Route path="/Doctor" element={<Doctor />} />
          <Route path="/Doctor/:speciality" element={<Doctor />} />
          <Route path="/MyAppointment" element={<MyAppointment />} />
          <Route path="/MyProfile" element={<MyProfile />} />
          <Route path="/MyAppointment/:docid" element={<Appointment />} />
          <Route path="/SpecialityMenu" element={<SpecialityMenu />} />
          <Route path="/Bottom_Banner" element={<Bottom_Banner />} />
          <Route path="/CreateAccount" element={<CreateAccount />} />
          <Route path="/ViewCanceling" element={<ViewCanceling />} />
          <Route path="/BookAppointment" element={<BookAppointment />} />
          <Route path="/Reschedule" element={<Reschedule />} />
          <Route path="/OurBranches" element={<OurBranches />} />
          <Route path="/DoctorProfile" element={<DoctorProfile />} />
          <Route path="/FeedBack" element={<FeedBack />} />
          <Route path="/Payment" element={<Payment />} />
          <Route path="/DoctorCalendarUI" element={<DoctorCalendarUI />} />
          {/* Admin Route */}
          <Route path="/admin/Dashboard" element={<Dashboard />} />
          <Route path="/admin/ManageUsers" element={<ManageUsers />} />
          <Route path="/admin/AdminBranchPage" element={<AdminBranchPage />} />
          <Route path="/admin/AddBranchForm" element={<AddBranchForm />} />
          <Route path="/admin/BranchDetails" element={<BranchDetails />} /> 
          <Route path="/admin/AttendancePage" element={<AttendancePage />} />
          <Route path="/admin/BookingsPage" element={<BookingsPage />} />
          <Route path="/admin/SettingsPage" element={<SettingsPage />} />
        </Routes>


      </div>

      {/* Hide Footer in Admin Pages */}
      {!isAdminPage && <Footer />}

    </div>
  );
};

export default App;