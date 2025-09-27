import React, { useState, useEffect } from "react";
import axios from "axios";

const AccountantData = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const token = localStorage.getItem("access_token");
  const API_URL = "http://localhost:3000/accountant";

  const fetchAccountantData = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await axios.get(`${API_URL}/get_accountant_data`, {
        headers: { access_token: token },
      });
      setData(res.data);
    } catch (err) {
      console.error("Failed to fetch accountant data:", err);
      setError(err.response?.data?.message || "فشل في تحميل البيانات.");
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!token) {
      setLoading(false);
      setError("يجب تسجيل الدخول أولاً.");
      return;
    }
    fetchAccountantData();
  }, [token]);

  if (loading) return <div style={styles.loading}>⏳ جاري تحميل البيانات...</div>;
  if (error) return <div style={styles.error}>{error}</div>;
  if (!data) return <p style={styles.noData}>لا توجد بيانات متاحة.</p>;

  const { user, accountant } = data;

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>📊 بيانات المحاسب</h1>

      {/* بيانات المستخدم */}
      <div style={styles.groupCardWrapper}>
        <h2 style={styles.groupTitle}>👤 بيانات المستخدم</h2>
        <p><strong>الاسم:</strong> {user?.name}</p>
        <p><strong>البريد:</strong> {user?.email}</p>
        <p><strong>رقم الهاتف:</strong> {user?.phoneNumber || "غير متاح"}</p>
      </div>

      {/* بيانات المحاسب */}
      <div style={styles.groupCardWrapper}>
        <h2 style={styles.groupTitle}>📑 تفاصيل المحاسب</h2>
        <p><strong>ID:</strong> {accountant?._id}</p>
        {accountant?.admin && (
          <p>
            <strong>الأدمن:</strong>{" "}
            {accountant.admin.user?.name} ({accountant.admin.user?.email})
          </p>
        )}
      </div>

      {/* الدفعات */}
      <div style={styles.groupCardWrapper}>
        <h2 style={styles.groupTitle}>💵 الدفعات</h2>
        {accountant?.payments?.length > 0 ? (
          <ul style={styles.studentList}>
            {accountant.payments.map((payment) => (
              <li key={payment._id} style={styles.studentItem}>
                <span>
                  المبلغ: {payment.amount} | التاريخ:{" "}
                  {new Date(payment.date).toLocaleDateString()}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p style={styles.noData}>لا توجد دفعات مسجلة.</p>
        )}
      </div>
    </div>
  );
};

const styles = {
  container: {
    fontFamily: "Arial, sans-serif",
    padding: "20px",
    direction: "rtl",
    textAlign: "right",
    maxWidth: "1000px",
    margin: "0 auto",
  },
  title: {
    textAlign: "center",
    color: "#333",
    marginBottom: "30px",
  },
  loading: {
    textAlign: "center",
    padding: "50px",
    fontSize: "18px",
    color: "#555",
  },
  error: {
    color: "#721c24",
    textAlign: "center",
    padding: "15px",
    border: "1px solid #f5c6cb",
    borderRadius: "4px",
    backgroundColor: "#f8d7da",
    marginBottom: "20px",
  },
  groupCardWrapper: {
    border: "2px solid #0056b3",
    borderRadius: "10px",
    padding: "20px",
    marginBottom: "20px",
    backgroundColor: "#e6f7ff",
    boxShadow: "0 4px 8px rgba(0,0,0,0.1)",
  },
  groupTitle: {
    color: "#0056b3",
    borderBottom: "2px solid #007bff",
    paddingBottom: "10px",
    marginBottom: "10px",
  },
  noData: {
    textAlign: "center",
    color: "#888",
    fontStyle: "italic",
    marginTop: "15px",
  },
  studentList: {
    listStyle: "none",
    padding: "0",
    margin: "10px 0 0 0",
  },
  studentItem: {
    padding: "8px",
    borderBottom: "1px solid #f0f0f0",
  },
};

export default AccountantData;
