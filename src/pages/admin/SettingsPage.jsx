// src/pages/admin/SettingsPage.jsx
import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Settings, Bell, Moon, Shield, Save, Check, Info, Mail } from "lucide-react";
import Sidebar from "../../components/admin/Sidebar";

const STORAGE_KEY = "priscripto_admin_prefs";

const DEFAULT_PREFS = {
  darkMode: false,
  emailAlerts: true,
  smsAlerts: false,
  twoFactor: true,
  sessionTimeout: true,
  newAppointmentEmails: true,
  cancellationEmails: true,
  contactMessageEmails: true,
  dailySummaryEmails: false,
  emailRecipients: "",
};

const SETTINGS = [
  {
    group: "Appearance",
    items: [
      { key: "darkMode", label: "Dark Mode", desc: "Switch to a dark theme for the admin panel", Icon: Moon, color: "text-violet-600 bg-violet-100" },
    ],
  },
  {
    group: "Notifications",
    items: [
      { key: "emailAlerts", label: "Email Alerts", desc: "Receive email notifications for new appointments", Icon: Bell, color: "text-blue-600 bg-blue-100" },
      { key: "newAppointmentEmails", label: "New Appointment Emails", desc: "Send an email when a patient books an appointment", Icon: Mail, color: "text-cyan-600 bg-cyan-100" },
      { key: "cancellationEmails", label: "Cancellation Emails", desc: "Send an email when an appointment is cancelled", Icon: Mail, color: "text-rose-600 bg-rose-100" },
      { key: "contactMessageEmails", label: "Contact Form Emails", desc: "Notify admins when a visitor sends a contact message", Icon: Mail, color: "text-indigo-600 bg-indigo-100" },
      { key: "dailySummaryEmails", label: "Daily Summary Email", desc: "Send a daily appointment summary to admins", Icon: Mail, color: "text-teal-600 bg-teal-100" },
      { key: "smsAlerts", label: "SMS Notifications", desc: "Get SMS reminders for upcoming appointments", Icon: Bell, color: "text-emerald-600 bg-emerald-100" },
    ],
  },
  {
    group: "Security",
    items: [
      { key: "twoFactor", label: "Two-Factor Auth", desc: "Add an extra layer of security to your account", Icon: Shield, color: "text-amber-600 bg-amber-100" },
      { key: "sessionTimeout", label: "Auto Session Timeout", desc: "Automatically log out after 30 minutes of inactivity", Icon: Shield, color: "text-red-600 bg-red-100" },
    ],
  },
];

const SettingsPage = () => {
  const [prefs, setPrefs] = useState(() => {
    try {
      const local = localStorage.getItem(STORAGE_KEY);
      return local ? { ...DEFAULT_PREFS, ...JSON.parse(local) } : DEFAULT_PREFS;
    } catch {
      return DEFAULT_PREFS;
    }
  });
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  const recipientList = useMemo(
    () => prefs.emailRecipients.split(",").map((email) => email.trim()).filter(Boolean),
    [prefs.emailRecipients]
  );

  const hasInvalidRecipients = recipientList.some(
    (email) => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  );

  useEffect(() => {
    document.documentElement.classList.toggle("priscripto-dark", Boolean(prefs.darkMode));
  }, [prefs.darkMode]);

  const toggle = (key) => setPrefs(p => ({ ...p, [key]: !p[key] }));

  const handleRecipientChange = (event) => {
    setPrefs((p) => ({ ...p, emailRecipients: event.target.value }));
    setError("");
  };

  const handleSave = () => {
    if (prefs.emailAlerts && hasInvalidRecipients) {
      setError("Please enter valid email addresses separated by commas.");
      return;
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    window.dispatchEvent(new Event("priscripto:prefs-updated"));
    setError("");
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="settings-page flex min-h-screen bg-gray-50 transition-colors">
      <div className="fixed top-0 left-0 h-screen w-64 z-50"><Sidebar /></div>

      <div className="ml-64 flex-1 p-6 lg:p-8">

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-2">
              <Settings className="text-blue-600" size={28} /> System Settings
            </h1>
            <p className="text-gray-500 mt-1 text-sm">Configure your admin panel preferences</p>
          </div>
          <motion.button onClick={handleSave} whileTap={{ scale: 0.97 }}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold shadow-sm transition-all ${saved ? "bg-emerald-500 text-white" : "bg-blue-600 hover:bg-blue-700 text-white"
              }`}>
            {saved ? <><Check size={16} /> Saved!</> : <><Save size={16} /> Save Changes</>}
          </motion.button>
        </div>

        {/* Info banner */}
       {/* <div className="flex items-start gap-3 bg-blue-50 border border-blue-100 rounded-2xl px-5 py-4 mb-8 text-sm text-blue-700">
          <Info size={16} className="flex-shrink-0 mt-0.5" />
           <p>Settings are persisted locally in your browser storage. Full profile syncing requires backend table integration.</p> 
        </div>*/}

        {error && (
          <div className="bg-red-50 border border-red-100 rounded-2xl px-5 py-3 mb-6 text-sm font-medium text-red-600">
            {error}
          </div>
        )}

        {/* Setting groups */}
        <div className="space-y-6">
          {SETTINGS.map(({ group, items }) => (
            <div key={group}>
              <h2 className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-3 px-1">{group}</h2>
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm divide-y divide-gray-50 overflow-hidden">
                {items.map(({ key, label, desc, Icon, color }, idx) => (
                  <motion.div key={key}
                    initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.04 }}
                    className="flex items-center gap-4 px-5 py-4 hover:bg-gray-50 transition-colors cursor-pointer"
                    onClick={() => toggle(key)}>
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${color}`}>
                      <Icon size={18} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-800">{label}</p>
                      <p className="text-xs text-gray-400 mt-0.5">{desc}</p>
                    </div>
                    {/* Toggle switch */}
                    <button onClick={e => { e.stopPropagation(); toggle(key); }}
                      className={`relative w-12 h-6 rounded-full transition-all flex-shrink-0 ${prefs[key] ? "bg-blue-600" : "bg-gray-200"}`}>
                      <span className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${prefs[key] ? "translate-x-6" : "translate-x-0"}`} />
                    </button>
                  </motion.div>
                ))}
              </div>

              {group === "Notifications" && (
                <div className="mt-4 bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                  <label htmlFor="emailRecipients" className="block text-xs font-semibold uppercase tracking-widest text-gray-400 mb-2">
                    Email Recipients
                  </label>
                  <input
                    id="emailRecipients"
                    type="text"
                    value={prefs.emailRecipients}
                    onChange={handleRecipientChange}
                    placeholder="admin@example.com, manager@example.com"
                    disabled={!prefs.emailAlerts}
                    className={`w-full rounded-xl border px-4 py-3 text-sm outline-none transition-colors ${
                      hasInvalidRecipients
                        ? "border-red-300 bg-red-50 text-red-700"
                        : "border-gray-200 bg-white text-gray-700 focus:border-blue-400"
                    } disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-400`}
                  />
                  <p className="mt-2 text-xs text-gray-400">
                    Leave empty to use the default Supabase/auth email address. Use commas for multiple recipients.
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
