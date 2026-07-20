import React, { useEffect, useState, useRef, useCallback } from "react";
import { NavLink, useNavigate, useLocation } from "react-router-dom";
import {
  Search, User, LogOut, Menu, X, Home, Stethoscope,
  Building2, Phone, Info, ChevronRight, LayoutDashboard,
  Calendar, UserCircle, ArrowLeft,
} from "lucide-react";
import { supabase } from "../lib/supabase";
import logo from "../assets/logo.svg";

/* ─── helpers ──────────────────────────────────────────────── */
const getLikePattern = (kw) => `%${kw.replace(/[\\%_]/g, "\\$&")}%`;

const getProfilePublicUrl = (path) => {
  if (!path) return null;
  if (path.startsWith("http")) return path;
  const { data } = supabase.storage.from("profile-pictures").getPublicUrl(path);
  return data?.publicUrl ?? null;
};

/* ─── bottom-nav items (mobile) ────────────────────────────── */
const NAV_ITEMS = [
  { to: "/",            label: "Home",     Icon: Home },
  { to: "/doctor",      label: "Doctors",  Icon: Stethoscope },
  { to: "/ourbranches", label: "Branches", Icon: Building2 },
  { to: "/contact",     label: "Contact",  Icon: Phone },
];

/* ═══════════════════════════════════════════════════════════ */
const Navbar = () => {
  const navigate  = useNavigate();
  const location  = useLocation();

  /* search */
  const [search,        setSearch]        = useState("");
  const [searchResults, setSearchResults] = useState({ doctors: [], branches: [], services: [] });
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError,   setSearchError]   = useState(null);
  const [searchOpen,    setSearchOpen]    = useState(false);   // mobile search overlay
  const searchCacheRef    = useRef({});
  const searchRequestIdRef = useRef(0);
  const searchInputRef    = useRef(null);

  /* auth / profile */
  const [user,       setUser]       = useState(null);
  const [menuOpen,   setMenuOpen]   = useState(false);   // desktop dropdown
  const [drawerOpen, setDrawerOpen] = useState(false);   // mobile drawer
  const [profile,    setProfile]    = useState({ profile_image: null, full_name: "", role: "" });
  const [profileUrl, setProfileUrl] = useState(null);

  /* ── fetch search ─────────────────────────────────────────── */
  const fetchSearchResults = useCallback(async (keyword) => {
    const normalized = keyword.toLowerCase();
    if (!keyword) {
      setSearchResults({ doctors: [], branches: [], services: [] });
      setSearchLoading(false);
      setSearchError(null);
      return;
    }
    if (searchCacheRef.current[normalized]) {
      setSearchResults(searchCacheRef.current[normalized]);
      setSearchError(null);
      setSearchLoading(false);
      return;
    }
    setSearchLoading(true);
    setSearchError(null);
    const pattern   = getLikePattern(keyword);
    const requestId = ++searchRequestIdRef.current;

    try {
      const [doctorsResult, branchesResult, servicesResult] = await Promise.allSettled([
        supabase.from("doctors").select("id,full_name,specialization")
          .or(`full_name.ilike.${pattern},specialization.ilike.${pattern}`),
        supabase.from("branches").select("id,branch_name,city,address")
          .or(`branch_name.ilike.${pattern},city.ilike.${pattern},address.ilike.${pattern}`),
        supabase.from("specialization").select("id,specialization_name")
          .or(`specialization_name.ilike.${pattern}`),
      ]);

      if (requestId !== searchRequestIdRef.current) return;

      const ok = (r) => r.status === "fulfilled" && !r.value.error;
      const doctors  = ok(doctorsResult)  ? (doctorsResult.value.data  || []).map(i => ({ id: i.id, name: i.full_name, specialization: i.specialization })) : [];
      const branches = ok(branchesResult) ? (branchesResult.value.data || []).map(i => ({ id: i.id, name: i.branch_name, location: i.city || i.address || "" })) : [];
      const services = ok(servicesResult) ? (servicesResult.value.data || []).map(i => ({ id: i.id, name: i.specialization_name })) : [];
      const results  = { doctors, branches, services };

      if (ok(doctorsResult) || ok(branchesResult) || ok(servicesResult)) {
        searchCacheRef.current[normalized] = results;
        setSearchError(null);
      } else {
        setSearchError("Unable to fetch results. Please try again.");
      }
      setSearchResults(results);
    } catch {
      if (requestId !== searchRequestIdRef.current) return;
      setSearchError("Unable to fetch results. Please try again.");
      setSearchResults({ doctors: [], branches: [], services: [] });
    } finally {
      if (requestId === searchRequestIdRef.current) setSearchLoading(false);
    }
  }, []);

  /* ── fetch profile ────────────────────────────────────────── */
  const fetchProfile = useCallback(async (u) => {
    if (!u?.id) {
      setProfile({ profile_image: null, full_name: "", role: "" });
      setProfileUrl(null);
      return;
    }
    try {
      const { data, error } = await supabase
        .from("admin").select("profile_image,full_name,role")
        .eq("auth_id", u.id).maybeSingle();
      if (error || !data) {
        setProfile({ profile_image: null, full_name: u.user_metadata?.full_name || "", role: u.user_metadata?.role || "" });
        setProfileUrl(null);
        return;
      }
      setProfile({ profile_image: data.profile_image || null, full_name: data.full_name || u.user_metadata?.full_name || "", role: data.role || u.user_metadata?.role || "" });
      setProfileUrl(getProfilePublicUrl(data.profile_image));
    } catch {
      setProfile({ profile_image: null, full_name: u.user_metadata?.full_name || "", role: u.user_metadata?.role || "" });
      setProfileUrl(null);
    }
  }, []);

  /* ── auth listener ────────────────────────────────────────── */
  useEffect(() => {
    let sub = null;
    const init = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        const u = session?.user || null;
        setUser(u);
        await fetchProfile(u);
      } catch {
        setUser(null);
      }
    };
    init();
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, session) => {
      const u = session?.user || null;
      setUser(u);
      fetchProfile(u);
      setMenuOpen(false);
      setDrawerOpen(false);
    });
    sub = subscription;
    return () => sub?.unsubscribe?.();
  }, [fetchProfile]);

  /* ── realtime profile ─────────────────────────────────────── */
  useEffect(() => {
    if (!user?.id) return;
    const ch = supabase.channel(`profiles-${user.id}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "profiles", filter: `auth_id=eq.${user.id}` }, (payload) => {
        if (payload.eventType === "UPDATE" || payload.eventType === "INSERT") {
          const u = payload.new;
          setProfile({ profile_image: u?.profile_image || null, full_name: u?.full_name || user.user_metadata?.full_name || "", role: u?.role || user.user_metadata?.role || "" });
          setProfileUrl(getProfilePublicUrl(u?.profile_image));
        }
        if (payload.eventType === "DELETE") {
          setProfile({ profile_image: null, full_name: user.user_metadata?.full_name || "", role: user.user_metadata?.role || "" });
          setProfileUrl(null);
        }
      }).subscribe();
    return () => ch?.unsubscribe?.();
  }, [user]);

  /* ── search debounce ──────────────────────────────────────── */
  useEffect(() => {
    const id = setTimeout(() => {
      const t = search.trim();
      if (t) fetchSearchResults(t);
      else { setSearchResults({ doctors: [], branches: [], services: [] }); setSearchError(null); setSearchLoading(false); }
    }, 350);
    return () => clearTimeout(id);
  }, [search, fetchSearchResults]);

  /* ── focus search input when overlay opens ────────────────── */
  useEffect(() => {
    if (searchOpen) setTimeout(() => searchInputRef.current?.focus(), 80);
  }, [searchOpen]);

  /* ── close overlays on route change ──────────────────────── */
  useEffect(() => {
    setDrawerOpen(false);
    setMenuOpen(false);
    setSearchOpen(false);
    setSearch("");
  }, [location.pathname]);

  /* ── logout ───────────────────────────────────────────────── */
  const handleLogout = async () => {
    try { await supabase.auth.signOut(); } catch {}
    setUser(null);
    setProfile({ profile_image: null, full_name: "", role: "" });
    setProfileUrl(null);
    setMenuOpen(false);
    setDrawerOpen(false);
    navigate("/");
  };

  const hasSearchResults = searchResults.doctors.length > 0 || searchResults.branches.length > 0 || searchResults.services.length > 0;
  const role        = profile.role || user?.user_metadata?.role || "";
  const displayName = profile.full_name || user?.user_metadata?.full_name || "User";

  /* ── avatar ───────────────────────────────────────────────── */
  const Avatar = ({ size = 9 }) => (
    <div className={`w-${size} h-${size} rounded-full bg-blue-600 text-white flex items-center justify-center overflow-hidden flex-shrink-0`}>
      {profileUrl
        ? <img src={profileUrl} alt={displayName} className="w-full h-full object-cover" />
        : <User size={size === 9 ? 18 : 22} />}
    </div>
  );

  /* ── search result list ───────────────────────────────────── */
  const SearchResultList = () => (
    <div className="mt-2">
      {searchLoading ? (
        <div className="flex items-center gap-2 p-3 text-gray-400">
          <div className="w-4 h-4 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
          <span className="text-sm">Searching…</span>
        </div>
      ) : searchError ? (
        <p className="p-3 text-sm text-red-500">{searchError}</p>
      ) : hasSearchResults ? (
        <div className="space-y-3">
          {[
            { key: "doctors",  label: "Doctors",  items: searchResults.doctors,
              onClick: (d) => { navigate(d.specialization ? `/doctor/${encodeURIComponent(d.specialization)}` : "/doctor"); setSearch(""); setSearchOpen(false); },
              sub: (d) => d.specialization },
            { key: "branches", label: "Branches", items: searchResults.branches,
              onClick: () => { navigate("/ourbranches"); setSearch(""); setSearchOpen(false); },
              sub: (b) => b.location },
            { key: "services", label: "Services", items: searchResults.services,
              onClick: () => { navigate("/doctor"); setSearch(""); setSearchOpen(false); },
              sub: () => null },
          ].filter(g => g.items.length > 0).map(group => (
            <div key={group.key}>
              <p className="px-3 text-xs font-semibold uppercase tracking-widest text-gray-400 mb-1">{group.label}</p>
              <div className="rounded-xl overflow-hidden border border-gray-100">
                {group.items.map(item => (
                  <button key={item.id} onClick={() => group.onClick(item)}
                    className="w-full text-left px-3 py-2.5 hover:bg-blue-50 active:bg-blue-100 transition-colors flex items-center justify-between gap-2 border-b border-gray-50 last:border-0">
                    <div>
                      <p className="text-sm font-medium text-gray-800">{item.name}</p>
                      {group.sub(item) && <p className="text-xs text-gray-400">{group.sub(item)}</p>}
                    </div>
                    <ChevronRight size={14} className="text-gray-300 flex-shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : search.trim().length > 0 ? (
        <p className="p-3 text-sm text-gray-400">No results for "{search}"</p>
      ) : null}
    </div>
  );

  /* ════════════════════════════════════════════════════════════
     RENDER
  ════════════════════════════════════════════════════════════ */
  return (
    <>
      {/* ── DESKTOP NAVBAR (md+) ─────────────────────────────── */}
      <nav className="hidden md:flex items-center justify-between py-3 px-6 border-b border-gray-200 bg-white sticky top-0 z-40 shadow-sm">
        {/* Logo */}
        <img src={logo} alt="logo" className="w-36 cursor-pointer" onClick={() => navigate("/")} />

        {/* Links */}
        <ul className="flex items-center gap-6 text-sm font-medium text-gray-600">
          {[
            { to: "/",            label: "Home" },
            { to: "/about",       label: "About" },
            { to: "/doctor",      label: "All Doctors" },
            { to: "/ourbranches", label: "Our Branches" },
            { to: "/contact",     label: "Contact" },
          ].map(({ to, label }) => (
            <NavLink key={to} to={to}
              className={({ isActive }) => `hover:text-blue-600 transition-colors pb-0.5 ${isActive ? "text-blue-600 border-b-2 border-blue-600" : ""}`}>
              {label}
            </NavLink>
          ))}
        </ul>

        {/* Right: search + user */}
        <div className="flex items-center gap-3">
          {/* Search */}
          <div className="relative">
            <div className="flex items-center bg-gray-100 px-3 py-2 rounded-full w-56">
              <Search className="text-gray-400 mr-2 flex-shrink-0" size={16} />
              <input type="text" placeholder="Search doctors, branches…"
                value={search} onChange={e => setSearch(e.target.value)}
                className="bg-transparent outline-none w-full text-sm" />
              {search && (
                <button onClick={() => setSearch("")} className="text-gray-400 hover:text-gray-600 ml-1">
                  <X size={14} />
                </button>
              )}
            </div>
            {search.length > 0 && (
              <div className="absolute top-12 left-0 w-80 bg-white shadow-2xl rounded-2xl p-3 z-50 border border-gray-100 max-h-96 overflow-y-auto">
                <SearchResultList />
              </div>
            )}
          </div>

          {/* User */}
          {user ? (
            <div className="relative">
              <button onClick={() => setMenuOpen(o => !o)}
                className="flex items-center gap-2 rounded-full hover:bg-gray-50 p-1 pr-3 transition-colors border border-gray-200">
                <Avatar size={8} />
                <span className="text-sm font-medium text-gray-700 max-w-[100px] truncate">{displayName}</span>
              </button>
              {menuOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} />
                  <div className="absolute right-0 top-12 w-56 bg-white shadow-2xl rounded-2xl py-2 z-50 border border-gray-100">
                    <div className="px-4 py-3 border-b border-gray-100">
                      <p className="font-semibold text-sm truncate">{displayName}</p>
                      <p className="text-xs text-gray-400 truncate">{user.email}</p>
                      {role && <span className="inline-block mt-1 text-xs bg-blue-50 text-blue-600 font-medium px-2 py-0.5 rounded-full capitalize">{role}</span>}
                    </div>
                    {role === "patient" && (
                      <>
                        <button onClick={() => { navigate("/MyProfile"); setMenuOpen(false); }}
                          className="w-full text-left px-4 py-2.5 text-sm hover:bg-gray-50 flex items-center gap-2">
                          <UserCircle size={16} className="text-gray-400" /> My Profile
                        </button>
                        <button onClick={() => { navigate("/MyAppointment"); setMenuOpen(false); }}
                          className="w-full text-left px-4 py-2.5 text-sm hover:bg-gray-50 flex items-center gap-2">
                          <Calendar size={16} className="text-gray-400" /> My Appointments
                        </button>
                      </>
                    )}
                    {(role === "doctor" || role === "admin") && (
                      <>
                        <button onClick={() => { navigate(role === "admin" ? "/admin/AdminProfile" : "/DoctorProfile"); setMenuOpen(false); }}
                          className="w-full text-left px-4 py-2.5 text-sm hover:bg-gray-50 flex items-center gap-2">
                          <LayoutDashboard size={16} className="text-gray-400" /> {role === "admin" ? "View Profile" : "My Profile"}
                        </button>

                        <button onClick={() => { navigate(role === "admin" ? "/admin/Dashboard" : "/DoctorProfile"); setMenuOpen(false); }}
                          className="w-full text-left px-4 py-2.5 text-sm hover:bg-gray-50 flex items-center gap-2">
                          <LayoutDashboard size={16} className="text-gray-400" /> Dashboard
                        </button>

                        {role === "admin" && (
                          <button onClick={() => { navigate("/admin/SettingsPage"); setMenuOpen(false); }}
                            className="w-full text-left px-4 py-2.5 text-sm hover:bg-gray-50 flex items-center gap-2">
                            <LayoutDashboard size={16} className="text-gray-400" /> Settings
                          </button>
                        )}
                      </>
                    )}
                    <div className="border-t border-gray-100 mt-1 pt-1">
                      <button onClick={handleLogout}
                        className="w-full text-left px-4 py-2.5 text-sm hover:bg-red-50 text-red-600 flex items-center gap-2">
                        <LogOut size={16} /> Logout
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          ) : (
            <button onClick={() => navigate("/login")}
              className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium py-2 px-5 rounded-full transition-colors">
              Login
            </button>
          )}
        </div>
      </nav>

      {/* ── MOBILE TOP BAR ───────────────────────────────────── */}
      <header className="md:hidden flex items-center justify-between px-4 py-3 bg-white border-b border-gray-200 sticky top-0 z-40 shadow-sm">
        <button onClick={() => setDrawerOpen(true)}
          className="w-9 h-9 flex items-center justify-center rounded-xl bg-gray-100 active:bg-gray-200">
          <Menu size={20} className="text-gray-700" />
        </button>

        <img src={logo} alt="logo" className="h-8 cursor-pointer" onClick={() => navigate("/")} />

        <button onClick={() => setSearchOpen(true)}
          className="w-9 h-9 flex items-center justify-center rounded-xl bg-gray-100 active:bg-gray-200">
          <Search size={18} className="text-gray-700" />
        </button>
      </header>

      {/* ── MOBILE SEARCH OVERLAY ────────────────────────────── */}
      {searchOpen && (
        <div className="md:hidden fixed inset-0 z-50 bg-white flex flex-col">
          {/* search bar */}
          <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-100">
            <button onClick={() => { setSearchOpen(false); setSearch(""); }}
              className="w-9 h-9 flex items-center justify-center rounded-xl bg-gray-100">
              <ArrowLeft size={18} className="text-gray-700" />
            </button>
            <div className="flex-1 flex items-center bg-gray-100 px-3 py-2.5 rounded-xl gap-2">
              <Search size={16} className="text-gray-400 flex-shrink-0" />
              <input ref={searchInputRef} type="text" placeholder="Search doctors, branches, services…"
                value={search} onChange={e => setSearch(e.target.value)}
                className="bg-transparent outline-none flex-1 text-sm" />
              {search && (
                <button onClick={() => setSearch("")}><X size={14} className="text-gray-400" /></button>
              )}
            </div>
          </div>
          {/* results */}
          <div className="flex-1 overflow-y-auto px-4 py-2">
            <SearchResultList />
          </div>
        </div>
      )}

      {/* ── MOBILE DRAWER ────────────────────────────────────── */}
      {/* backdrop */}
      <div
        className={`md:hidden fixed inset-0 z-50 transition-opacity duration-300 ${drawerOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`}
        style={{ background: "rgba(0,0,0,0.4)" }}
        onClick={() => setDrawerOpen(false)}
      />
      {/* panel */}
      <aside
        className={`md:hidden fixed top-0 left-0 h-full w-72 bg-white z-50 shadow-2xl flex flex-col transition-transform duration-300 ease-out ${drawerOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        {/* header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <img src={logo} alt="logo" className="h-8" />
          <button onClick={() => setDrawerOpen(false)}
            className="w-8 h-8 flex items-center justify-center rounded-lg bg-gray-100">
            <X size={16} className="text-gray-600" />
          </button>
        </div>

        {/* user card */}
        {user ? (
          <div className="mx-4 mt-4 p-3 bg-blue-50 rounded-2xl flex items-center gap-3">
            <Avatar size={11} />
            <div className="min-w-0">
              <p className="font-semibold text-sm text-gray-800 truncate">{displayName}</p>
              <p className="text-xs text-gray-500 truncate">{user.email}</p>
              {role && <span className="text-xs text-blue-600 font-medium capitalize">{role}</span>}
            </div>
          </div>
        ) : (
          <div className="mx-4 mt-4">
            <button onClick={() => navigate("/login")}
              className="w-full bg-blue-600 text-white font-medium py-3 rounded-xl text-sm active:bg-blue-700 transition-colors">
              Login to your account
            </button>
          </div>
        )}

        {/* nav links */}
        <nav className="flex-1 overflow-y-auto px-4 mt-4">
          <p className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-2 px-1">Menu</p>
          {[
            { to: "/",            label: "Home",        Icon: Home },
            { to: "/about",       label: "About Us",    Icon: Info },
            { to: "/doctor",      label: "All Doctors", Icon: Stethoscope },
            { to: "/ourbranches", label: "Our Branches",Icon: Building2 },
            { to: "/contact",     label: "Contact",     Icon: Phone },
          ].map(({ to, label, Icon }) => (
            <NavLink key={to} to={to} onClick={() => setDrawerOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-3 rounded-xl mb-0.5 transition-colors text-sm font-medium ${isActive ? "bg-blue-600 text-white" : "text-gray-700 hover:bg-gray-100 active:bg-gray-100"}`
              }>
              <Icon size={18} />
              {label}
            </NavLink>
          ))}

          {/* role-specific links */}
          {user && (
            <>
              <p className="text-xs font-semibold uppercase tracking-widest text-gray-400 mt-4 mb-2 px-1">Account</p>
              {role === "patient" && (
                <>
                  <button onClick={() => navigate("/MyProfile")}
                    className="w-full flex items-center gap-3 px-3 py-3 rounded-xl mb-0.5 text-sm font-medium text-gray-700 hover:bg-gray-100 active:bg-gray-100">
                    <UserCircle size={18} /> My Profile
                  </button>
                  <button onClick={() => navigate("/MyAppointment")}
                    className="w-full flex items-center gap-3 px-3 py-3 rounded-xl mb-0.5 text-sm font-medium text-gray-700 hover:bg-gray-100 active:bg-gray-100">
                    <Calendar size={18} /> My Appointments
                  </button>
                </>
              )}
              {(role === "doctor" || role === "admin") && (
                <button onClick={() => navigate(role === "admin" ? "/admin/Dashboard" : "/DoctorProfile")}
                  className="w-full flex items-center gap-3 px-3 py-3 rounded-xl mb-0.5 text-sm font-medium text-gray-700 hover:bg-gray-100 active:bg-gray-100">
                  <LayoutDashboard size={18} /> Dashboard
                </button>
              )}
            </>
          )}
        </nav>

        {/* logout */}
        {user && (
          <div className="px-4 py-4 border-t border-gray-100">
            <button onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 active:bg-red-100 transition-colors">
              <LogOut size={16} /> Sign Out
            </button>
          </div>
        )}
      </aside>

      {/* ── MOBILE BOTTOM NAV ────────────────────────────────── */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-gray-200 safe-area-inset-bottom">
        <div className="flex items-center">
          {NAV_ITEMS.map(({ to, label, Icon }) => (
            <NavLink key={to} to={to}
              className={({ isActive }) =>
                `flex-1 flex flex-col items-center py-2.5 gap-0.5 transition-colors ${isActive ? "text-blue-600" : "text-gray-400"}`
              }>
              {({ isActive }) => (
                <>
                  <div className={`w-8 h-8 flex items-center justify-center rounded-xl transition-all ${isActive ? "bg-blue-50" : ""}`}>
                    <Icon size={20} />
                  </div>
                  <span className="text-[10px] font-medium">{label}</span>
                </>
              )}
            </NavLink>
          ))}
          {/* 5th slot: user or login */}
          {user ? (
            <button onClick={() => setDrawerOpen(true)}
              className="flex-1 flex flex-col items-center py-2.5 gap-0.5 text-gray-400">
              <div className="w-8 h-8 flex items-center justify-center">
                {profileUrl
                  ? <img src={profileUrl} alt={displayName} className="w-7 h-7 rounded-full object-cover ring-2 ring-blue-200" />
                  : <div className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center"><User size={14} className="text-white" /></div>
                }
              </div>
              <span className="text-[10px] font-medium max-w-[52px] truncate">{displayName.split(" ")[0]}</span>
            </button>
          ) : (
            <button onClick={() => navigate("/login")}
              className="flex-1 flex flex-col items-center py-2.5 gap-0.5 text-gray-400">
              <div className="w-8 h-8 flex items-center justify-center rounded-xl bg-blue-50">
                <User size={20} className="text-blue-600" />
              </div>
              <span className="text-[10px] font-medium text-blue-600">Login</span>
            </button>
          )}
        </div>
      </nav>

      {/* spacer so content doesn't hide behind bottom nav */}
      <div className="md:hidden h-16" />
    </>
  );
};

export default Navbar;
