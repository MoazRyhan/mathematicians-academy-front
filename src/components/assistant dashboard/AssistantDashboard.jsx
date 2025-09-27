import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_BASE_URL = 'http://localhost:3000/assistant';

const styles = {
    // ... (كل الـ Styles القديمة كما هي)
    container: {
        fontFamily: 'Arial, sans-serif',
        padding: '2rem',
        maxWidth: '900px',
        margin: 'auto',
        direction: 'rtl',
        textAlign: 'right',
        backgroundColor: '#f4f7f9',
        borderRadius: '10px',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
        minHeight: '100vh',
    },
    title: {
        color: '#0a192f',
        textAlign: 'center',
        marginBottom: '1.5rem',
        borderBottom: '2px solid #0056b3',
        paddingBottom: '0.5rem',
    },
    list: {
        listStyle: 'none',
        padding: 0,
    },
    listItem: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '1.25rem',
        marginBottom: '1rem',
        backgroundColor: '#fff',
        borderRadius: '8px',
        boxShadow: '0 2px 5px rgba(0, 0, 0, 0.05)',
        transition: 'transform 0.2s ease-in-out',
        border: '1px solid #e0e7f0',
    },
    listItemHover: {
        transform: 'translateY(-3px)',
    },
    studentInfo: {
        flexGrow: 1,
    },
    studentName: {
        margin: 0,
        fontSize: '1.25rem',
        fontWeight: 'bold',
        color: '#0a192f',
    },
    studentDetails: {
        margin: '0.25rem 0 0',
        fontSize: '0.9rem',
        color: '#555',
    },
    approveButton: {
        padding: '0.75rem 1.5rem',
        fontSize: '1rem',
        fontWeight: 'bold',
        color: '#fff',
        backgroundColor: '#0a192f',
        border: 'none',
        borderRadius: '6px',
        cursor: 'pointer',
        transition: 'background-color 0.3s ease',
    },
    approveButtonHover: {
        backgroundColor: '#0056b3',
    },
    approveButtonDisabled: {
        backgroundColor: '#ccc',
        cursor: 'not-allowed',
    },
    message: {
        textAlign: 'center',
        marginTop: '1.5rem',
        fontSize: '1.1rem',
        color: '#333',
    },
    success: {
        color: '#28a745',
        fontWeight: 'bold',
    },
    error: {
        color: '#dc3545',
        fontWeight: 'bold',
    },
    // ✅ Styles جديدة للـ Modal
    modalOverlay: {
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.9)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
    },
    modalContent: {
        position: 'relative',
        maxWidth: '90%',
        maxHeight: '90%',
        padding: '1rem',
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        borderRadius: '10px',
        textAlign: 'center',
    },
    modalImage: {
        maxWidth: '100%',
        maxHeight: '100%',
        objectFit: 'contain',
        borderRadius: '8px',
    },
    closeButton: {
        position: 'absolute',
        top: '10px',
        right: '10px',
        backgroundColor: 'rgba(255, 255, 255, 0.3)',
        color: '#fff',
        border: 'none',
        borderRadius: '50%',
        width: '30px',
        height: '30px',
        fontSize: '1.5rem',
        cursor: 'pointer',
        transition: 'background-color 0.3s',
    },
};

const AssistantDashboard = () => {
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');
    const [hoveredId, setHoveredId] = useState(null);
    // ✅ حالة جديدة للتحكم في عرض الصورة
    const [modalImage, setModalImage] = useState(null);

    const fetchStudents = async () => {
        setLoading(true);
        setMessage('');
        try {
            const token = localStorage.getItem("access_token");
            if (!token) {
                setMessage('غير مصرح لك بالوصول. يرجى تسجيل الدخول.');
                setLoading(false);
                return;
            }
            const res = await axios.get(`${API_BASE_URL}/get_pending_students`, {
                headers: { access_token: token }
            });
            if (res.status === 200) {
                setStudents(res.data.students);
                setMessage(res.data.message);
            } else {
                setMessage(res.data.message || 'فشل في جلب البيانات.');
            }
        } catch (error) {
            if (error.response) {
                setMessage(error.response.data.message || 'خطأ في السيرفر.');
            } else {
                setMessage('حدث خطأ غير متوقع.');
            }
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = async (studentId) => {
        setMessage('');
        try {
            const token = localStorage.getItem("access_token");
            if (!token) {
                setMessage('غير مصرح لك بالوصول. يرجى تسجيل الدخول.');
                return;
            }
            const res = await axios.post(`${API_BASE_URL}/approve_student`,
                { studentId },
                { headers: { access_token: token } }
            );
            if (res.status === 200) {
                setMessage(res.data.message);
                setStudents(prevStudents => prevStudents.filter(s => s._id !== studentId));
            } else {
                setMessage(res.data.message || 'فشل في قبول الطالب.');
            }
        } catch (error) {
            if (error.response) {
                setMessage(error.response.data.message || 'خطأ في السيرفر.');
            } else {
                setMessage('خطأ في الاتصال. يرجى المحاولة مرة أخرى.');
            }
        }
    };

    useEffect(() => {
        fetchStudents();
    }, []);

    // ✅ دالة لفتح الـ Modal
    const openModal = (imageUrl) => {
        setModalImage(imageUrl);
    };

    // ✅ دالة لإغلاق الـ Modal
    const closeModal = () => {
        setModalImage(null);
    };

    if (loading) {
        return <div style={styles.message}>جاري تحميل قائمة الطلاب...</div>;
    }

    if (students.length === 0) {
        return <div style={{ ...styles.message, ...styles.success }}>لا يوجد طلاب جدد قيد المراجعة حاليًا.</div>;
    }

    return (
        <div style={styles.container}>
            <h1 style={styles.title}>لوحة تحكم المساعد</h1>
            <ul style={styles.list}>
                {students.map(student => (
                    <li
                        key={student._id}
                        style={{ ...styles.listItem, ...(hoveredId === student._id ? styles.listItemHover : {}) }}
                        onMouseEnter={() => setHoveredId(student._id)}
                        onMouseLeave={() => setHoveredId(null)}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                            {student.nationalIdImage?.images?.length > 0 && (
                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                    {student.nationalIdImage.images.map((image, index) => (
                                        <img 
                                            key={index}
                                            src={image.secure_url} 
                                            alt={`صورة ${student.fullName}`} 
                                            style={{ width: '100px', height: '100px', borderRadius: '8px', objectFit: 'cover', cursor: 'pointer' }}
                                            // ✅ إضافة onClick لفتح الـ Modal
                                            onClick={() => openModal(image.secure_url)}
                                        />
                                    ))}
                                </div>
                            )}
                            <div style={styles.studentInfo}>
                                <h3 style={styles.studentName}>{student.fullName}</h3>
                                <p style={styles.studentDetails}>المرحلة: {student.grade}</p>
                                <p style={styles.studentDetails}>المحافظة: {student.governorate}</p>
                                <p style={styles.studentDetails}>رقم ولي الأمر: {student.parentPhoneNumber}</p>
                            </div>
                        </div>
                        <button
                            style={{ ...styles.approveButton, ...(hoveredId === student._id ? styles.approveButtonHover : {}) }}
                            onClick={() => handleApprove(student._id)}
                            disabled={loading}
                        >
                            قبول
                        </button>
                    </li>
                ))}
            </ul>
            {message && (
                <div style={{ ...styles.message, ...(students.length > 0 ? styles.error : styles.success) }}>
                    {message}
                </div>
            )}
            
            {/* ✅ مكون الـ Modal */}
            {modalImage && (
                <div style={styles.modalOverlay} onClick={closeModal}>
                    <div style={styles.modalContent} onClick={e => e.stopPropagation()}>
                        <button style={styles.closeButton} onClick={closeModal}>&times;</button>
                        <img src={modalImage} alt="Fullscreen" style={styles.modalImage} />
                    </div>
                </div>
            )}
        </div>
    );
};

export default AssistantDashboard;