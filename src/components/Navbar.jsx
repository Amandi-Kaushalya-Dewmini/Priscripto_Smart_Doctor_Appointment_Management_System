import React, { useState, useEffect } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { Search, User, LogOut } from "lucide-react";
import { supabase } from "../lib/supabase";
import logo from "../assets/logo.svg";

const Navbar = () => {
  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const [user, setUser] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const searchItems = [
    { name: "Cardiologist", path: "/doctor" },
    { name: "Neurologist", path: "/doctor" },
    { name: "Dermatologist", path: "/doctor" },
    { name: "Negombo Branch", path: "/ourbranches" },
    { name: "Colombo Branch", path: "/ourbranches" },
    { name: "Kandy Branch", path: "/ourbranches" },
    { name: "Dr. Sithija Himantha", path: "/doctor" },
    { name: "Dr. Nisha Talagala", path: "/doctor" },
  ];

  useEffect(() => {
    const getSession = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      setUser(session?.user || null);
    };

    getSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();

    setUser(null);
    setMenuOpen(false);
    navigate("/");
  };

  const filteredResults = searchItems.filter((item) =>
    item.name.toLowerCase().includes(search.toLowerCase())
  );

  const role = user?.user_metadata?.role || "";

  return (
    <div className="flex items-center justify-between text-sm py-4 mb-5 border-b border-gray-300 mx-auto w-full px-4">
      {/* Logo */}
      <img
        src={logo}
        alt="logo"
        className="w-44 cursor-pointer"
        onClick={() => {
          navigate("/");
          setSearch("");
        }}
      />

      {/* Navigation */}
      <ul className="flex gap-6 font-medium">
        <NavLink to="/">HOME</NavLink>
        <NavLink to="/about">ABOUT</NavLink>
        <NavLink to="/doctor">ALL DOCTORS</NavLink>
        <NavLink to="/ourbranches">OUR BRANCHES</NavLink>
        <NavLink to="/contact">CONTACT</NavLink>
      </ul>

      {/* Right Side */}
      <div className="flex items-center gap-4">
        {/* Search */}
        <div className="relative">
          <div className="flex items-center bg-gray-100 px-4 py-2 rounded-full w-[260px]">
            <Search className="text-gray-500 mr-2" size={18} />

            <input
              type="text"
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-transparent outline-none w-full"
            />
          </div>

          {search.length > 0 && (
            <div className="absolute top-14 left-0 w-full bg-white shadow-xl rounded-2xl p-2 z-50">
              {filteredResults.length > 0 ? (
                filteredResults.map((item, index) => (
                  <div
                    key={index}
                    onClick={() => {
                      navigate(item.path);
                      setSearch("");
                    }}
                    className="p-2 hover:bg-gray-100 rounded-lg cursor-pointer"
                  >
                    {item.name}
                  </div>
                ))
              ) : (
                <p className="p-2 text-gray-500">No Results Found</p>
              )}
            </div>
          )}
        </div>

        {/* User Section */}
        {user ? (
          <div className="relative">
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="w-11 h-11 rounded-full bg-blue-600 text-white flex items-center justify-center hover:bg-blue-700 transition"
            >
              <User size={20} />
            </button>

            {menuOpen && (
              <div className="absolute right-0 top-14 w-60 bg-white shadow-2xl rounded-xl py-2 z-50 border">
                <div className="px-4 py-3 border-b">
                  <p className="font-semibold truncate">
                    {user.user_metadata?.full_name || "User"}
                  </p>

                  <p className="text-xs text-gray-500 truncate">
                    {user.email}
                  </p>
                </div>

                {/* Patient */}
                {role === "patient" && (
                  <>
                    <button
                      onClick={() => {
                        navigate("/MyProfile");
                        setMenuOpen(false);
                      }}
                      className="w-full text-left px-4 py-3 hover:bg-gray-100"
                    >
                      My Profile
                    </button>

                    <button
                      onClick={() => {
                        navigate("/MyAppointment");
                        setMenuOpen(false);
                      }}
                      className="w-full text-left px-4 py-3 hover:bg-gray-100"
                    >
                      My Appointments
                    </button>
                  </>
                )}

                {/* Doctor */}
                {role === "doctor" && (
                  <>
                    <button
                      onClick={() => {
                        navigate("/DoctorProfile");
                        setMenuOpen(false);
                      }}
                      className="w-full text-left px-4 py-3 hover:bg-gray-100"
                    >
                      My Profile
                    </button>

                    <button
                      onClick={() => {
                        navigate("/doctor");
                        setMenuOpen(false);
                      }}
                      className="w-full text-left px-4 py-3 hover:bg-gray-100"
                    >
                      Doctor Dashboard
                    </button>
                  </>
                )}

                {/* Admin */}
                {role === "admin" && (
                  <>
                    <button
                      onClick={() => {
                        navigate("/AdminProfile");
                        setMenuOpen(false);
                      }}
                      className="w-full text-left px-4 py-3 hover:bg-gray-100"
                    >
                      My Profile
                    </button>

                    <button
                      onClick={() => {
                        navigate("/admin/Dashboard");
                        setMenuOpen(false);
                      }}
                      className="w-full text-left px-4 py-3 hover:bg-gray-100"
                    >
                      Admin Dashboard
                    </button>
                  </>
                )}

                <button
                  onClick={handleLogout}
                  className="w-full text-left px-4 py-3 hover:bg-red-50 text-red-600 flex items-center gap-2"
                >
                  <LogOut size={18} />
                  Logout
                </button>
              </div>
            )}
          </div>
        ) : (
          <button
            className="bg-blue-500 hover:bg-blue-700 text-white font-medium py-2 px-6 rounded-full transition-all duration-200"
            onClick={() => navigate("/login")}
          >
            LOGIN
          </button>
        )}
      </div>
    </div>
  );
};

export default Navbar;