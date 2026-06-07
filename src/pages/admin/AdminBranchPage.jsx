import React, { useState } from "react";
import Sidebar from "../../components/admin/Sidebar";
import {
  Building2,
  MapPin,
  Users,
  CalendarDays,
  Trash2,
  Pencil,
  Search,
  X,
  Clock3,
} from "lucide-react";

const AdminBranchPage = () => {
  const [branches, setBranches] = useState([
    {
      id: 1,
      name: "Negombo Branch",
      location: "Negombo",
      doctors: [
        {
          id: 1,
          name: "Dr. Sithija Himantha",
          specialty: "Cardiologist",
          date: "2026-05-27",
          time: "9AM - 2PM",
          appointments: [
            { id: 1, patient: "Kamal Perera", status: "confirmed" },
            { id: 2, patient: "Nimal Fernando", status: "pending" },
          ],
        },
        {
          id: 2,
          name: "Dr. Nisha Talagala",
          specialty: "Neurologist",
          date: "2026-05-28",
          time: "10AM - 4PM",
          appointments: [{ id: 3, patient: "Sunil", status: "confirmed" }],
        },
      ],
    },
    {
      id: 2,
      name: "Colombo Branch",
      location: "Colombo",
      doctors: [
        {
          id: 3,
          name: "Dr. Kavindu",
          specialty: "Dentist",
          date: "2026-05-29",
          time: "8AM - 1PM",
          appointments: [{ id: 4, patient: "Kasun", status: "pending" }],
        },
      ],
    },
  ]);

  const [selectedBranch, setSelectedBranch] = useState(null);
  const [search, setSearch] = useState("");

  // DELETE
  const deleteBranch = (id) => {
    setBranches(branches.filter((b) => b.id !== id));
    if (selectedBranch?.id === id) setSelectedBranch(null);
  };

  // UPDATE
  const updateBranch = (id) => {
    const newName = prompt("Enter New Branch Name");
    if (!newName) return;

    setBranches(
      branches.map((b) => (b.id === id ? { ...b, name: newName } : b))
    );
  };

  // SEARCH
  const filtered = branches.filter((b) =>
    b.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 via-white to-cyan-100 flex">

      {/* SIDEBAR FIXED */}
      <div className="fixed top-0 left-0 h-screen w-64 z-50">
        <Sidebar />
      </div>

      {/* MAIN CONTENT */}
      <div className="ml-64 flex-1 p-6">

        {/* HEADER */}
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold text-blue-900">
            Branch Management
          </h1>

          <div className="flex items-center bg-white px-4 py-3 rounded-2xl shadow">
            <Search className="text-gray-400 mr-2" />
            <input
              placeholder="Search branch..."
              className="outline-none"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {/* STATS */}
        <div className="grid md:grid-cols-3 gap-6 mb-10">
          <div className="bg-white p-6 rounded-3xl shadow">
            <Building2 className="text-blue-800 mb-2" />
            <h2 className="text-3xl font-bold">{branches.length}</h2>
            <p>Total Branches</p>
          </div>

          <div className="bg-white p-6 rounded-3xl shadow">
            <Users className="text-green-700 mb-2" />
            <h2 className="text-3xl font-bold">
              {branches.reduce((sum, b) => sum + b.doctors.length, 0)}
            </h2>
            <p>Total Doctors</p>
          </div>

          <div className="bg-white p-6 rounded-3xl shadow">
            <CalendarDays className="text-purple-700 mb-2" />
            <h2 className="text-3xl font-bold">
              {branches.reduce(
                (sum, b) =>
                  sum +
                  b.doctors.reduce(
                    (dSum, d) => dSum + d.appointments.length,
                    0
                  ),
                0
              )}
            </h2>
            <p>Total Appointments</p>
          </div>
        </div>

        {/* BRANCH CARDS */}
        <div className="grid md:grid-cols-2 gap-6">
          {filtered.map((branch) => (
            <div
              key={branch.id}
              className="bg-white p-6 rounded-3xl shadow hover:shadow-xl"
            >
              <h2 className="text-2xl font-bold text-blue-900">
                {branch.name}
              </h2>

              <div className="flex items-center gap-2 text-gray-600 mt-2">
                <MapPin size={16} />
                {branch.location}
              </div>

              <div className="mt-4 text-gray-700">
                Doctors: {branch.doctors.length} <br />
                Appointments:{" "}
                {branch.doctors.reduce(
                  (sum, d) => sum + d.appointments.length,
                  0
                )}
              </div>

              <div className="flex gap-2 mt-4">
                <button
                  onClick={() => setSelectedBranch(branch)}
                  className="flex-1 bg-blue-900 text-white py-2 rounded-xl"
                >
                  View
                </button>

                <button
                  onClick={() => updateBranch(branch.id)}
                  className="bg-yellow-400 p-2 rounded-xl"
                >
                  <Pencil size={18} />
                </button>

                <button
                  onClick={() => deleteBranch(branch.id)}
                  className="bg-red-500 p-2 rounded-xl text-white"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* MODAL */}
        {selectedBranch && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4">
            <div className="bg-white w-[750px] max-h-[90vh] overflow-auto rounded-3xl p-6">

              <div className="flex justify-between mb-4">
                <h2 className="text-2xl font-bold text-blue-900">
                  {selectedBranch.name}
                </h2>

                <button onClick={() => setSelectedBranch(null)}>
                  <X />
                </button>
              </div>

              <p className="text-gray-600 mb-4">
                {selectedBranch.location}
              </p>

              <h3 className="text-xl font-bold mb-3">
                Doctors & Appointments
              </h3>

              <div className="space-y-4">
                {selectedBranch.doctors.map((doc) => (
                  <div key={doc.id} className="bg-blue-50 p-4 rounded-2xl">

                    <h4 className="font-bold text-blue-900">
                      {doc.name}
                    </h4>

                    <p className="text-gray-600">{doc.specialty}</p>

                    <div className="flex items-center gap-2 mt-2">
                      <CalendarDays size={16} />
                      {doc.date}
                    </div>

                    <div className="flex items-center gap-2">
                      <Clock3 size={16} />
                      {doc.time}
                    </div>

                    <div className="mt-3 space-y-2">
                      <p className="font-semibold">
                        Appointments ({doc.appointments.length})
                      </p>

                      {doc.appointments.map((app) => (
                        <div
                          key={app.id}
                          className="bg-white p-2 rounded-lg text-sm"
                        >
                          👤 {app.patient} — {app.status}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminBranchPage;