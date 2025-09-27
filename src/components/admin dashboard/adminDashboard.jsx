import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const API = "http://localhost:3000/admin";

const StatCard = ({ title, value }) => (
  <div className="bg-gradient-to-r from-blue-800 to-blue-900 text-white shadow-lg rounded-2xl p-6 text-center">
    <h2 className="text-lg font-semibold">{title}</h2>
    <p className="text-2xl font-bold mt-2">{value || 0}</p>
  </div>
);

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [adminData, setAdminData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [codeCount, setCodeCount] = useState(1);
  const [generatedCodes, setGeneratedCodes] = useState([]);
  const [generationMessage, setGenerationMessage] = useState(null);

  const fetchAdminData = async () => {
    try {
      const token = localStorage.getItem("access_token");
      if (!token) {
        navigate("/unauthorized");
        return;
      }
      const { data } = await axios.get(`${API}/get_admin_data`, {
        headers: { access_token: token },
      });
      setAdminData(data.admin);
    } catch (err) {
      console.error("Error fetching admin data:", err);
      navigate("/unauthorized");
    } finally {
      setLoading(false);
    }
  };

  const handleCodeGeneration = async (e) => {
    e.preventDefault();
    setGeneratedCodes([]);
    setGenerationMessage(null);
    const token = localStorage.getItem("access_token");

    try {
      const response = await axios.post(
        `${API}/generate-codes`,
        { count: codeCount },
        {
          headers: { access_token: token },
        }
      );
      setGeneratedCodes(response.data.codes);
      setGenerationMessage({
        type: "success",
        text: response.data.message,
      });
    } catch (err) {
      setGenerationMessage({
        type: "error",
        text:
          err.response?.data?.message ||
          "Failed to generate codes. Please try again.",
      });
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  if (loading) return <div className="p-6 text-center">Loading...</div>;

  return (
    <div className="p-6 bg-gradient-to-br from-blue-50 to-blue-100 min-h-screen font-sans">
      <h1 className="text-3xl font-bold text-blue-900 mb-6">
        Welcome, {adminData?.user?.name}
      </h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <StatCard title="Teachers" value={adminData?.teachers?.length} />
        <StatCard title="Supervisors" value={adminData?.supervisors?.length} />
        <StatCard title="Assistants" value={adminData?.assistants?.length} />
        <StatCard title="Accountants" value={adminData?.accountants?.length} />
        <StatCard title="Sessions" value={adminData?.sessions?.length} />
        <StatCard title="Exams" value={adminData?.exams?.length} />
      </div>

      <div className="bg-white rounded-lg shadow-md p-8">
        <h2 className="text-2xl font-bold text-gray-800 border-b-2 border-blue-900 pb-2 mb-4">
          Generate Payment Codes
        </h2>
        <form onSubmit={handleCodeGeneration} className="space-y-4">
          <div>
            <label
              htmlFor="codeCount"
              className="block text-gray-700 font-medium mb-2"
            >
              Number of codes to generate
            </label>
            <input
              type="number"
              id="codeCount"
              min="1"
              value={codeCount}
              onChange={(e) => setCodeCount(parseInt(e.target.value, 10))}
              className="w-full md:w-1/3 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          <button
            type="submit"
            className="px-6 py-2 bg-blue-900 text-white font-bold rounded-lg hover:bg-blue-800 transition-colors duration-300"
          >
            Generate Codes
          </button>
        </form>

        {generationMessage && (
          <div
            className={`mt-6 p-4 rounded-lg font-medium ${
              generationMessage.type === "success"
                ? "bg-green-100 text-green-700"
                : "bg-red-100 text-red-700"
            }`}
          >
            {generationMessage.text}
          </div>
        )}

        {generatedCodes.length > 0 && (
          <div className="mt-6">
            <h3 className="text-xl font-bold text-gray-800 mb-2">
              Generated Codes:
            </h3>
            <ul className="list-disc list-inside bg-gray-50 p-4 rounded-lg">
              {generatedCodes.map((code) => (
                <li key={code} className="font-mono text-gray-700">
                  {code}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;