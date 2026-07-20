import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Bell, ChevronDown, Settings, UserCircle, LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";
import Sidebar from "./Sidebar";
import { supabase } from "../../lib/supabase";
import BackButton from "../BackButton";

function Layout({ children }) {
  const navigate = useNavigate();
  const [adminName, setAdminName] = useState("Admin");
  const [adminRole, setAdminRole] = useState("admin");
  const [initials, setInitials] = useState("A");
  const [imgUrl, setImgUrl] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    let isMounted = true;

    const fetchAdmin = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user || !isMounted) return;

        const { data, error } = await supabase
          .from("admin")
          .select("full_name, role, profile_image")
          .eq("auth_id", user.id)
          .maybeSingle();

        if (error) {
          console.error("Error fetching admin data:", error);
        }

        if (!isMounted) return;

        const name = data?.full_name || user.user_metadata?.full_name || "Admin";
        const role = data?.role || user.user_metadata?.role || "admin";

        setAdminName(name);
        setAdminRole(role);
        
        const computedInitials = name
          .split(" ")
          .filter(Boolean)
          .map((w) => w[0])
          .join("")
          .toUpperCase()
          .slice(0, 2);
        setInitials(computedInitials || "A");

        if (data?.profile_image) setImgUrl(data.profile_image);
      } catch (err) {
        console.error("Failed to fetch admin profile:", err);
      }
    };

    fetchAdmin();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    const onClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
      navigate("/login");
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  return (
    <div className="flex bg-gray-50 min-h-screen">
      <div className="fixed h-screen z-50">
        <Sidebar />
      </div>

      <motion.div
        className="flex-1 ml-64"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
      >
        <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-gray-100 px-8 py-4 flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-4">
            <BackButton title="Home" fallbackRoute="/" />
            <div>
              <h2 className="text-lg font-bold text-gray-800">Admin Panel</h2>
              <p className="text-xs text-gray-400">Priscripto Management System</p>
            </div>
          </div>

          <div className="flex items-center gap-4" ref={menuRef}>
            <button className="relative w-9 h-9 bg-gray-100 hover:bg-gray-200 rounded-xl flex items-center justify-center text-gray-500 transition-colors">
              <Bell size={16} />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-blue-500 rounded-full" />
            </button>

            <div className="relative">
              <button
                onClick={() => setMenuOpen((prev) => !prev)}
                className="flex items-center gap-2 cursor-pointer group"
              >
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-sm font-bold overflow-hidden">
                  {imgUrl ? (
                    <img src={imgUrl} alt={adminName} className="w-full h-full object-cover" />
                  ) : (
                    initials
                  )}
                </div>
                <div className="hidden sm:block text-left">
                  <p className="text-sm font-semibold text-gray-800 leading-tight">{adminName}</p>
                  <p className="text-xs text-gray-400 capitalize">{adminRole}</p>
                </div>
                <ChevronDown size={14} className="text-gray-400 hidden sm:block group-hover:text-gray-600 transition-colors" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 top-12 w-56 bg-white shadow-2xl rounded-2xl py-2 z-50 border border-gray-100">
                  <button
                    onClick={() => { navigate("/admin/AdminProfile"); setMenuOpen(false); }}
                    className="w-full text-left px-4 py-2.5 text-sm hover:bg-gray-50 flex items-center gap-2"
                  >
                    <UserCircle size={16} className="text-gray-400" /> View Profile
                  </button>
                  <button
                    onClick={() => { navigate("/admin/SettingsPage"); setMenuOpen(false); }}
                    className="w-full text-left px-4 py-2.5 text-sm hover:bg-gray-50 flex items-center gap-2"
                  >
                    <Settings size={16} className="text-gray-400" /> Settings
                  </button>
                  <div className="border-t border-gray-100 mt-1 pt-1">
                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-2.5 text-sm hover:bg-red-50 text-red-600 flex items-center gap-2"
                    >
                      <LogOut size={16} /> Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="p-8">{children}</main>
      </motion.div>
    </div>
  );
}

export default Layout;

