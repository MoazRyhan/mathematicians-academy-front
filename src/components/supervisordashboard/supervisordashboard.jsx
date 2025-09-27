import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FaUserCircle, FaStar, FaUsers, FaTasks } from 'react-icons/fa';

const SupervisorDashboard = () => {
    const [supervisorData, setSupervisorData] = useState(null);
    const [assistantsData, setAssistantsData] = useState([]);
    const [groupsData, setGroupsData] = useState([]); // ✅ Add state for groups
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const token = localStorage.getItem('access_token');
    const API_URL = 'http://localhost:3000/supervisor';

    useEffect(() => {
        const fetchDashboardData = async () => {
            if (!token) {
                setError('يجب تسجيل الدخول أولاً.');
                setLoading(false);
                return;
            }

            try {
                const supervisorRes = await axios.get(`${API_URL}/get_supervisor_data`, {
                    headers: { access_token: token }
                });

                const assistantsRes = await axios.get(`${API_URL}/get_supervisor_assistants`, {
                    headers: { access_token: token }
                });

                setSupervisorData(supervisorRes.data);
                setAssistantsData(assistantsRes.data.assistants);
                setGroupsData(assistantsRes.data.groups); // ✅ Set groups data from the response
                
            } catch (err) {
                console.error("Failed to fetch dashboard data:", err);
                setError(err.response?.data?.message || 'فشل في تحميل البيانات.');
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, [token]);

    const renderLoadingState = () => (
        <div style={styles.loadingContainer}>
            <div style={styles.spinner}></div>
            <p style={styles.loadingText}>جاري تحميل لوحة التحكم...</p>
        </div>
    );

    const renderErrorState = () => (
        <div style={styles.errorContainer}>
            <p style={styles.errorMessage}>{error}</p>
        </div>
    );

    if (loading) return renderLoadingState();
    if (error) return renderErrorState();

    const { user, supervisor } = supervisorData;

    return (
        <div style={styles.dashboardContainer}>
            <div style={styles.header}>
                <div style={styles.headerContent}>
                    <FaUserCircle size={80} color="#3498db" />
                    <div style={styles.headerText}>
                        <h1 style={styles.welcomeTitle}>أهلاً بك، {user?.fullName || 'مشرف'}</h1>
                        <p style={styles.subtitle}>لوحة تحكم المشرف</p>
                    </div>
                </div>
            </div>

            <div style={styles.statsSection}>
                <div style={styles.statCard}>
                    <FaUsers size={40} color="#27ae60" />
                    <div style={styles.statInfo}>
                        <p style={styles.statLabel}>عدد المساعدين</p>
                        <span style={styles.statValue}>{assistantsData.length}</span>
                    </div>
                </div>
                <div style={styles.statCard}>
                    <FaStar size={40} color="#f1c40f" />
                    <div style={styles.statInfo}>
                        <p style={styles.statLabel}>أداء المشرف</p>
                        <span style={styles.statValue}>{supervisor.performanceScore || 'N/A'}</span>
                    </div>
                </div>
                <div style={styles.statCard}>
                    <FaTasks size={40} color="#e67e22" />
                    <div style={styles.statInfo}>
                        <p style={styles.statLabel}>طلبات المساعدين</p>
                        <span style={styles.statValue}>{supervisor.assistantRequest.length}</span>
                    </div>
                </div>
            </div>

            <div style={styles.mainContent}>
                {/* قسم أداء المساعدين */}
                <div style={styles.sectionCard}>
                    <h2 style={styles.sectionTitle}>المساعدين</h2>
                    <ul style={styles.list}>
                        {assistantsData.length > 0 ? (
                            assistantsData.map(assistant => (
                                <li key={assistant._id} style={styles.listItem}>
                                    <div style={styles.listItemHeader}>
                                        <span style={styles.listItemTitle}>
                                            {/* ✅ Now we display the assistant's name */}
                                            المساعد: {assistant.user.fullName}
                                        </span>
                                    </div>
                                    <span style={styles.listItemDetails}>
                                        مستوى الأداء: <span style={styles.performanceScore}>{assistant.performanceScore || 'N/A'}</span>
                                    </span>
                                </li>
                            ))
                        ) : (
                            <p style={styles.noDataMessage}>لا يوجد مساعدين متاحين حاليًا.</p>
                        )}
                    </ul>
                </div>

                {/* قسم المجموعات */}
                <div style={styles.sectionCard}>
                    <h2 style={styles.sectionTitle}>المجموعات المتاحة</h2>
                    <ul style={styles.list}>
                        {/* ⚠️ يجب أن نستخدم groupsData بدلاً من supervisor.groups */}
                        {groupsData && groupsData.length > 0 ? (
                            groupsData.map(group => (
                                <li key={group._id} style={styles.listItem}>
                                    <div style={styles.listItemHeader}>
                                        <span style={styles.listItemTitle}>المجموعة: {group.name}</span>
                                    </div>
                                    <span style={styles.listItemDetails}>
                                        عدد الطلاب: {group.students.length}
                                    </span>
                                </li>
                            ))
                        ) : (
                            <p style={styles.noDataMessage}>لا يوجد مجموعات متاحة حاليًا.</p>
                        )}
                    </ul>
                </div>
            </div>
        </div>
    );
};

const styles = {
    dashboardContainer: {
        fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
        direction: 'rtl',
        backgroundColor: '#f0f4f8',
        padding: '20px',
        minHeight: '100vh',
    },
    header: {
        backgroundColor: '#ffffff',
        padding: '30px',
        borderRadius: '16px',
        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.1)',
        display: 'flex',
        justifyContent: 'center',
        marginBottom: '25px',
    },
    headerContent: {
        display: 'flex',
        alignItems: 'center',
        gap: '20px',
        textAlign: 'right',
    },
    headerText: {
        display: 'flex',
        flexDirection: 'column',
    },
    welcomeTitle: {
        fontSize: '2.5rem',
        color: '#2c3e50',
        margin: '0',
        fontWeight: '700',
    },
    subtitle: {
        fontSize: '1.2rem',
        color: '#7f8c8d',
        margin: '5px 0 0',
    },
    statsSection: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
        gap: '20px',
        marginBottom: '25px',
    },
    statCard: {
        backgroundColor: '#ffffff',
        padding: '20px',
        borderRadius: '12px',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)',
        display: 'flex',
        alignItems: 'center',
        gap: '15px',
    },
    statInfo: {
        display: 'flex',
        flexDirection: 'column',
        textAlign: 'right',
    },
    statLabel: {
        fontSize: '1rem',
        color: '#7f8c8d',
        margin: '0',
    },
    statValue: {
        fontSize: '2rem',
        fontWeight: '700',
        color: '#2c3e50',
    },
    mainContent: {
        display: 'grid',
        gridTemplateColumns: '1fr',
        gap: '20px',
    },
    sectionCard: {
        backgroundColor: '#ffffff',
        padding: '25px',
        borderRadius: '12px',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)',
    },
    sectionTitle: {
        fontSize: '1.5rem',
        color: '#34495e',
        borderBottom: '2px solid #ecf0f1',
        paddingBottom: '10px',
        marginBottom: '20px',
        fontWeight: '600',
    },
    list: {
        listStyle: 'none',
        padding: '0',
        margin: '0',
    },
    listItem: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '15px 0',
        borderBottom: '1px solid #dfe6e9',
    },
    listItemHeader: {
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
    },
    listItemTitle: {
        fontSize: '1.1rem',
        color: '#2c3e50',
        fontWeight: '600',
    },
    listItemDetails: {
        fontSize: '1rem',
        color: '#7f8c8d',
    },
    performanceScore: {
        color: '#27ae60',
        fontWeight: '700',
    },
    noDataMessage: {
        color: '#95a5a6',
        textAlign: 'center',
        padding: '20px',
        fontSize: '1rem',
    },
    loadingContainer: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
    },
    spinner: {
        border: '4px solid rgba(0, 0, 0, 0.1)',
        borderTop: '4px solid #3498db',
        borderRadius: '50%',
        width: '50px',
        height: '50px',
        animation: 'spin 1s linear infinite',
    },
    loadingText: {
        marginTop: '15px',
        fontSize: '1.2rem',
        color: '#34495e',
    },
    errorContainer: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        textAlign: 'center',
    },
    errorMessage: {
        fontSize: '1.2rem',
        color: '#e74c3c',
    },
    '@keyframes spin': {
        '0%': { transform: 'rotate(0deg)' },
        '100%': { transform: 'rotate(360deg)' },
    },
};

export default SupervisorDashboard;