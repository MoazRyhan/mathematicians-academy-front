import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const API_BASE_URL = 'http://localhost:3000/student';

const StudentHomeworksList = () => {
    // 1. ✅ State to hold the combined list
    const [assignments, setAssignments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        const fetchAssignments = async () => {
            setLoading(true);
            setMessage('');
            try {
                const token = localStorage.getItem('access_token');
                if (!token) {
                    setMessage('يجب تسجيل الدخول أولاً.');
                    setLoading(false);
                    return;
                }
                const response = await axios.get(
                    `${API_BASE_URL}/HomeworksAndSections`,
                    {
                        headers: {
                            'access_token': token
                        }
                    }
                );
                // استخدام setAssignments لتخزين القائمة المدمجة
                setAssignments(response.data.homeworks);
            } catch (error) {
                console.error('Error fetching assignments:', error);
                setMessage(error.response?.data?.message || 'فشل في جلب الواجبات والأقسام.');
            } finally {
                setLoading(false);
            }
        };
        fetchAssignments();
    }, []);

    const formatDate = (dateString) => {
        const options = { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' };
        return new Date(dateString).toLocaleDateString('ar-EG', options);
    };

    const handleSubmissionClick = (item) => {
        const submissionUrl = item.type === 'homework'
            ? `/student/submit-homework/${item.session}`
            : `/student/submit-section/${item.session}`;
        navigate(submissionUrl);
    };

    if (loading) {
        return (
            <div style={styles.container}>
                <div style={styles.card}>
                    <p style={styles.loadingMessage}>جاري تحميل الواجبات والأقسام...</p>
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

    // 2. ✅ Filter the combined list into two separate lists
    const homeworks = assignments.filter(item => item.type === 'homework');
    const sections = assignments.filter(item => item.type === 'section');

    return (
        <div style={styles.container}>
            <div style={styles.card}>
                <h2 style={styles.mainTitle}>الواجبات والأقسام المتاحة</h2>

                {/* 3. ✅ Display Homeworks Section */}
                <h3 style={styles.listTitle}>قائمة الواجبات المتاحة</h3>
                {homeworks.length === 0 ? (
                    <p style={styles.noItemsMessage}>لا يوجد واجبات متاحة حاليًا.</p>
                ) : (
                    <div style={styles.assignmentsList}>
                        {homeworks.map((item) => (
                            <div key={item._id} style={styles.assignmentItem}>
                                <h4 style={styles.assignmentTitle}>{item.title}</h4>
                                <p style={styles.assignmentDescription}>{item.description}</p>
                                <div style={styles.infoRow}>
                                    <div style={styles.infoItem}>
                                        <span style={styles.infoLabel}>الأسئلة:</span>
                                        <span>{item.countMCQQuestions + item.countEssayQuestions} سؤال</span>
                                    </div>
                                    <div style={styles.infoItem}>
                                        <span style={styles.infoLabel}>الدرجة الكلية:</span>
                                        <span>{item.totalGrade} درجة</span>
                                    </div>
                                    <div style={styles.infoItem}>
                                        <span style={styles.infoLabel}>النقاط الكلية:</span>
                                        <span>{item.totalPoints} نقطة</span>
                                    </div>
                                </div>
                                <div style={styles.infoRow}>
                                    <div style={styles.infoItem}>
                                        <span style={styles.infoLabel}>الموعد النهائي:</span>
                                        <span style={styles.deadline}>{formatDate(item.deadline)}</span>
                                    </div>
                                </div>
                                <button
                                    style={styles.submitButton}
                                    onClick={() => handleSubmissionClick(item)}
                                >
                                    إرسال الحل
                                </button>
                            </div>
                        ))}
                    </div>
                )}

                <hr style={styles.divider} />

                {/* 3. ✅ Display Sections Section */}
                <h3 style={styles.listTitle}>قائمة الأقسام المتاحة</h3>
                {sections.length === 0 ? (
                    <p style={styles.noItemsMessage}>لا يوجد أقسام متاحة حاليًا.</p>
                ) : (
                    <div style={styles.assignmentsList}>
                        {sections.map((item) => (
                            <div key={item._id} style={styles.assignmentItem}>
                                <h4 style={styles.assignmentTitle}>{item.title}</h4>
                                <p style={styles.assignmentDescription}>{item.description}</p>
                                <div style={styles.infoRow}>
                                    <div style={styles.infoItem}>
                                        <span style={styles.infoLabel}>الأسئلة:</span>
                                        <span>{item.countMCQQuestions + item.countEssayQuestions} سؤال</span>
                                    </div>
                                    <div style={styles.infoItem}>
                                        <span style={styles.infoLabel}>الدرجة الكلية:</span>
                                        <span>{item.totalGrade} درجة</span>
                                    </div>
                                    <div style={styles.infoItem}>
                                        <span style={styles.infoLabel}>النقاط الكلية:</span>
                                        <span>{item.totalPoints} نقطة</span>
                                    </div>
                                </div>
                                <div style={styles.infoRow}>
                                    <div style={styles.infoItem}>
                                        <span style={styles.infoLabel}>الموعد النهائي:</span>
                                        <span style={styles.deadline}>{formatDate(item.deadline)}</span>
                                    </div>
                                </div>
                                <button
                                    style={styles.submitButton}
                                    onClick={() => handleSubmissionClick(item)}
                                >
                                    إرسال الحل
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
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        backgroundColor: '#f0f4f8',
        padding: '20px',
        fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
        direction: 'rtl'
    },
    card: {
        backgroundColor: 'white',
        borderRadius: '16px',
        boxShadow: '0 10px 40px rgba(0, 0, 0, 0.15)',
        padding: '40px',
        width: '100%',
        maxWidth: '900px'
    },
    mainTitle: {
        color: '#2c3e50',
        textAlign: 'center',
        marginBottom: '30px',
        fontSize: '32px',
        fontWeight: '700'
    },
    listTitle: {
        color: '#2980b9',
        textAlign: 'center',
        marginBottom: '20px',
        fontSize: '24px',
        fontWeight: '600'
    },
    loadingMessage: {
        textAlign: 'center',
        padding: '30px',
        fontSize: '18px',
        color: '#7f8c8d'
    },
    errorMessage: {
        textAlign: 'center',
        padding: '30px',
        fontSize: '18px',
        color: '#e74c3c'
    },
    noItemsMessage: {
        textAlign: 'center',
        fontSize: '16px',
        color: '#7f8c8d',
        marginTop: '10px'
    },
    assignmentsList: {
        display: 'grid',
        gap: '25px',
        marginBottom: '40px'
    },
    assignmentItem: {
        backgroundColor: '#ecf0f1',
        borderRadius: '12px',
        padding: '25px',
        border: '1px solid #dfe6e9',
        transition: 'transform 0.3s, box-shadow 0.3s',
        display: 'flex',
        flexDirection: 'column',
        boxShadow: '0 4px 15px rgba(0, 0, 0, 0.05)'
    },
    assignmentTitle: {
        color: '#2980b9',
        fontSize: '24px',
        marginTop: '0',
        marginBottom: '10px',
        fontWeight: '600'
    },
    assignmentDescription: {
        color: '#555',
        fontSize: '16px',
        lineHeight: '1.6',
        marginBottom: '20px'
    },
    infoRow: {
        display: 'flex',
        flexWrap: 'wrap',
        gap: '20px',
        marginBottom: '15px'
    },
    infoItem: {
        backgroundColor: '#dfe6e9',
        borderRadius: '8px',
        padding: '8px 15px',
        fontSize: '14px',
        color: '#2c3e50',
        fontWeight: '500',
        flexGrow: '1'
    },
    infoLabel: {
        fontWeight: 'bold',
        color: '#34495e',
        marginLeft: '8px'
    },
    deadline: {
        color: '#e74c3c',
        fontWeight: '600'
    },
    submitButton: {
        backgroundColor: '#2ecc71',
        color: 'white',
        border: 'none',
        borderRadius: '8px',
        padding: '12px 25px',
        cursor: 'pointer',
        fontSize: '16px',
        fontWeight: '600',
        marginTop: 'auto',
        transition: 'background-color 0.3s',
        alignSelf: 'flex-start'
    },
    divider: {
        border: 0,
        borderTop: '1px solid #bdc3c7',
        margin: '40px 0'
    }
};

export default StudentHomeworksList;