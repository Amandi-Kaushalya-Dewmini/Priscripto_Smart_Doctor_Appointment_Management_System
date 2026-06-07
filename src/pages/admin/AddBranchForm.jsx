import React, { useState } from "react";
import { X } from "lucide-react";

const AddBranchForm = ({ onClose, onAdd }) => {
  const [form, setForm] = useState({
    name: "",
    location: "",
    contact: "",
    email: "",
  });

  const handleSubmit = () => {
    if (!form.name || !form.location) return;

    const newBranch = {
      id: Date.now(),
      ...form,
      doctors: [],
      appointments: 0,
    };

    onAdd(newBranch);
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
      <div className="bg-white w-[450px] p-6 rounded-3xl shadow-2xl">

        {/* HEADER */}
        <div className="flex justify-between mb-5">
          <h2 className="text-2xl font-bold text-blue-900">
            Add Branch
          </h2>

          <button onClick={onClose}>
            <X />
          </button>
        </div>

        {/* FORM */}
        <div className="space-y-4">
          <input
            className="w-full border p-3 rounded-xl"
            placeholder="Branch Name"
            onChange={(e) =>
              setForm({ ...form, name: e.target.value })
            }
          />

          <input
            className="w-full border p-3 rounded-xl"
            placeholder="Location"
            onChange={(e) =>
              setForm({ ...form, location: e.target.value })
            }
          />

          <input
            className="w-full border p-3 rounded-xl"
            placeholder="Contact Number"
            onChange={(e) =>
              setForm({ ...form, contact: e.target.value })
            }
          />

          <input
            className="w-full border p-3 rounded-xl"
            placeholder="Email"
            onChange={(e) =>
              setForm({ ...form, email: e.target.value })
            }
          />
        </div>

        {/* BUTTON */}
        <button
          onClick={handleSubmit}
          className="mt-5 w-full bg-blue-900 text-white py-3 rounded-xl"
        >
          Save Branch
        </button>
      </div>
    </div>
  );
};

export default AddBranchForm;