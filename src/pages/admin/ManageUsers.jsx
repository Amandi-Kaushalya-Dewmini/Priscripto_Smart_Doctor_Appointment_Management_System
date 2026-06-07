import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  UserPlus,
  Trash2,
  Pencil,
} from "lucide-react";

import Sidebar from "../../components/admin/Sidebar";

const initialUsers = [
  {
    id: 1,
    name: "Amandi Perera",
    email: "amandi@gmail.com",
    role: "Admin",
    status: "Active",
  },
  {
    id: 2,
    name: "Nethmi Silva",
    email: "nethmi@gmail.com",
    role: "Doctor",
    status: "Active",
  },
  {
    id: 3,
    name: "Kavindu Fernando",
    email: "kavindu@gmail.com",
    role: "Patient",
    status: "Inactive",
  },
];

const ManageUsers = () => {
  const [users, setUsers] = useState(initialUsers);
  const [filter, setFilter] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");

  // Delete User
  const handleDelete = (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this user?"
    );

    if (confirmDelete) {
      setUsers(users.filter((user) => user.id !== id));
    }
  };

  // Edit User
  const handleEdit = (id) => {
    const userToEdit = users.find(
      (user) => user.id === id
    );

    const updatedName = prompt(
      "Enter new name",
      userToEdit.name
    );

    const updatedEmail = prompt(
      "Enter new email",
      userToEdit.email
    );

    if (updatedName && updatedEmail) {
      setUsers(
        users.map((user) =>
          user.id === id
            ? {
                ...user,
                name: updatedName,
                email: updatedEmail,
              }
            : user
        )
      );
    }
  };

  // Filter + Search
  const filteredUsers = users.filter((user) => {
    const matchesRole =
      filter === "All" || user.role === filter;

    const matchesSearch =
      user.name
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      user.email
        .toLowerCase()
        .includes(searchTerm.toLowerCase());

    return matchesRole && matchesSearch;
  });

  return (
    <div className="flex">

      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <div className="min-h-screen bg-gray-100 p-6 ml-64 w-full">

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">

          <div>
            <h1 className="text-3xl font-bold text-gray-800">
              Manage Users
            </h1>

            <p className="text-gray-500 mt-1">
              Manage all system users from here.
            </p>
          </div>

          {/* Add User Button */}
          <Link to="/AddUser">
            <button className="flex items-center gap-2 bg-blue-700 hover:bg-blue-800 text-white px-5 py-3 rounded-xl shadow-md transition-all duration-300">
              <UserPlus size={20} />
              Add User
            </button>
          </Link>

        </div>

        {/* Search + Filter */}
        <div className="bg-white p-4 rounded-2xl shadow-md mb-6 flex flex-col md:flex-row md:items-center gap-4 justify-between">

          {/* Search */}
          <div className="flex items-center gap-3 border rounded-xl px-4 py-3 w-full md:w-1/2">

            <Search
              className="text-gray-500"
              size={20}
            />

            <input
              type="text"
              placeholder="Search users..."
              value={searchTerm}
              onChange={(e) =>
                setSearchTerm(e.target.value)
              }
              className="w-full outline-none text-gray-700"
            />

          </div>

          {/* Filter Buttons */}
          <div className="flex flex-wrap gap-3">

            {[
              "All",
              "Admin",
              "Doctor",
              "Patient",
            ].map((role) => (
              <button
                key={role}
                onClick={() => setFilter(role)}
                className={`px-5 py-2 rounded-xl font-medium transition-all duration-300 ${
                  filter === role
                    ? "bg-blue-800 text-white shadow-md"
                    : "bg-gray-100 hover:bg-gray-200 text-gray-700"
                }`}
              >
                {role}
              </button>
            ))}

          </div>
        </div>

        {/* Users Table */}
        <div className="bg-white rounded-2xl shadow-md overflow-hidden">

          <div className="overflow-x-auto">

            <table className="w-full text-left border-collapse">

              {/* Table Header */}
              <thead className="bg-blue-900 text-white">

                <tr>
                  <th className="px-6 py-4">
                    Name
                  </th>

                  <th className="px-6 py-4">
                    Email
                  </th>

                  <th className="px-6 py-4">
                    Role
                  </th>

                  <th className="px-6 py-4">
                    Status
                  </th>

                  <th className="px-6 py-4 text-center">
                    Actions
                  </th>
                </tr>

              </thead>

              {/* Table Body */}
              <tbody>

                {filteredUsers.length > 0 ? (
                  filteredUsers.map((user) => (
                    <tr
                      key={user.id}
                      className="border-b hover:bg-gray-50 transition-all duration-200"
                    >

                      {/* Name */}
                      <td className="px-6 py-4 font-medium text-gray-800">
                        {user.name}
                      </td>

                      {/* Email */}
                      <td className="px-6 py-4 text-gray-600">
                        {user.email}
                      </td>

                      {/* Role */}
                      <td className="px-6 py-4">
                        <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
                          {user.role}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="px-6 py-4">
                        <span
                          className={`px-3 py-1 rounded-full text-sm font-medium ${
                            user.status === "Active"
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-700"
                          }`}
                        >
                          {user.status}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4 flex items-center justify-center gap-3">

                        {/* Edit Button */}
                        <button
                          onClick={() =>
                            handleEdit(user.id)
                          }
                          className="p-2 rounded-lg bg-yellow-100 hover:bg-yellow-200 text-yellow-700 transition-all duration-200"
                        >
                          <Pencil size={18} />
                        </button>

                        {/* Delete Button */}
                        <button
                          onClick={() =>
                            handleDelete(user.id)
                          }
                          className="p-2 rounded-lg bg-red-100 hover:bg-red-200 text-red-700 transition-all duration-200"
                        >
                          <Trash2 size={18} />
                        </button>

                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan="5"
                      className="text-center py-8 text-gray-500"
                    >
                      No users found
                    </td>
                  </tr>
                )}

              </tbody>

            </table>

          </div>
        </div>
      </div>
    </div>
  );
};

export default ManageUsers;