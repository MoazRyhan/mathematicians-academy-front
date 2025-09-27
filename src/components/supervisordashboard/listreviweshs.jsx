import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const ListReviwes = () => {
    const [submissions, setSubmissions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const navigate = useNavigate();
    const token = localStorage.getItem('access_token');
    const API_URL = 'http://localhost:3000/supervisor';

    useEffect(() => {
        const fetchSubmissions = async () => {
            if (!token) {
                setError('يجب تسجيل الدخول أولاً.');
                setLoading(false);
                return;
            }
            try {
                // استدعاء الخدمة التي تجلب قائمة التسليمات قيد المراجعة
                const res = await axios.get(`${API_URL}/submissions_review`, {
                    headers: { access_token: token }
                });
                setSubmissions(res.data.submissions);
            } catch (err) {
                console.error("Failed to fetch submissions for review:", err);
                setError(err.response?.data?.message || 'فشل في تحميل قائمة التسليمات.');
            } finally {
                setLoading(false);
            }
        };

        fetchSubmissions();
    }, [token]);

    const handleItemClick = (submissionId) => {
        // الانتقال إلى صفحة المراجعة التفصيلية عند الضغط على عنصر في القائمة
        navigate(`/supervisors/review/${submissionId}`);
    };

    if (loading) return <div style={{ textAlign: 'center', marginTop: '50px' }}>جاري تحميل التسليمات...</div>;
    if (error) return <div style={{ color: 'red', textAlign: 'center', marginTop: '50px' }}>خطأ: {error}</div>;

    return (
        <div style={{ padding: '20px', maxWidth: '900px', margin: 'auto', fontFamily: 'Arial, sans-serif' }}>
            <h2 style={{ textAlign: 'center', color: '#004d99', marginBottom: '30px' }}>قائمة التسليمات للمراجعة</h2>
            
            {submissions.length === 0 ? (
                <div style={{ textAlign: 'center', fontSize: '1.2em', color: '#555' }}>
                    لا توجد تسليمات جديدة في انتظار المراجعة حاليًا.
                </div>
            ) : (
                <ul style={{ listStyleType: 'none', padding: 0 }}>
                    {submissions.map((submission) => (
                        <li 
                            key={submission._id} 
                            onClick={() => handleItemClick(submission._id)} 
                            style={{ 
                                padding: '20px', 
                                border: '1px solid #ccc', 
                                borderRadius: '8px', 
                                marginBottom: '15px', 
                                cursor: 'pointer', 
                                transition: 'background-color 0.3s',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center'
                            }}
                            onMouseOver={e => e.currentTarget.style.backgroundColor = '#f0f8ff'}
                            onMouseOut={e => e.currentTarget.style.backgroundColor = 'white'}
                        >
                            <div>
                                <h3>
                                    {submission.homework?.title || submission.section?.title}
                                </h3>
                                <p style={{ margin: '5px 0', color: '#555' }}>
                                    الطالب: {submission.student?.fullName}
                                </p>
                                <p style={{ margin: 0, color: '#777', fontSize: '0.9em' }}>
                                    تم التصحيح بواسطة: {submission.correctedBy?.user?.fullName || 'غير معروف'}
                                </p>
                            </div>
                            <span style={{ color: '#007bff', fontWeight: 'bold' }}>
                                مراجعة
                            </span>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
};

export default ListReviwes;