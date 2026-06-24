// src/components/admin/Layout.jsx
import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Bell, User, ChevronDown } from "lucide-react";
import Sidebar from "./Sidebar";
import { supabase } from "../../lib/supabase";

function Layout({ children }) {
  const [adminName, setAdminName] = useState("Admin");
  const [adminRole, setAdminRole] = useState("admin");
  const [initials,  setInitials]  = useState("A");
  const [imgUrl,    setImgUrl]    = useState(null);

  useEffect(() => {
    const fetchAdmin = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const { data } = await supabase
          .from("admin")
          .select("full_name, role, profile_image")
          .eq("auth_id", user.id)
          .single();

        const name = data?.full_name || user.user_metadata?.full_name || "Admin";
        const role = data?.role      || user.user_metadata?.role       || "admin";

        setAdminName(name);
        setAdminRole(role);
        setInitials(name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2));
        if (data?.profile_image) setImgUrl(data.profile_image);
      } catch { /* silent */ }
    };
    fetchAdmin();
  }, []);

  return (
    <div className="flex bg-gray-50 min-h-screen">

      {/* Sidebar */}
      <div className="fixed h-screen z-50">
        <Sidebar />
      </div>

      {/* Main */}
      <motion.div className="flex-1 ml-64"
        initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}>

        {/* Top Header */}
        <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-gray-100 px-8 py-4 flex items-center justify-between shadow-sm">
          {/* Left: greeting */}
          <div>
            <h2 className="text-lg font-bold text-gray-800">Admin Panel</h2>
            <p className="text-xs text-gray-400">Priscripto Management System</p>
          </div>

          {/* Right: admin info */}
          <div className="flex items-center gap-4">
            {/* Notification bell */}
            <button className="relative w-9 h-9 bg-gray-100 hover:bg-gray-200 rounded-xl flex items-center justify-center text-gray-500 transition-colors">
              <Bell size={16} />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-blue-500 rounded-full" />
            </button>

            {/* Admin avatar */}
            <div className="flex items-center gap-2.5 cursor-pointer group">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-sm font-bold overflow-hidden">
                {imgUrl
                  ? <img src={imgUrl} alt={adminName} className="w-full h-full object-cover" />
                  : initials
                }
              </div>
              <div className="hidden sm:block">
                <p className="text-sm font-semibold text-gray-800 leading-tight">{adminName}</p>
                <p className="text-xs text-gray-400 capitalize">{adminRole}</p>
              </div>
              <ChevronDown size={14} className="text-gray-400 hidden sm:block group-hover:text-gray-600 transition-colors" />
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="p-8">
          {children}
        </main>
      </motion.div>
    </div>
  );
}

export default Layout;