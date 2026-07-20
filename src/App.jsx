import { useEffect } from "react";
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
import BookingSuccess from "./pages/BookingSuccess";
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
import AdminProfile from "./pages/admin/AdminProfile";
import ReportsCenter from "./pages/admin/ReportsCenter";
import DoctorSchedulesPage from "./pages/admin/DoctorSchedulesPage";
import AddUser from "./components/admin/AddUser";

// New Report Pages
import AppointmentReportPage from "./pages/admin/AppointmentReportPage";
import DailyReportPage from "./pages/admin/DailyReportPage";
import PaymentReportPage from "./pages/admin/PaymentReportPage";
import RevenueReportPage from "./pages/admin/RevenueReportPage";
import EmailLogsPage from "./pages/admin/EmailLogsPage";
<<<<<<< HEAD
=======


// New Report Pages
import AppointmentReportPage from "./pages/admin/AppointmentReportPage";
import DailyReportPage from "./pages/admin/DailyReportPage";
import PaymentReportPage from "./pages/admin/PaymentReportPage";
import RevenueReportPage from "./pages/admin/RevenueReportPage";
import EmailLogsPage from "./pages/admin/EmailLogsPage";
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358

const App = () => {

  const location = useLocation();

  // Check Admin Pages
  const isAdminPage = location.pathname.startsWith("/admin");

  useEffect(() => {
    const applySavedTheme = () => {
      try {
        const savedPrefs = JSON.parse(localStorage.getItem("priscripto_admin_prefs") || "{}");
        document.documentElement.classList.toggle("priscripto-dark", Boolean(savedPrefs.darkMode));
      } catch {
        document.documentElement.classList.remove("priscripto-dark");
      }
    };

    applySavedTheme();
    window.addEventListener("storage", applySavedTheme);
    window.addEventListener("priscripto:prefs-updated", applySavedTheme);

    return () => {
      window.removeEventListener("storage", applySavedTheme);
      window.removeEventListener("priscripto:prefs-updated", applySavedTheme);
    };
  }, []);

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
          <Route path="/MyAppointment/:docid" element={<MyAppointment />} />
          <Route path="/SpecialityMenu" element={<SpecialityMenu />} />
          <Route path="/Bottom_Banner" element={<Bottom_Banner />} />
          <Route path="/CreateAccount" element={<CreateAccount />} />
          <Route path="/ViewCanceling" element={<ViewCanceling />} />
          <Route path="/BookAppointment" element={<BookAppointment />} />
          <Route path="/BookAppointment/:doctorId" element={<BookAppointment />} />
          <Route path="/appointment" element={<BookAppointment />} />
          <Route path="/appointment/:doctorId" element={<BookAppointment />} />
          <Route path="/Reschedule" element={<Reschedule />} />
          <Route path="/OurBranches" element={<OurBranches />} />
          <Route path="/DoctorProfile" element={<DoctorProfile />} />
          <Route path="/FeedBack" element={<FeedBack />} />
          <Route path="/Payment" element={<Payment />} />
          <Route path="/booking-success" element={<BookingSuccess />} />
          <Route path="/DoctorCalendarUI" element={<DoctorCalendarUI />} />
<<<<<<< HEAD

=======
<<<<<<< Updated upstream
          
=======

>>>>>>> Stashed changes
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358
          {/* Admin Routes */}
          <Route path="/admin/dashboard" element={<Dashboard />} />
          <Route path="/admin/Dashboard" element={<Dashboard />} />
          <Route path="/admin/ManageUsers" element={<ManageUsers />} />
          <Route path="/admin/AdminBranchPage" element={<AdminBranchPage />} />
          <Route path="/admin/AddBranchForm" element={<AddBranchForm />} />
          <Route path="/admin/BranchDetails" element={<BranchDetails />} />
          <Route path="/admin/AttendancePage" element={<AttendancePage />} />
          <Route path="/admin/BookingsPage" element={<BookingsPage />} />
          <Route path="/admin/DoctorSchedulesPage" element={<DoctorSchedulesPage />} />
          <Route path="/admin/SettingsPage" element={<SettingsPage />} />
          <Route path="/admin/AdminProfile" element={<AdminProfile />} />
          <Route path="/admin/Reports" element={<ReportsCenter />} />
<<<<<<< HEAD
          <Route path="/admin/AddUser" element={<AddUser />} />
=======
<<<<<<< Updated upstream
=======
          <Route path="/admin/AddUser" element={<AddUser />} />
>>>>>>> Stashed changes
>>>>>>> 854f30ad14a1712720330690b9e3645dc958f358
          {/* New Report Routes */}
          <Route path="/admin/reports/appointments" element={<AppointmentReportPage />} />
          <Route path="/admin/reports/daily" element={<DailyReportPage />} />
          <Route path="/admin/reports/payments" element={<PaymentReportPage />} />
          <Route path="/admin/reports/revenue" element={<RevenueReportPage />} />
          <Route path="/admin/EmailLogs" element={<EmailLogsPage />} />
        </Routes>


      </div>

      {/* Hide Footer in Admin Pages */}
      {!isAdminPage && <Footer />}

    </div>
  );
};

export default App;
