import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const API_BASE_URL = "http://localhost:3000/student";

const StudentExamsList = () => {
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchExams = async () => {
      setLoading(true);
      setMessage("");
      try {
        const token = localStorage.getItem("access_token");
        if (!token) {
          setMessage("يجب تسجيل الدخول أولاً.");
          setLoading(false);
          return;
        }

        const response = await axios.get(`${API_BASE_URL}/get_exams`, {
          headers: { access_token: token },
        });

        setExams(response.data.exams || []);
      } catch (error) {
        console.error("Error fetching exams:", error);
        setMessage(
          error.response?.data?.message || "فشل في جلب الامتحانات الشهرية."
        );
      } finally {
        setLoading(false);
      }
    };
    fetchExams();
  }, []);

  const formatDate = (dateString) => {
    if (!dateString) return "غير محدد";
    const options = {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    };
    return new Date(dateString).toLocaleDateString("ar-EG", options);
  };

  // 🔹 عدلنا هنا: بدل ما يوديك على /student/exam/:id 
  // دلوقتي هيدخلك على صفحة SubmitExamPage
  const handleExamClick = (examId) => {
    navigate(`/student/submit-exam/${examId}`);
  };

  if (loading) {
    return (
      <div style={styles.container}>
        <div style={styles.card}>
          <p style={styles.loadingMessage}>جاري تحميل الامتحانات...</p>
        </div>
      </div>
    );
  }

  if (message) {
    return (
      <div style={styles.container}>
        <div style={styles.card}>
          <p style={styles.errorMessage}>{message}</p>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.mainTitle}>الامتحانات و الاسيمنتس المتاحة</h2>

        {exams.length === 0 ? (
          <p style={styles.noItemsMessage}>لا يوجد امتحانات متاحة حاليًا.</p>
        ) : (
          <div style={styles.assignmentsList}>
            {exams.map((exam) => (
              <div key={exam._id} style={styles.assignmentItem}>
                <h4 style={styles.assignmentTitle}>{exam.title || "امتحان"}</h4>
                <p style={styles.assignmentDescription}>
                  {exam.description || "بدون وصف"}
                </p>
                <div style={styles.infoRow}>
                  <div style={styles.infoItem}>
                    <span style={styles.infoLabel}>المادة:</span>
                    <span>{exam.subject || "غير محدد"}</span>
                  </div>
                  <div style={styles.infoItem}>
                    <span style={styles.infoLabel}>الصف:</span>
                    <span>{exam.grade}</span>
                  </div>
                  <div style={styles.infoItem}>
                    <span style={styles.infoLabel}>الشعبة:</span>
                    <span>{exam.division}</span>
                  </div>
                </div>
                <div style={styles.infoRow}>
                  <div style={styles.infoItem}>
                    <span style={styles.infoLabel}>موعد البداية:</span>
                    <span>{formatDate(exam.startTime)}</span>
                  </div>
                  <div style={styles.infoItem}>
                    <span style={styles.infoLabel}>موعد النهاية:</span>
                    <span>{formatDate(exam.endTime)}</span>
                  </div>
                </div>
                <button
                  style={styles.submitButton}
                  onClick={() => handleExamClick(exam._id)}
                >
                  بدء الامتحان
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const styles = {
  container: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    minHeight: "100vh",
    backgroundColor: "#f0f4f8",
    padding: "20px",
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    direction: "rtl",
  },
  card: {
    backgroundColor: "white",
    borderRadius: "16px",
    boxShadow: "0 10px 40px rgba(0, 0, 0, 0.15)",
    padding: "40px",
    width: "100%",
    maxWidth: "900px",
  },
  mainTitle: {
    color: "#2c3e50",
    textAlign: "center",
    marginBottom: "30px",
    fontSize: "32px",
    fontWeight: "700",
  },
  loadingMessage: {
    textAlign: "center",
    padding: "30px",
    fontSize: "18px",
    color: "#7f8c8d",
  },
  errorMessage: {
    textAlign: "center",
    padding: "30px",
    fontSize: "18px",
    color: "#e74c3c",
  },
  noItemsMessage: {
    textAlign: "center",
    fontSize: "16px",
    color: "#7f8c8d",
    marginTop: "10px",
  },
  assignmentsList: {
    display: "grid",
    gap: "25px",
    marginBottom: "40px",
  },
  assignmentItem: {
    backgroundColor: "#ecf0f1",
    borderRadius: "12px",
    padding: "25px",
    border: "1px solid #dfe6e9",
    transition: "transform 0.3s, box-shadow 0.3s",
    display: "flex",
    flexDirection: "column",
    boxShadow: "0 4px 15px rgba(0, 0, 0, 0.05)",
  },
  assignmentTitle: {
    color: "#2980b9",
    fontSize: "24px",
    marginTop: "0",
    marginBottom: "10px",
    fontWeight: "600",
  },
  assignmentDescription: {
    color: "#555",
    fontSize: "16px",
    lineHeight: "1.6",
    marginBottom: "20px",
  },
  infoRow: {
    display: "flex",
    flexWrap: "wrap",
    gap: "20px",
    marginBottom: "15px",
  },
  infoItem: {
    backgroundColor: "#dfe6e9",
    borderRadius: "8px",
    padding: "8px 15px",
    fontSize: "14px",
    color: "#2c3e50",
    fontWeight: "500",
    flexGrow: "1",
  },
  infoLabel: {
    fontWeight: "bold",
    color: "#34495e",
    marginLeft: "8px",
  },
  submitButton: {
    backgroundColor: "#2ecc71",
    color: "white",
    border: "none",
    borderRadius: "8px",
    padding: "12px 25px",
    cursor: "pointer",
    fontSize: "16px",
    fontWeight: "600",
    marginTop: "auto",
    transition: "background-color 0.3s",
    alignSelf: "flex-start",
  },
};

export default StudentExamsList;
