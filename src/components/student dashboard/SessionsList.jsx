import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const API_BASE_URL = 'http://localhost:3000/student';

const StudentSessionsList = () => {
    const [sessions, setSessions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchSessions = async () => {
            setLoading(true);
            setError(null);
            
            // ⚠️ لم يعد هناك حاجة للتحقق من الـ token هنا، لأنه يتم التعامل معه في ProtectedRoute
            const accessToken = localStorage.getItem('access_token');
            
            try {
                const response = await axios.get(
                    `${API_BASE_URL}/get_sessions_list`,
                    {
                        headers: {
                            'access_token': accessToken,
                        },
                    }
                );
                setSessions(response.data.sessions);
            } catch (err) {
                console.error("Error fetching sessions:", err);
                // ⚠️ لم يعد هناك حاجة لإعادة التوجيه إلى login
                setError(err.response?.data?.message || 'Failed to load sessions. Please try again.');
            } finally {
                setLoading(false);
            }
        };

        fetchSessions();
    }, []); // ⚠️ قم بإزالة [navigate] لأنه لم يعد مستخدمًا

    const handleOpenSession = (sessionId) => {
        // ⚠️ تعديل المسار ليتوافق مع المسار الجديد في App.js
        navigate(`/session/${sessionId}`);
    };

    if (loading) {
        return (
            <div style={{ padding: '2rem', textAlign: 'center', fontSize: '1.25rem', color: '#4A5568' }}>
                Loading sessions...
            </div>
        );
    }

    if (error) {
        return (
            <div style={{ padding: '2rem', textAlign: 'center', color: '#E53E3E', backgroundColor: '#FED7D7', borderRadius: '0.5rem' }}>
                Error: {error}
            </div>
        );
    }

    return (
        <div style={{ fontFamily: 'sans-serif', padding: '2rem', backgroundColor: '#F7FAFC' }}>
            <h1 style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#2C5282', textAlign: 'center', marginBottom: '1.5rem' }}>
                Your Available Sessions
            </h1>
            {sessions.length === 0 ? (
                <p style={{ textAlign: 'center', fontSize: '1.125rem', color: '#718096' }}>No sessions found for your grade and division.</p>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
                    {sessions.map(session => (
                        <div key={session._id} style={{
                            backgroundColor: '#fff',
                            borderRadius: '0.75rem',
                            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
                            padding: '1.5rem',
                            transition: 'transform 0.2s',
                            cursor: 'pointer',
                        }} onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-5px)'} onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}>
                            <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#2D3748', marginBottom: '0.5rem' }}>
                                {session.title}
                            </h2>
                            <p style={{ color: '#4A5568', marginBottom: '0.25rem' }}>
                                <strong>Subject:</strong> {session.mathBranch}
                            </p>
                            <p style={{ color: '#4A5568', marginBottom: '0.25rem' }}>
                                <strong>Teacher:</strong> {session.createdByTeacher}
                            </p>
                            <p style={{ color: '#4A5568' }}>
                                <strong>Date:</strong> {session.createdAt}
                            </p>
                            <button 
                                onClick={() => handleOpenSession(session._id)}
                                style={{
                                    marginTop: '1rem',
                                    padding: '0.75rem 1.5rem',
                                    borderRadius: '0.5rem',
                                    backgroundColor: '#3182CE',
                                    color: '#fff',
                                    fontWeight: 'bold',
                                    border: 'none',
                                    cursor: 'pointer',
                                    transition: 'background-color 0.2s',
                                    width: '100%'
                                }}
                                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#2B6CB0'}
                                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#3182CE'}
                            >
                                Open Session
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default StudentSessionsList;