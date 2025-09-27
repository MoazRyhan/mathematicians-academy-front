import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const API = "http://localhost:3000/admin";

const FormButton = ({ children, ...props }) => (
  <button
    {...props}
    className="bg-blue-600 hover:bg-blue-500 text-white rounded-lg py-2 px-4 w-full mt-2 transition-colors duration-300"
  >
    {children}
  </button>
);

const CreateSupervisorForm = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phoneNumber: "",
    password: "",
    rePassword: "",
    teacherId: "",
  });
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTeachers = async () => {
      try {
        const { data } = await axios.get(`${API}/get_admin_data`, {
          headers: { access_token: localStorage.getItem("access_token") },
        });
        setTeachers(data.admin.teachers);
      } catch (err) {
        console.error("Error fetching teachers:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchTeachers();
  }, []);

  const handleInput = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    try {
      const { data } = await axios.post(
        `${API}/add-supervisor`,
        formData,
        { headers: { access_token: localStorage.getItem("access_token") } }
      );
      alert(data.message);
      navigate("/admin-dashboard");
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Error");
    }
  };
  
  if (loading) return <div className="p-6 text-center">Loading...</div>;

  return (
    <div className="p-6 bg-gradient-to-br from-blue-50 to-blue-100 min-h-screen flex justify-center items-start pt-20">
      <div className="bg-white shadow-md rounded-xl p-6 w-full max-w-md">
        <h2 className="text-xl font-bold mb-4 text-blue-800">
          ➕ Add Supervisor
        </h2>
        <select
          name="teacherId"
          onChange={handleInput}
          className="w-full p-2 border rounded-lg mb-2 focus:ring-2 focus:ring-blue-500 transition-colors"
        >
          <option value="">Select Teacher</option>
          {teachers?.map((t) => (
            <option key={t._id} value={t._id}>
              {t.user?.name}
            </option>
          ))}
        </select>
        <input name="name" placeholder="Name" onChange={handleInput} className="w-full p-2 border rounded-lg mb-2 focus:ring-2 focus:ring-blue-500 transition-colors" />
        <input name="email" placeholder="Email" onChange={handleInput} className="w-full p-2 border rounded-lg mb-2 focus:ring-2 focus:ring-blue-500 transition-colors" />
        <input name="phoneNumber" placeholder="Phone" onChange={handleInput} className="w-full p-2 border rounded-lg mb-2 focus:ring-2 focus:ring-blue-500 transition-colors" />
        <input name="password" type="password" placeholder="Password" onChange={handleInput} className="w-full p-2 border rounded-lg mb-2 focus:ring-2 focus:ring-blue-500 transition-colors" />
        <input name="rePassword" type="password" placeholder="Confirm Password" onChange={handleInput} className="w-full p-2 border rounded-lg mb-2 focus:ring-2 focus:ring-blue-500 transition-colors" />
        <FormButton onClick={handleSubmit}>
          Add Supervisor
        </FormButton>
      </div>
    </div>
  );
};

export default CreateSupervisorForm;