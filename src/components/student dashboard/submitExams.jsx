import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";

const API_URL = "http://localhost:3000/student";

const SubmitExamPage = () => {
  const { examId } = useParams();
  const navigate = useNavigate();

  const [exam, setExam] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);
  const [timeLeft, setTimeLeft] = useState(null);

  useEffect(() => {
    const fetchExam = async () => {
      try {
        const token = localStorage.getItem("access_token");
        const res = await axios.get(`${API_URL}/exam/${examId}`, {
          headers: { access_token: token },
        });

        let allQuestions = [];

        if (res.data.exam.questions?.questionBank) {
          res.data.exam.questions.questionBank.forEach((group) =>
            group.questions.forEach((q) =>
              allQuestions.push({ ...q, groupName: group.questionsGroupName })
            )
          );
        }

        if (res.data.exam.questions?.multipleChoices) {
          allQuestions = [
            ...allQuestions,
            ...res.data.exam.questions.multipleChoices,
          ];
        }

        if (res.data.exam.questions?.essay) {
          allQuestions = [...allQuestions, ...res.data.exam.questions.essay];
        }

        setAnswers(allQuestions.map((q) => ({ questionId: q._id, answer: "" })));
        setExam({ ...res.data.exam, allQuestions });

        // ⏳ لو فيه وقت محدد نبدأ العداد
        if (res.data.exam.duration) {
          setTimeLeft(res.data.exam.duration * 60);
        }
      } catch (err) {
        console.error("Error fetching exam:", err);
        setMessage("تعذر تحميل بيانات الامتحان.");
      }
    };
    fetchExam();
  }, [examId]);

  // العداد
  useEffect(() => {
    if (!timeLeft) return;
    if (timeLeft <= 0) {
      autoSubmit();
      return;
    }
    const timer = setInterval(() => setTimeLeft((prev) => prev - 1), 1000);
    return () => clearInterval(timer);
  }, [timeLeft]);

  // تجهيز الإجابات (إضافة إجابة افتراضية لو السؤال مش محلول)
  const prepareFinalAnswers = () => {
    return answers.map((a) => {
      if (a.answer.trim() !== "") return a;

      const q = exam.allQuestions.find((q) => q._id === a.questionId);

      if (!q) return { ...a, answer: "N/A" };

      if (q.options && q.options.length > 0) {
        return { ...a, answer: q.options[0] }; // أول اختيار
      }

      return { ...a, answer: "N/A" }; // essay
    });
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile && selectedFile.type !== "application/pdf") {
      setMessage("يرجى اختيار ملف PDF فقط.");
      setFile(null);
      return;
    }
    setFile(selectedFile);
    setMessage("");
  };

  const handleAnswerChange = (qId, value) => {
    setAnswers((prev) =>
      prev.map((a) => (a.questionId === qId ? { ...a, answer: value } : a))
    );
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();

    if (!file) {
      setMessage("⚠️ يجب رفع ملف PDF.");
      setIsSuccess(false);
      return;
    }

    setLoading(true);
    setMessage("");

    const formData = new FormData();
    formData.append("ExamPDF", file);
    formData.append("answers", JSON.stringify(prepareFinalAnswers()));

    try {
      const token = localStorage.getItem("access_token");
      const res = await axios.post(
        `${API_URL}/submit_exam/${examId}`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
            access_token: token,
          },
        }
      );

      if (res.status === 201) {
        setMessage("✅ تم إرسال الامتحان بنجاح.");
        setIsSuccess(true);
        setTimeout(() => navigate("/student/exams"), 2000);
      }
    } catch (err) {
      console.error("Error submitting exam:", err);
      setMessage(err.response?.data?.message || "فشل إرسال الامتحان.");
      setIsSuccess(false);
    } finally {
      setLoading(false);
    }
  };

  // إرسال تلقائي عند انتهاء الوقت
  const autoSubmit = async () => {
    const formData = new FormData();
    formData.append(
      "ExamPDF",
      file || new Blob([], { type: "application/pdf" })
    );
    formData.append("answers", JSON.stringify(prepareFinalAnswers()));

    try {
      await axios.post(`${API_URL}/submit_exam/${examId}`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          access_token: localStorage.getItem("access_token"),
        },
      });
      setMessage("⏳ انتهى الوقت! تم إرسال الامتحان تلقائيًا.");
      setIsSuccess(true);
      setTimeout(() => navigate("/student/exams"), 2000);
    } catch (err) {
      console.error("Error auto submitting exam:", err);
      setMessage("⚠️ فشل الإرسال التلقائي.");
      setIsSuccess(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.title}>📘 إرسال حل الامتحان</h2>

        {timeLeft !== null && (
          <div style={styles.timer}>
            ⏳ الوقت المتبقي: {Math.floor(timeLeft / 60)}:{timeLeft % 60}
          </div>
        )}

        {exam ? (
          <form onSubmit={handleSubmit} style={styles.form}>
            {/* رفع ملف PDF */}
            <div style={styles.fileInputContainer}>
              <label htmlFor="file-upload" style={styles.fileInputLabel}>
                {file ? `📄 ${file.name}` : "📂 اضغط لاختيار ملف PDF"}
              </label>
              <input
                id="file-upload"
                type="file"
                accept="application/pdf"
                onChange={handleFileChange}
                style={styles.fileInput}
              />
            </div>

            {/* عرض الأسئلة */}
            <div style={styles.answersBox}>
              {exam.allQuestions?.map((q, idx) => (
                <div key={q._id} style={styles.questionCard}>
                  <h4 style={styles.questionTitle}>
                    {idx + 1}. {q.questionText}
                  </h4>
                  <p style={styles.meta}>
                    الدرجة: {q.grade} | النقاط: {q.point}
                  </p>
                  {q.groupName && (
                    <p style={styles.groupName}>🏷️ سؤال من قسم {q.groupName}</p>
                  )}

                  {q.options && q.options.length > 0 ? (
                    <div style={styles.optionsGrid}>
                      {q.options.map((opt, i) => (
                        <label
                          key={i}
                          style={{
                            ...styles.optionButton,
                            ...(answers.find((a) => a.questionId === q._id)
                              ?.answer === opt
                              ? styles.optionSelected
                              : {}),
                          }}
                        >
                          <input
                            type="radio"
                            name={q._id}
                            value={opt}
                            checked={
                              answers.find((a) => a.questionId === q._id)
                                ?.answer === opt
                            }
                            onChange={() => handleAnswerChange(q._id, opt)}
                            style={{ display: "none" }}
                          />
                          {opt}
                        </label>
                      ))}
                    </div>
                  ) : (
                    <textarea
                      rows="4"
                      placeholder="✏️ اكتب إجابتك هنا"
                      value={
                        answers.find((a) => a.questionId === q._id)?.answer || ""
                      }
                      onChange={(e) => handleAnswerChange(q._id, e.target.value)}
                      style={styles.textarea}
                    />
                  )}
                </div>
              ))}
            </div>

            {message && (
              <p
                style={{
                  ...styles.message,
                  ...(isSuccess ? styles.successMessage : styles.errorMessage),
                }}
              >
                {message}
              </p>
            )}

            <button
              type="submit"
              disabled={loading || !file}
              style={{
                ...styles.submitButton,
                ...(loading || !file ? styles.disabledButton : {}),
              }}
            >
              {loading ? "⏳ جاري الإرسال..." : "🚀 إرسال الامتحان"}
            </button>
          </form>
        ) : (
          <p>⏳ جاري تحميل بيانات الامتحان...</p>
        )}
      </div>
    </div>
  );
};

const styles = {
  container: {
    display: "flex",
    justifyContent: "center",
    background: "#eef2f7",
    minHeight: "100vh",
    padding: "20px",
    direction: "rtl",
  },
  card: {
    background: "#fff",
    padding: "30px",
    borderRadius: "15px",
    boxShadow: "0 6px 25px rgba(0,0,0,0.1)",
    maxWidth: "900px",
    width: "100%",
  },
  title: {
    fontSize: "26px",
    marginBottom: "20px",
    textAlign: "center",
    color: "#2c3e50",
  },
  timer: {
    fontSize: "18px",
    marginBottom: "20px",
    textAlign: "center",
    color: "red",
    fontWeight: "bold",
  },
  form: { display: "flex", flexDirection: "column", gap: "25px" },
  fileInputContainer: {
    border: "2px dashed #3498db",
    padding: "20px",
    textAlign: "center",
    borderRadius: "10px",
    background: "#f8fbff",
  },
  fileInputLabel: { cursor: "pointer", fontSize: "16px", color: "#2980b9" },
  fileInput: { display: "none" },
  answersBox: { display: "flex", flexDirection: "column", gap: "20px" },
  questionCard: {
    background: "#fdfdfd",
    border: "1px solid #ddd",
    borderRadius: "12px",
    padding: "20px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.05)",
  },
  questionTitle: { fontSize: "18px", marginBottom: "8px", color: "#2c3e50" },
  meta: { fontSize: "14px", color: "#7f8c8d", marginBottom: "10px" },
  groupName: { fontSize: "13px", color: "#16a085", marginBottom: "10px" },
  optionsGrid: { display: "flex", flexWrap: "wrap", gap: "10px" },
  optionButton: {
    padding: "10px 15px",
    border: "1px solid #3498db",
    borderRadius: "8px",
    cursor: "pointer",
    flex: "1 1 45%",
    textAlign: "center",
    background: "#fff",
    transition: "all 0.3s ease",
  },
  optionSelected: {
    background: "#3498db",
    color: "#fff",
    fontWeight: "bold",
  },
  textarea: {
    width: "100%",
    padding: "12px",
    borderRadius: "8px",
    border: "1px solid #ccc",
    fontSize: "15px",
  },
  submitButton: {
    background: "#27ae60",
    color: "#fff",
    padding: "14px",
    fontSize: "18px",
    border: "none",
    borderRadius: "10px",
    cursor: "pointer",
    transition: "all 0.3s ease",
  },
  disabledButton: { background: "#ccc", cursor: "not-allowed" },
  message: { padding: "12px", borderRadius: "6px", textAlign: "center" },
  successMessage: { background: "#d4edda", color: "#155724" },
  errorMessage: { background: "#f8d7da", color: "#721c24" },
};

export default SubmitExamPage;
