import React, { useState } from "react";
import axios from "axios";

export default function CreateUserForm() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    id_number: "",
    password: "",
    role: "", // 'instructor' or 'accountant'
  });

  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    let parent_id = "";
    if (form.role === "instructor") parent_id = "3";
    else if (form.role === "accountant") parent_id = "4";
    else {
      setMessage("Please select a valid role.");
      return;
    }

    const userData = {
      name: form.name,
      email: form.email,
      id_number: form.id_number,
      parent_id,
      password: form.password,
    };

    try {
      await axios.post("https://df5c-41-129-211-183.ngrok-free.app/store", userData);
      setMessage("User created successfully!");
      setForm({
        name: "",
        email: "",
        id_number: "",
        password: "",
        role: "",
      });
    } catch (error) {
      console.error("Error creating user", error);
      setMessage("Something went wrong. Try again.");
    }
  };

  return (
    <div className="p-6 bg-[#063c61] min-h-screen flex items-center justify-center">
      <form
        onSubmit={handleSubmit}
        className="bg-white p-6 rounded-xl shadow-md w-full max-w-lg space-y-4"
      >
        <h2 className="text-xl font-semibold text-center text-[#063c61]">
          Create New User
        </h2>

        {message && (
          <div className="text-sm text-center text-red-500">{message}</div>
        )}

        <input
          type="text"
          name="name"
          placeholder="Name"
          className="w-full border p-2 rounded"
          value={form.name}
          onChange={handleChange}
          required
        />

        <input
          type="email"
          name="email"
          placeholder="Email"
          className="w-full border p-2 rounded"
          value={form.email}
          onChange={handleChange}
          required
        />

        <input
          type="text"
          name="id_number"
          placeholder="ID Number"
          className="w-full border p-2 rounded"
          value={form.id_number}
          onChange={handleChange}
          required
        />

        <input
          type="password"
          name="password"
          placeholder="Password"
          className="w-full border p-2 rounded"
          value={form.password}
          onChange={handleChange}
          required
        />

        <select
          name="role"
          className="w-full border p-2 rounded"
          value={form.role}
          onChange={handleChange}
          required
        >
          <option value="">Select Role</option>
          <option value="instructor">Instructor</option>
          <option value="accountant">Accountant</option>
        </select>

        <button
          type="submit"
          className="w-full bg-[#f57f21] hover:bg-[#e06911] text-white py-2 rounded transition"
        >
          Create User
        </button>
      </form>
    </div>
  );
}
