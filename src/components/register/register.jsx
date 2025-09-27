import React, { useState, useEffect } from "react";

const mathSymbols = [
    // المعادلات الجبرية والدوال
    "y = ax^2 + bx + c",
    "x = -b ± √b^2 - 4ac / 2a", // المعادلة التربيعية
    "f(x) = sin(x)",
    "e^(iθ) = cos(θ) + i sin(θ)", // صيغة أويلر

    // التفاضل والتكامل
    "$$d/dx (x^n) = nx^(n-1)$$",
    "$$∫x^n dx = x^(n+1) / n+1 + C$$",
    "$$d/dx (sin(x)) = cos(x)$$",
    "$$d/dx (e^x) = e^x$$",
    "$$∫_a^b f(x) dx$$", // التكامل المحدد

    // الهندسة
    "P = 2l + 2w", // محيط المستطيل
    "A = πr^2", // مساحة الدائرة
    "C = 2πr", // محيط الدائرة
    "V = 4/3 πr^3", // حجم الكرة
    "A = 1/2 bh", // مساحة المثلث
    "a^2 + b^2 = c^2", // نظرية فيثاغورس

    // المتجهات
    "$$⃗a . ⃗b = |⃗a||⃗b|cos(θ)$$", // الضرب القياسي
    "$$⃗a × ⃗b = |⃗a||⃗b|sin(θ) ̂n$$", // الضرب الاتجاهي
];

function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function FloatingSymbol({ symbol }) {
    const style = {
        left: `${randomInt(0, 100)}vw`,
        top: `${randomInt(0, 100)}vh`,
        animationDuration: `${randomInt(15, 30)}s`,
        fontSize: `${randomInt(14, 36)}px`,
        opacity: Math.random() * 0.6 + 0.3,
        color: `hsl(${randomInt(180, 240)}, 80%, 60%)`,
    };
    return (
        <div className="floating-symbol" style={style}>
            {symbol}
        </div>
    );
}

export default function Register() {
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        rePassword: "",
        role: "student",
        phoneNumber: "",
        fullName: "",
        birthDate: "",
        school: "",
        grade: "",
        division: "",
        governorate: "",
        area: "",
        address: "",
        parentPhoneNumber: "",
        fatherJob: "",
        motherJob: "",
        nationalId: "",
        attendanceLocation: "",
        center: "",
    });

    const [files, setFiles] = useState([]);
    const [message, setMessage] = useState({ type: "", text: "" });
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleFileChange = (e) => {
        setFiles([...e.target.files]);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage({ type: "", text: "" });
        setLoading(true);

        try {
            const data = new FormData();

            // إضافة جميع الحقول النصية
            Object.entries(formData).forEach(([key, value]) => {
                if (value) data.append(key, value);
            });

            // 🌟 هذا هو السطر المُعدّل الذي يحل المشكلة 🌟
            // الآن اسم الحقل هو 'nationalIdImages' ليتطابق مع الـ Backend
            files.forEach((file) => data.append("nationalIdImages", file));

            const res = await fetch("http://localhost:3000/auth/signup", {
                method: "POST",
                body: data,
            });

            const result = await res.json();

            if (res.ok) {
                setMessage({
                    type: "success",
                    text: `${result.message} ${
                        result.studentCode ? `(Code: ${result.studentCode})` : ""
                    }`,
                });
                // إعادة تعيين النموذج
                setFormData({
                    name: "",
                    email: "",
                    password: "",
                    rePassword: "",
                    role: "student",
                    phoneNumber: "",
                    fullName: "",
                    birthDate: "",
                    school: "",
                    grade: "",
                    division: "",
                    governorate: "",
                    area: "",
                    address: "",
                    parentPhoneNumber: "",
                    fatherJob: "",
                    motherJob: "",
                    nationalId: "",
                    attendanceLocation: "",
                    center: "",
                });
                setFiles([]);
            } else {
                setMessage({ type: "error", text: result.message || "Registration failed" });
            }
        } catch (err) {
            setMessage({ type: "error", text: "Network error. Please try again." });
        }

        setLoading(false);
    };

    return (
        <>
            {/* Animated floating math symbols background */}
            <div className="floating-symbols-container" aria-hidden="true">
                {mathSymbols.concat(mathSymbols).map((symbol, i) => (
                    <FloatingSymbol key={i} symbol={symbol} />
                ))}
            </div>

            <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white py-10 px-4 flex justify-center items-start">
                <div className="max-w-4xl w-full bg-white bg-opacity-95 rounded-3xl shadow-2xl overflow-hidden backdrop-blur-md border border-blue-200">
                    {/* Header */}
                    <div className="bg-gradient-to-r from-blue-900 to-blue-600 p-12 text-center text-white relative overflow-hidden">
                        <h1 className="text-4xl font-extrabold mb-2 tracking-wide drop-shadow-lg">
                            Mathematicians Academy
                        </h1>
                        <p className="opacity-90 text-xl font-medium tracking-wide">Student Registration Form</p>
                        <svg
                            className="absolute bottom-0 left-0 w-full"
                            viewBox="0 0 1440 80"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                            preserveAspectRatio="none"
                            aria-hidden="true"
                        >
                            <path
                                d="M0 40C360 80 1080 0 1440 40V80H0V40Z"
                                fill="rgba(255,255,255,0.15)"
                            >
                                <animate
                                    attributeName="d"
                                    dur="10s"
                                    repeatCount="indefinite"
                                    values="
                                        M0 40C360 80 1080 0 1440 40V80H0V40Z;
                                        M0 30C360 20 1080 60 1440 30V80H0V30Z;
                                        M0 40C360 80 1080 0 1440 40V80H0V40Z
                                    "
                                />
                            </path>
                        </svg>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="p-10 space-y-10">
                        {message.text && (
                            <div
                                className={`p-5 rounded-xl text-base font-semibold max-w-full text-center transition-colors duration-300 ${
                                    message.type === "error"
                                        ? "bg-red-100 text-red-800 border border-red-300"
                                        : "bg-green-100 text-green-800 border border-green-300"
                                }`}
                                role="alert"
                            >
                                {message.text}
                            </div>
                        )}

                        {/* Account Info */}
                        <section>
                            <h3 className="text-2xl font-semibold text-blue-900 border-b border-blue-300 pb-3 mb-6">
                                Account Information
                            </h3>
                            <div className="grid md:grid-cols-2 gap-8">
                                <input
                                    type="text"
                                    name="name"
                                    placeholder="Username"
                                    value={formData.name}
                                    onChange={handleChange}
                                    className="input-modern"
                                    required
                                />
                                <input
                                    type="email"
                                    name="email"
                                    placeholder="Email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    className="input-modern"
                                    required
                                />
                                <input
                                    type="password"
                                    name="password"
                                    placeholder="Password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    className="input-modern"
                                    required
                                    minLength={6}
                                />
                                <input
                                    type="password"
                                    name="rePassword"
                                    placeholder="Confirm Password"
                                    value={formData.rePassword}
                                    onChange={handleChange}
                                    className="input-modern"
                                    required
                                    minLength={6}
                                />
                                <input
                                    type="tel"
                                    name="phoneNumber"
                                    placeholder="Phone Number"
                                    value={formData.phoneNumber}
                                    onChange={handleChange}
                                    className="input-modern"
                                    required
                                    pattern="^\+?\d{7,15}$"
                                    title="Enter valid phone number"
                                />
                            </div>
                        </section>

                        {/* Personal Info */}
                        <section>
                            <h3 className="text-2xl font-semibold text-blue-900 border-b border-blue-300 pb-3 mb-6">
                                Personal Information
                            </h3>
                            <div className="grid md:grid-cols-2 gap-8">
                                <input
                                    type="text"
                                    name="fullName"
                                    placeholder="Full Name"
                                    value={formData.fullName}
                                    onChange={handleChange}
                                    className="input-modern"
                                    required
                                />
                                <input
                                    type="date"
                                    name="birthDate"
                                    value={formData.birthDate}
                                    onChange={handleChange}
                                    className="input-modern"
                                    required
                                    max={new Date().toISOString().split("T")[0]}
                                />
                                <input
                                    type="text"
                                    name="school"
                                    placeholder="School"
                                    value={formData.school}
                                    onChange={handleChange}
                                    className="input-modern"
                                    required
                                />

                                {/* Show National ID only if Third Secondary */}
                                {formData.grade === "third_secondary" && (
                                    <input
                                        type="text"
                                        name="nationalId"
                                        placeholder="National ID"
                                        value={formData.nationalId}
                                        onChange={handleChange}
                                        className="input-modern"
                                        required
                                    />
                                )}
                            </div>
                        </section>

                        {/* Academic Info */}
                        <section>
                            <h3 className="text-2xl font-semibold text-blue-900 border-b border-blue-300 pb-3 mb-6">
                                Academic Information
                            </h3>
                            <div className="grid md:grid-cols-2 gap-8">
                                <select
                                    name="grade"
                                    value={formData.grade}
                                    onChange={handleChange}
                                    className="input-modern"
                                    required
                                >
                                    <option value="">Select Grade</option>
                                    <option value="first_secondary">First Secondary</option>
                                    <option value="second_secondary">Second Secondary</option>
                                    <option value="third_secondary">Third Secondary</option>
                                </select>
                                {(formData.grade === "second_secondary" ||
                                    formData.grade === "third_secondary") && (
                                    <select
                                        name="division"
                                        value={formData.division}
                                        onChange={handleChange}
                                        className="input-modern"
                                        required
                                    >
                                        <option value="">Select Division</option>
                                        <option value="scientific">Scientific</option>
                                        <option value="literary">Literary</option>
                                        <option value="statistics">Statistics</option>
                                    </select>
                                )}
                            </div>
                        </section>

                        {/* Location Info */}
                        <section>
                            <h3 className="text-2xl font-semibold text-blue-900 border-b border-blue-300 pb-3 mb-6">
                                Location Information
                            </h3>
                            <div className="grid md:grid-cols-2 gap-8">
                                <input
                                    type="text"
                                    name="governorate"
                                    placeholder="Governorate"
                                    value={formData.governorate}
                                    onChange={handleChange}
                                    className="input-modern"
                                    required
                                />
                                <input
                                    type="text"
                                    name="area"
                                    placeholder="Area"
                                    value={formData.area}
                                    onChange={handleChange}
                                    className="input-modern"
                                    required
                                />
                                <textarea
                                    name="address"
                                    placeholder="Full Address"
                                    value={formData.address}
                                    onChange={handleChange}
                                    className="input-modern md:col-span-2 resize-none"
                                    rows={3}
                                    required
                                />

                                {/* Attendance Location select */}
                                <select
                                    name="attendanceLocation"
                                    value={formData.attendanceLocation}
                                    onChange={handleChange}
                                    className="input-modern"
                                    required
                                >
                                    <option value="">Select Attendance Location</option>
                                    <option value="center">Center</option>
                                    <option value="online">Online</option>
                                </select>
                                
                                {/* Center field - shown only if attendanceLocation is center */}
                                {formData.attendanceLocation === "center" && (
                                    <input
                                        type="text"
                                        name="center"
                                        placeholder="Center Name"
                                        value={formData.center}
                                        onChange={handleChange}
                                        className="input-modern"
                                        required
                                    />
                                )}
                            </div>
                        </section>

                        {/* Family Info */}
                        <section>
                            <h3 className="text-2xl font-semibold text-blue-900 border-b border-blue-300 pb-3 mb-6">
                                Family Information
                            </h3>
                            <div className="grid md:grid-cols-2 gap-8">
                                <input
                                    type="tel"
                                    name="parentPhoneNumber"
                                    placeholder="Parent Phone Number"
                                    value={formData.parentPhoneNumber}
                                    onChange={handleChange}
                                    className="input-modern"
                                    required
                                    pattern="^\+?\d{7,15}$"
                                    title="Enter valid phone number"
                                />
                                <input
                                    type="text"
                                    name="fatherJob"
                                    placeholder="Father's Job"
                                    value={formData.fatherJob}
                                    onChange={handleChange}
                                    className="input-modern"
                                />
                                <input
                                    type="text"
                                    name="motherJob"
                                    placeholder="Mother's Job"
                                    value={formData.motherJob}
                                    onChange={handleChange}
                                    className="input-modern"
                                />
                            </div>
                        </section>

                        {/* File Upload */}
                        {formData.grade === "third_secondary" && (
                            <section>
                                <h3 className="text-2xl font-semibold text-blue-900 border-b border-blue-300 pb-3 mb-6">
                                    Document Upload
                                </h3>
                                <div className="border-2 border-dashed rounded-xl p-8 text-center cursor-pointer hover:border-blue-500 transition-colors relative">
                                    <input
                                        type="file"
                                        multiple
                                        accept="image/*"
                                        onChange={handleFileChange}
                                        className="hidden"
                                        id="file-upload"
                                    />
                                    <label
                                        htmlFor="file-upload"
                                        className="text-blue-700 font-semibold text-lg select-none"
                                        aria-label="Upload National ID photos"
                                    >
                                        {files.length > 0
                                            ? `${files.length} file(s) selected`
                                            : "Click to upload National ID photos (Front & Back)"}
                                    </label>
                                </div>
                            </section>
                        )}

                        {/* Submit */}
                        <button
                            type="submit"
                            className="w-full py-4 rounded-xl bg-gradient-to-r from-blue-900 to-blue-600 text-white font-bold shadow-lg hover:shadow-2xl transition duration-300 ease-in-out transform hover:-translate-y-1 active:scale-95 relative disabled:opacity-70 disabled:cursor-not-allowed"
                            disabled={loading}
                        >
                            {loading ? "Registering..." : "Register Now"}
                        </button>
                    </form>
                </div>
            </div>

            {/* Styles */}
            <style jsx>{`
                .input-modern {
                    background: #f0f9ff;
                    border: 2px solid #a0c4ff;
                    border-radius: 12px;
                    padding: 14px 20px;
                    font-size: 1rem;
                    font-weight: 500;
                    color: #1e3a8a;
                    outline-offset: 2px;
                    transition: all 0.3s ease;
                    box-shadow: inset 0 0 6px rgb(160 196 255 / 0.25);
                }
                .input-modern::placeholder {
                    color: #9bb7ff;
                    font-weight: 400;
                }
                .input-modern:focus {
                    background: #dbeafe;
                    border-color: #3b82f6;
                    box-shadow: 0 0 10px #3b82f6aa;
                    outline: none;
                }
                .floating-symbols-container {
                    position: fixed;
                    top: 0;
                    left: 0;
                    width: 100vw;
                    height: 100vh;
                    pointer-events: none;
                    overflow: hidden;
                    z-index: 0;
                }
                .floating-symbol {
                    position: absolute;
                    user-select: none;
                    animation-name: floatMathSymbol;
                    animation-timing-function: linear;
                    animation-iteration-count: infinite;
                    will-change: transform, opacity;
                    text-shadow: 0 0 6px rgba(255 255 255 / 0.6);
                    font-family: "Courier New", Courier, monospace;
                    filter: drop-shadow(0 0 1px #00000055);
                }
                @keyframes floatMathSymbol {
                    0% {
                        transform: translateY(0) translateX(0) rotate(0deg);
                        opacity: 0.3;
                    }
                    50% {
                        opacity: 0.6;
                    }
                    100% {
                        transform: translateY(-120vh) translateX(20vw) rotate(360deg);
                        opacity: 0;
                    }
                }
            `}</style>
        </>
    );
}