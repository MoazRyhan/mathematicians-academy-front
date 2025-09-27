import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
const API_URL = "http://localhost:3000/student"
const SubmitHomeworkPage = () => {
    // 1. استخدام Hooks من React Router
    const { sessionId } = useParams();
    const navigate = useNavigate();

    // 2. إدارة حالة الكومبونانت
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [isSuccess, setIsSuccess] = useState(false);

    // 3. التعامل مع اختيار الملف
    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];
        if (selectedFile && selectedFile.type !== 'application/pdf') {
            setMessage('يرجى اختيار ملف PDF فقط.');
            setFile(null);
            setIsSuccess(false);
        } else {
            setFile(selectedFile);
            setMessage('');
            setIsSuccess(false);
        }
    };

    // 4. التعامل مع عملية الإرسال
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!file) {
            setMessage('يرجى اختيار ملف قبل الإرسال.');
            setIsSuccess(false);
            return;
        }

        setLoading(true);
        setMessage('');

        const formData = new FormData();
        // هذا هو التعديل. تم تغيير الاسم ليطابق ما هو موجود في الواجهة الخلفية
        formData.append('HomeworkPDF', file);

        try {
            const token = localStorage.getItem('access_token');
            if (!token) {
                setMessage('يجب تسجيل الدخول أولاً لإرسال الواجب.');
                setIsSuccess(false);
                return;
            }

            const response = await axios.post(
                `${API_URL}/submit_homework/${sessionId}`,
                formData,
                {
                    headers: {
                        'Content-Type': 'multipart/form-data',
                        'access_token': token
                    },
                }
            );

            if (response.status === 201) {
                setMessage('✅ تم إرسال الواجب بنجاح.');
                setIsSuccess(true);
                setFile(null);
                setTimeout(() => navigate('/student/homeworks'), 2000);
            }
        } catch (error) {
            console.error("Error submitting homework:", error);
            const errorMessage = error.response?.data?.message || 'حدث خطأ أثناء إرسال الواجب. يرجى المحاولة مرة أخرى.';
            setMessage(errorMessage);
            setIsSuccess(false);
        } finally {
            setLoading(false);
        }
    };

    // 5. هيكل HTML (JSX) والتصميم
    return (
        <div style={styles.container}>
            <div style={styles.card}>
                <h2 style={styles.title}>إرسال حل الواجب</h2>
                <p style={styles.subtitle}>يرجى إرفاق ملف PDF للحل الخاص بك.</p>

                <form onSubmit={handleSubmit} style={styles.form}>
                    <div style={styles.fileInputContainer}>
                        <label htmlFor="file-upload" style={styles.fileInputLabel}>
                            {file ? `الملف المختار: ${file.name}` : 'اضغط هنا لاختيار ملف PDF'}
                        </label>
                        <input
                            id="file-upload"
                            type="file"
                            accept="application/pdf"
                            onChange={handleFileChange}
                            style={styles.fileInput}
                        />
                    </div>
                    {message && (
                        <p style={{
                            ...styles.message,
                            ...(isSuccess ? styles.successMessage : styles.errorMessage)
                        }}>
                            {message}
                        </p>
                    )}
                    <button
                        type="submit"
                        disabled={loading || !file}
                        style={{
                            ...styles.submitButton,
                            ...(loading || !file ? styles.disabledButton : {})
                        }}
                    >
                        {loading ? 'جاري الإرسال...' : 'إرسال الواجب'}
                    </button>
                </form>
            </div>
        </div>
    );
};

// 6. تعريف كائنات التصميم (Styles)
const styles = {
    container: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        backgroundColor: '#f0f4f8',
        fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
        direction: 'rtl',
        padding: '20px'
    },
    card: {
        backgroundColor: 'white',
        borderRadius: '12px',
        boxShadow: '0 10px 30px rgba(0, 0, 0, 0.1)',
        padding: '30px',
        width: '100%',
        maxWidth: '500px',
        textAlign: 'center'
    },
    title: {
        color: '#2c3e50',
        fontSize: '28px',
        fontWeight: '600',
        marginBottom: '10px'
    },
    subtitle: {
        color: '#7f8c8d',
        fontSize: '16px',
        marginBottom: '20px'
    },
    form: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '20px'
    },
    fileInputContainer: {
        width: '100%',
        border: '2px dashed #bdc3c7',
        borderRadius: '8px',
        padding: '30px 20px',
        cursor: 'pointer',
        transition: 'border-color 0.3s'
    },
    fileInputLabel: {
        color: '#34495e',
        fontWeight: '500',
        fontSize: '18px',
        display: 'block'
    },
    fileInput: {
        display: 'none'
    },
    submitButton: {
        backgroundColor: '#2ecc71',
        color: 'white',
        border: 'none',
        borderRadius: '8px',
        padding: '14px 25px',
        cursor: 'pointer',
        fontSize: '16px',
        fontWeight: '600',
        width: '100%',
        transition: 'background-color 0.3s'
    },
    disabledButton: {
        backgroundColor: '#bdc3c7',
        cursor: 'not-allowed'
    },
    message: {
        padding: '12px 15px',
        borderRadius: '6px',
        width: '100%',
        textAlign: 'center',
        border: '1px solid'
    },
    successMessage: {
        backgroundColor: '#d4edda',
        color: '#155724',
        borderColor: '#c3e6cb'
    },
    errorMessage: {
        backgroundColor: '#f8d7da',
        color: '#721c24',
        borderColor: '#f5c6cb'
    }
};

export default SubmitHomeworkPage;