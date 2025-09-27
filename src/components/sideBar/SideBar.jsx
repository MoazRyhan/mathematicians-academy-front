// NavBar.jsx

import React, { useState } from "react";
import { Link, Outlet, useNavigate, useLocation } from "react-router-dom";
import logoImage from '../../assets/math academy logo.jpg';

const NavBar = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const token = localStorage.getItem("access_token");
    const role = localStorage.getItem("role");
    const username = localStorage.getItem("username");
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const handleLogout = () => {
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");
        localStorage.removeItem("role");
        localStorage.removeItem("username");
        navigate("/login");
    };

    const isActive = (path) => location.pathname === path;

    const getRoleLinks = () => {
        if (!token) {
            return [];
        }

        const links = [];

        switch (role) {
            case "student":
                links.push(
                    { to: "/student-dashboard", text: "Dashboard" },
                    { to: "/sessions", text: "Sessions List" },
                    { to: "/student/homeworks", text: "My Homeworks" },
                    { to: "/student/exams", text: "My Exams" },
                );
                break;
            case "instructor":
                links.push(
                    { to: "/instructor-dashboard", text: "Overview" },
                    { to: "/create-course", text: "Create Course" },
                    { to: "/create-session", text: "Create Session" }
                );
                links.push({ to: "/create-homework", text: "Manage Homeworks" });
                break;
            case "parent":
                    links.push(
                        { to: "/parent-dashboard", text: "Dashboard" },
                        
                    );
                    break;
            case "admin":
                links.push(
                    { to: "/admin-dashboard", text: "Overview" },
                    { to: "/create-teacher", text: "Create Teacher" },
                    { to: "/create-supervisor", text: "Create Supervisor" },
                    { to: "/create-assistant", text: "Create Assistant" },
                    { to: "/create-accountant", text: "Create Accountant" },
                    { to: "/create-session", text: "Create Session" },
                    { to: "/exam-manager", text: "Manage Exams" }
                );
                links.push({ to: "/create-homework", text: "Manage Homeworks" });
                break;
            case "accountant":
                links.push(
                    { to: "/accountant-dashboard", text: "Overview" },
                    { to: "/confirm-payments", text: "Confirm Payments" }
                );
                break;
            case "assistant":
                links.push(
                    { to: "/assistant-dashboard", text: "Pending Students" },
                    { to: "/assistant/submissions", text: "Correcing" }
                );
                break;
            case "supervisor":
                links.push(
                    { to: "/supervisor-dashboard", text: "Overview" },
                    { to: "/supervisor/group-manager", text: "Manage Groups" },
                    // ✅ إضافة المسار الجديد هنا
                    { to: "/list-reviwes-hs", text: "Review Homework" }
                );
                break;
            default:
                return [];
        }

        return links;
    };

    const getTitleAndIcon = () => {
        if (!token) {
            return { icon: <img src={logoImage} alt="Matrix Math Logo" className="w-full h-full object-contain" />, title: "Mathmatican Academy" };
        }
        const roleData = {
            student: { title: "Student Portal" },
            instructor: { title: "Instructor Portal" },
            admin: { title: "Admin Portal" },
            accountant: { title: "Finance Portal" },
            assistant: { title: "Assistant Portal" },
            supervisor: { title: "Supervisor Portal" },
        };
        return roleData[role] || { title: "Dashboard" };
    };

    const { icon, title } = getTitleAndIcon();

    return (
        <div className="flex flex-col h-screen">
            <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between h-16 bg-[rgba(26,28,58,0.9)] backdrop-blur-lg text-white shadow-xl px-4 md:px-[5%]">
                <div className="logo flex items-center gap-2.5">
                    <div className="logo-icon w-10 h-10 bg-gradient-to-r from-[#00bcd4] to-[#2196f3] rounded-lg flex items-center justify-center animate-pulse overflow-hidden">
                        {icon}
                    </div>
                    <span className="text-xl font-bold">{title}</span>
                </div>
                <div className="md:hidden">
                    <button
                        onClick={() => setIsMenuOpen(!isMenuOpen)}
                        className="text-white focus:outline-none"
                    >
                        <svg
                            className="w-8 h-8"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                            xmlns="http://www.w3.org/2000/svg"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="M4 6h16M4 12h16m-7 6h7"
                            ></path>
                        </svg>
                    </button>
                </div>
                <div className="hidden md:flex items-center space-x-4">
                    <nav className="hidden md:block">
                        <ul className="flex list-none gap-8">
                            {getRoleLinks().map((link, index) => (
                                <li key={index}>
                                    <Link
                                        to={link.to}
                                        className={`text-white no-underline transition-colors duration-300 hover:text-[#00bcd4] ${isActive(link.to) ? "font-bold text-[#00bcd4]" : ""
                                            }`}
                                    >
                                        {link.text}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </nav>
                    <div className="header-buttons flex gap-4 ml-6">
                        {token ? (
                            <>
                                <div className="flex items-center space-x-2">
                                    <div className="bg-[#00bcd4] w-8 h-8 rounded-full text-white flex items-center justify-center text-sm font-medium">
                                        {username?.charAt(0).toUpperCase()}
                                    </div>
                                    <div className="text-sm font-medium text-gray-200">
                                        {username}
                                    </div>
                                </div>
                                <button
                                    onClick={handleLogout}
                                    className="btn py-2 px-6 border-2 border-red-500 bg-transparent text-red-500 no-underline rounded-full transition-all duration-300 cursor-pointer hover:bg-red-700 hover:text-white"
                                >
                                    Logout
                                </button>
                            </>
                        ) : (
                            <>
                                {location.pathname !== "/" && (
                                    <Link to="/" className="btn py-2 px-6 border-2 border-[#00bcd4] bg-transparent text-white no-underline rounded-full transition-all duration-300 cursor-pointer hover:bg-[#00bcd4] hover:-translate-y-0.5">
                                        Home
                                    </Link>
                                )}
                                <Link to="/login" className="btn py-2 px-6 border-2 border-[#00bcd4] bg-transparent text-white no-underline rounded-full transition-all duration-300 cursor-pointer hover:bg-[#00bcd4] hover:-translate-y-0.5">
                                    Login
                                </Link>
                                <Link to="/register" className="btn btn-primary py-2 px-6 border-2 border-[#00bcd4] bg-[#00bcd4] text-white no-underline rounded-full transition-all duration-300 cursor-pointer hover:bg-[#00bcd4] hover:-translate-y-0.5">
                                    Sign up
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </nav>
            {isMenuOpen && (
                <div className="bg-blue-900 md:hidden flex flex-col items-center py-4 mt-16">
                    {getRoleLinks().map((link, index) => (
                        <Link
                            key={index}
                            to={link.to}
                            onClick={() => setIsMenuOpen(false)}
                            className={`w-full text-center p-3 transition-colors ${isActive(link.to) ? "bg-blue-700" : "hover:bg-blue-800"
                                }`}
                        >
                            {link.text}
                        </Link>
                    ))}
                    {token ? (
                        <button
                            onClick={handleLogout}
                            className="w-full text-center p-3 text-red-300 hover:text-white hover:bg-red-700"
                        >
                            Logout
                        </button>
                    ) : (
                        <>
                            {location.pathname !== "/" && (
                                <Link to="/" className="w-full text-center p-3 transition-colors hover:bg-blue-800" onClick={() => setIsMenuOpen(false)}>Home</Link>
                            )}
                            <Link to="/login" className="w-full text-center p-3 transition-colors hover:bg-blue-800" onClick={() => setIsMenuOpen(false)}>Login</Link>
                            <Link to="/register" className="w-full text-center p-3 transition-colors hover:bg-blue-800" onClick={() => setIsMenuOpen(false)}>Sign up</Link>
                        </>
                    )}
                </div>
            )}
            <div className="flex-1 overflow-auto bg-gray-50 mt-16">
                <Outlet />
            </div>
        </div>
    );
};

export default NavBar;