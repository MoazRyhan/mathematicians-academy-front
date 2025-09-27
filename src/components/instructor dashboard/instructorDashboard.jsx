import React, { useEffect, useState } from "react";
import axios from "axios";

const InstructorDashboard = () => {
  const [dashboardData, setDashboardData] = useState([]);
  const [allStudents, setAllStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!token) return;

    const fetchData = async () => {
      try {
        const [dashRes, studentRes] = await Promise.all([
          axios.get("http://localhost:5000/instructor/dashboard", { headers: { token } }),
          axios.get("http://localhost:5000/instructor/students", { headers: { token } })
        ]);
        setDashboardData(dashRes.data.dashboard || []);
        setAllStudents(studentRes.data.students || []);
        setLoading(false);
      } catch (err) {
        console.error(err);
        setLoading(false);
      }
    };

    fetchData();
  }, [token]);

  const totalCourses = dashboardData.length;
  const totalStudents = dashboardData.reduce((acc, c) => acc + c.studentsRegistered, 0);
  const totalRevenue = dashboardData.reduce((acc, c) => acc + c.totalRevenue, 0);

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <h1 className="text-4xl font-bold text-[#337ab7] mb-8">Instructor Dashboard</h1>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-10">
        <StatCard label="My Courses" value={totalCourses} color="#337ab7" />
        <StatCard label="Total Students" value={totalStudents} color="#f57f21" />
        <StatCard label="Total Revenue" value={`$${totalRevenue}`} color="#337ab7" />
      </div>

      {dashboardData.map((course, i) => (
        <div key={i} className="bg-white rounded-xl shadow-md p-6 mb-8 border-l-4 border-[#337ab7]">
          <h2 className="text-xl font-bold text-[#337ab7] mb-1">
            {course.courseTitle} <span className="text-sm text-gray-500">({course.courseName})</span>
          </h2>
          <p className="text-sm text-gray-600 mb-4">
            {course.studentsRegistered} student(s) | Revenue: ${course.totalRevenue}
          </p>
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-gray-100 text-gray-700">
                <tr>
                  <th className="text-left px-4 py-2">Name</th>
                  <th className="text-left px-4 py-2">Email</th>
                  <th className="text-left px-4 py-2">Student ID</th>
                  <th className="text-left px-4 py-2">Payment</th>
                </tr>
              </thead>
              <tbody>
                {course.students.map((s, idx) => (
                  <tr key={idx} className="border-t hover:bg-gray-50">
                    <td className="px-4 py-2">{s.name}</td>
                    <td className="px-4 py-2">{s.email}</td>
                    <td className="px-4 py-2">{s.studentId}</td>
                    <td className="px-4 py-2">
                      {s.paidStatus ? (
                        <span className="text-green-600 font-medium">✅ Paid</span>
                      ) : (
                        <span className="text-red-500 font-medium">❌ Unpaid</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}

      <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-[#f57f21]">
        <h2 className="text-xl font-bold text-[#f57f21] mb-4">All Your Students</h2>
        <ul className="grid sm:grid-cols-2 gap-2 text-sm text-gray-700">
          {allStudents.map((s, idx) => (
            <li key={idx} className="border rounded p-2 shadow-sm bg-gray-50">
              <strong>{s.name}</strong> ({s.studentId}) — {s.email} —
              {s.paidStatus ? (
                <span className="text-green-600 ml-1">✅ Paid</span>
              ) : (
                <span className="text-red-500 ml-1">❌ Unpaid</span>
              )}
            </li>
          ))}
        </ul>
      </div>

      {loading && (
        <p className="mt-10 text-center text-gray-500 text-sm italic">Loading...</p>
      )}
    </div>
  );
};

const StatCard = ({ label, value, color }) => (
  <div className="bg-white p-6 rounded-xl shadow border-l-4" style={{ borderColor: color }}>
    <div className="text-2xl font-bold" style={{ color }}>{value}</div>
    <div className="text-sm text-gray-600">{label}</div>
  </div>
);

export default InstructorDashboard;
