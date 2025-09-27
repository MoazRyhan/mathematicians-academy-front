import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const mathSymbols = [
  "y = ax^2 + bx + c",
  "x = -b ± √b^2 - 4ac / 2a",
  "f(x) = sin(x)",
  "e^(iθ) = cos(θ) + i sin(θ)",
  "$$d/dx (x^n) = nx^(n-1)$$",
  "$$∫x^n dx = x^(n+1) / n+1 + C$$",
  "P = 2l + 2w",
  "A = πr^2",
  "C = 2πr",
  "V = 4/3 πr^3",
  "A = 1/2 bh",
  "a^2 + b^2 = c^2",
  "$$⃗a . ⃗b = |⃗a||⃗b|cos(θ)$$",
  "$$⃗a × ⃗b = |⃗a||⃗b|sin(θ) ̂n$$",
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

export default function LoginPage() {
  const [activeTab, setActiveTab] = useState("student");
  const [language, setLanguage] = useState("en"); // 'en' or 'ar'
  const navigate = useNavigate();

  const text = {
    en: {
      title: "Mathematicians Academy",
      subtitle: "Login to Your Account",
      studentLogin: "Student Login",
      parentLogin: "Parent Login",
      email: "Email Address",
      password: "Password",
      studentEmail: "Student's Email Address",
      studentCode: "Student Code",
      signInStudent: "Sign In as Student",
      signInParent: "Sign In as Parent",
      noAccount: "Don't have an account?",
      registerHere: "Register here",
      parentHint: "Use your student's email and the unique code provided to them",
      welcome: "Welcome Back",
      signingIn: "Signing In...",
    },
    ar: {
      title: "أكاديمية الرياضيات",
      subtitle: "تسجيل الدخول إلى حسابك",
      studentLogin: "تسجيل طالب",
      parentLogin: "تسجيل ولي أمر",
      email: "البريد الإلكتروني",
      password: "كلمة المرور",
      studentEmail: "البريد الإلكتروني للطالب",
      studentCode: "كود الطالب",
      signInStudent: "تسجيل الدخول كطالب",
      signInParent: "تسجيل الدخول كولي أمر",
      noAccount: "ليس لديك حساب؟",
      registerHere: "سجل هنا",
      parentHint: "استخدم بريد الطالب الإلكتروني والكود المخصص له",
      welcome: "مرحباً بعودتك",
      signingIn: "جاري تسجيل الدخول...",
    },
  };

  return (
    <>
      {/* Animated floating math symbols background */}
      <div className="floating-symbols-container" aria-hidden="true">
        {mathSymbols.concat(mathSymbols).map((symbol, i) => (
          <FloatingSymbol key={i} symbol={symbol} />
        ))}
      </div>

      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white py-10 px-4 flex justify-center items-start" dir={language === "ar" ? "rtl" : "ltr"}>
        <div className="max-w-4xl w-full bg-white bg-opacity-95 rounded-3xl shadow-2xl overflow-hidden backdrop-blur-md border border-blue-200">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-900 to-blue-600 p-12 text-center text-white relative overflow-hidden">
            {/* Language Switcher */}
            <div className="absolute top-4 right-4">
              <button
                onClick={() => setLanguage("en")}
                className={`px-3 py-1 rounded-l ${language === "en" ? "bg-blue-800 text-white" : "bg-blue-300 text-blue-900"}`}
              >
                EN
              </button>
              <button
                onClick={() => setLanguage("ar")}
                className={`px-3 py-1 rounded-r ${language === "ar" ? "bg-blue-800 text-white" : "bg-blue-300 text-blue-900"}`}
              >
                AR
              </button>
            </div>
            
            <h1 className="text-4xl font-extrabold mb-2 tracking-wide drop-shadow-lg">
              {text[language].title}
            </h1>
            <p className="opacity-90 text-xl font-medium tracking-wide">{text[language].subtitle}</p>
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

          {/* Tabs */}
          <div className="flex border-b border-blue-200">
            <button
              className={`flex-1 py-4 font-semibold text-lg transition-colors ${
                activeTab === "student"
                  ? "bg-blue-100 text-blue-900 border-b-2 border-blue-600"
                  : "text-gray-600 hover:text-blue-800 hover:bg-blue-50"
              }`}
              onClick={() => setActiveTab("student")}
            >
              {text[language].studentLogin}
            </button>
            <button
              className={`flex-1 py-4 font-semibold text-lg transition-colors ${
                activeTab === "parent"
                  ? "bg-blue-100 text-blue-900 border-b-2 border-blue-600"
                  : "text-gray-600 hover:text-blue-800 hover:bg-blue-50"
              }`}
              onClick={() => setActiveTab("parent")}
            >
              {text[language].parentLogin}
            </button>
          </div>

          {/* Form Content */}
          <div className="p-10">
            {activeTab === "student" ? (
              <StudentLoginForm language={language} text={text} navigate={navigate} />
            ) : (
              <ParentLoginForm language={language} text={text} navigate={navigate} />
            )}
          </div>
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

// Student Login Form Component
function StudentLoginForm({ language, text, navigate }) {
  const [formData, setFormData] = useState({
    email: "",
    password: ""
  });
  const [message, setMessage] = useState({ type: "", text: "" });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: "", text: "" });
    setLoading(true);

    try {
      const res = await fetch("http://localhost:3000/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const result = await res.json();

      if (res.ok) {
        setMessage({
          type: "success",
          text: `${result.message} - ${text[language].welcome} ${result.role}!`,
        });
        // Save tokens to localStorage or context
        localStorage.setItem("access_token", result.access_token);
        localStorage.setItem("refresh_token", result.refresh_token);
        localStorage.setItem("role", result.role);
        
        // Redirect based on role using navigate
        setTimeout(() => {
          navigate(`/${result.role}-dashboard`);
        }, 1500);
      } else {
        setMessage({ type: "error", text: result.message || "Login failed" });
      }
    } catch (err) {
      setMessage({ type: "error", text: "Network error. Please try again." });
    }

    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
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

      <div className="space-y-6">
        <input
          type="email"
          name="email"
          placeholder={text[language].email}
          value={formData.email}
          onChange={handleChange}
          className="input-modern w-full"
          required
        />
        <input
          type="password"
          name="password"
          placeholder={text[language].password}
          value={formData.password}
          onChange={handleChange}
          className="input-modern w-full"
          required
          minLength={6}
        />
      </div>

      <div className="pt-4">
        <button
          type="submit"
          className="w-full py-4 rounded-xl bg-gradient-to-r from-blue-900 to-blue-600 text-white font-bold shadow-lg hover:shadow-2xl transition duration-300 ease-in-out transform hover:-translate-y-1 active:scale-95 relative disabled:opacity-70 disabled:cursor-not-allowed"
          disabled={loading}
        >
          {loading ? text[language].signingIn : text[language].signInStudent}
        </button>
        
        <div className="text-center mt-6">
          <p className="text-gray-600">
            {text[language].noAccount}{" "}
            <span 
              onClick={() => navigate("/register")}
              className="text-blue-700 font-semibold hover:underline cursor-pointer"
            >
              {text[language].registerHere}
            </span>
          </p>
        </div>
      </div>
    </form>
  );
}

// Parent Login Form Component
function ParentLoginForm({ language, text, navigate }) {
  const [formData, setFormData] = useState({
    email: "",
    studentCode: ""
  });
  const [message, setMessage] = useState({ type: "", text: "" });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: "", text: "" });
    setLoading(true);

    try {
      const res = await fetch("http://localhost:3000/auth/login_parent", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const result = await res.json();

      if (res.ok) {
        setMessage({
          type: "success",
          text: `${result.message}`,
        });
        // Save tokens to localStorage or context
        localStorage.setItem("access_token", result.access_token);
        localStorage.setItem("refresh_token", result.refresh_token);
        localStorage.setItem("role", result.role);
        // localStorage.setItem("student_id", result.studentId);
        
        // Redirect to parent dashboard using navigate
        setTimeout(() => {
          navigate("/parent-dashboard");
        }, 1500);
      } else {
        setMessage({ type: "error", text: result.message || "Login failed" });
      }
    } catch (err) {
      setMessage({ type: "error", text: "Network error. Please try again." });
    }

    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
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

      <div className="space-y-6">
        <input
          type="email"
          name="email"
          placeholder={text[language].studentEmail}
          value={formData.email}
          onChange={handleChange}
          className="input-modern w-full"
          required
        />
        <input
          type="text"
          name="studentCode"
          placeholder={text[language].studentCode}
          value={formData.studentCode}
          onChange={handleChange}
          className="input-modern w-full"
          required
        />
      </div>

      <div className="pt-4">
        <button
          type="submit"
          className="w-full py-4 rounded-xl bg-gradient-to-r from-blue-900 to-blue-600 text-white font-bold shadow-lg hover:shadow-2xl transition duration-300 ease-in-out transform hover:-translate-y-1 active:scale-95 relative disabled:opacity-70 disabled:cursor-not-allowed"
          disabled={loading}
        >
          {loading ? text[language].signingIn : text[language].signInParent}
        </button>
        
        <div className="text-center mt-6">
          <p className="text-gray-600 text-sm">
            {text[language].parentHint}
          </p>
        </div>
      </div>
    </form>
  );
}