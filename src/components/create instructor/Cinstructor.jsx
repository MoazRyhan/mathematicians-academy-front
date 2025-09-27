import React, { useState } from 'react';
import axios from 'axios';

const CreateInstructor = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    nationalId: '',
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setMessage({ type: 'error', text: 'No token found. Please login again.' });
        setLoading(false);
        return;
      }

      const res = await axios.post(
        'http://localhost:5000/auth/create-instructor',
        formData,
        {
          headers: { token },
        }
      );

      setMessage({ type: 'success', text: res.data.message || 'Instructor created successfully!' });
      setFormData({ name: '', email: '', password: '', nationalId: '' });
    } catch (err) {
      console.error('Error creating instructor:', err.response?.data || err.message);
      setMessage({ type: 'error', text: err.response?.data?.message || 'Something went wrong' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6">
      <div className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-md">
        <h2 className="text-3xl font-bold text-[#337ab7] mb-8 text-center">Create Instructor</h2>

        {message.text && (
          <div
            className={`mb-6 p-3 rounded-lg text-center font-semibold ${
              message.type === 'success' ? 'bg-[#d1fae5] text-[#065f46]' : 'bg-[#fee2e2] text-[#991b1b]'
            }`}
          >
            {message.text}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block mb-1 text-sm font-medium text-gray-700">Name</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              className="w-full border border-gray-300 rounded-lg p-2.5 focus:outline-none focus:border-[#f57f21] focus:ring-2 focus:ring-[#f57f21]"
              placeholder="Instructor Name"
            />
          </div>

          <div>
            <label className="block mb-1 text-sm font-medium text-gray-700">Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              className="w-full border border-gray-300 rounded-lg p-2.5 focus:outline-none focus:border-[#f57f21] focus:ring-2 focus:ring-[#f57f21]"
              placeholder="Instructor Email"
            />
          </div>

          <div>
            <label className="block mb-1 text-sm font-medium text-gray-700">Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              className="w-full border border-gray-300 rounded-lg p-2.5 focus:outline-none focus:border-[#f57f21] focus:ring-2 focus:ring-[#f57f21]"
              placeholder="Password"
            />
          </div>

          <div>
            <label className="block mb-1 text-sm font-medium text-gray-700">National ID</label>
            <input
              type="text"
              name="nationalId"
              value={formData.nationalId}
              onChange={handleChange}
              required
              className="w-full border border-gray-300 rounded-lg p-2.5 focus:outline-none focus:border-[#f57f21] focus:ring-2 focus:ring-[#f57f21]"
              placeholder="National ID"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#337ab7] hover:bg-[#286090] text-white font-bold py-2.5 rounded-lg transition duration-200"
          >
            {loading ? 'Creating...' : 'Create Instructor'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreateInstructor;
