import React, { useEffect, useState } from "react";
import axios from "axios";

const RegisterCourse = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [registering, setRegistering] = useState(false);
  const [message, setMessage] = useState(null);
  const [messageType, setMessageType] = useState(""); // 'success' or 'error'

  const token = localStorage.getItem("token");

  const fetchCourses = async () => {
    if (!token) {
      setMessage("You must be logged in to view courses.");
      setMessageType("error");
      return;
    }

    try {
      const response = await axios.get("http://localhost:5000/student/list-courses", {
        headers: { token },
      });
      setCourses(response.data.data || []);
    } catch (error) {
      console.error("Error fetching courses:", error);
      setMessage("Failed to fetch courses.");
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (courseId) => {
    if (!token) {
      setMessage("You must be logged in to register.");
      setMessageType("error");
      return;
    }

    try {
      setRegistering(true);
      const response = await axios.post(
        "http://localhost:5000/student/register-course",
        { courseId },
        {
          headers: { token },
        }
      );
      setMessage(response.data.message || "Registered successfully!");
      setMessageType("success");
    } catch (error) {
      console.error("Error registering for course:", error);
      setMessage(error.response?.data?.message || "Registration failed!");
      setMessageType("error");
    } finally {
      setRegistering(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  if (loading) {
    return <div className="text-center p-8 text-gray-600">Loading courses...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <h1 className="text-3xl font-bold text-blue-600 mb-6">📚 Available Courses</h1>

      {message && (
        <div
          className={`mb-6 p-4 rounded-lg text-center font-semibold ${
            messageType === "success" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
          }`}
        >
          {message}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {courses.map((course) => (
          <div key={course._id} className="bg-white p-6 rounded-2xl shadow-md hover:shadow-2xl transition">
            <h2 className="text-2xl font-bold text-orange-500 mb-2">{course.title}</h2>
            <p className="text-gray-700 mb-4">{course.description}</p>

            <div className="space-y-2 text-sm text-gray-600 mb-4">
              <p><span className="font-semibold text-blue-600">Instructor:</span> {course.instructor?.name || "Unknown"}</p>
              <p><span className="font-semibold text-orange-500">Level:</span> {capitalize(course.level)}</p>
              <p><span className="font-semibold text-blue-600">Duration:</span> {course.durationWeeks} weeks</p>
              <p><span className="font-semibold text-orange-500">Price:</span> {course.price} EGP</p>
            </div>

            <button
              onClick={() => handleRegister(course._id)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg w-full font-semibold transition disabled:bg-gray-400"
              disabled={registering}
            >
              {registering ? "Registering..." : "Register Course"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

const capitalize = (str) => str.charAt(0).toUpperCase() + str.slice(1);

export default RegisterCourse;
