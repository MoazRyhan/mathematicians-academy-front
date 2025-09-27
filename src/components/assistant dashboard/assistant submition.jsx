import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const AssistantSubmissions = () => {
    const [groupedData, setGroupedData] = useState([]);
    const [rejectedSubmissions, setRejectedSubmissions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [filterType, setFilterType] = useState('all');
    const [viewType, setViewType] = useState('pending');

    const navigate = useNavigate();
    const token = localStorage.getItem('access_token');
    const API_URL = 'http://localhost:3000/assistant';

    const fetchSubmissions = async () => {
        setLoading(true);
        setError('');
        try {
            const res = await axios.get(`${API_URL}/get_assistant_submissions`, {
                headers: { access_token: token },
                params: { submissionType: filterType !== 'all' ? filterType : undefined }
            });
            setGroupedData(res.data.groupedData);
        } catch (err) {
            console.error('Failed to fetch submissions:', err);
            setError(err.response?.data?.message || 'فشل في تحميل البيانات.');
            setGroupedData([]);
        } finally {
            setLoading(false);
        }
    };

    const fetchRejectedSubmissions = async () => {
        setLoading(true);
        setError('');
        try {
            const res = await axios.get(`${API_URL}/get_rejected_submissions`, {
                headers: { access_token: token },
            });
            setRejectedSubmissions(res.data.submissions);
        } catch (err) {
            console.error('Failed to fetch rejected submissions:', err);
            // لاحظ: بعد تعديل الباك إند ليرجع 200 مع [] بدلاً من 404، هذا الجزء قد لا يتفعل كثيراً
            setError(err.response?.data?.message || 'فشل في تحميل التسليمات المرفوضة.');
            setRejectedSubmissions([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!token) {
            setLoading(false);
            setError('يجب تسجيل الدخول أولاً.');
            return;
        }

        if (viewType === 'pending') {
            fetchSubmissions();
        } else if (viewType === 'rejected') {
            fetchRejectedSubmissions();
        }
    }, [token, filterType, viewType]);

    const handleCorrectionClick = (submissionId, itemType) => {
        let route;
        if (itemType === 'homework' || itemType === 'section') {
            route = `/correct-hs-submission/${submissionId}`;
        } else if (itemType === 'exam') {
            route = `/correct-exam-submission/${submissionId}`;
        } else {
            return;
        }
        navigate(route);
    };

    const getSubmissionTypeTitle = (type) => {
        switch (type) {
            case 'homework': return 'الواجبات';
            case 'section': return 'الأقسام';
            case 'exam': return 'الامتحانات';
            case 'rejected-homework': return 'واجبات مرفوضة'; // نوع جديد للعرض
            case 'rejected-section': return 'أقسام مرفوضة'; // نوع جديد للعرض
            default: return '';
        }
    };

    const renderStudentsList = (students, itemType) => {
        if (!students || students.length === 0) {
            return <p style={styles.noData}>لا يوجد طلاب.</p>;
        }
        return (
            <ul style={styles.studentList}>
                {students.map(student => (
                    <li key={student.submissionId || student.studentId} style={styles.studentItem}>
                        <span>{student.fullName}</span>
                        {student.submissionId && (
                            <button
                                style={styles.correctButton}
                                onClick={() => handleCorrectionClick(student.submissionId, itemType)}
                            >
                                تصحيح
                            </button>
                        )}
                    </li>
                ))}
            </ul>
        );
    };

    const renderRejectedSubmissions = () => {
        if (rejectedSubmissions.length === 0) {
            return <p style={styles.noData}>لا يوجد تسليمات مرفوضة لعرضها حاليًا.</p>;
        }

        // تجميع التسليمات المرفوضة حسب النوع (homework/section)
        const groupedRejected = rejectedSubmissions.reduce((acc, submission) => {
            const type = submission.homework ? 'homework' : 'section'; // افترض أن الامتحانات لا ترفض بهذه الطريقة أو تعاملها بشكل منفصل
            if (!acc[type]) {
                acc[type] = [];
            }
            acc[type].push(submission);
            return acc;
        }, {});

        return (
            <div style={styles.groupCardWrapper}> {/* استخدام نفس wrapper لتوحيد التصميم */}
                <h2 style={{ ...styles.groupTitle, color: '#dc3545', borderBottomColor: '#dc3545' }}>التسليمات المرفوضة</h2>
                <div style={styles.submissionsContainer}>
                    {Object.keys(groupedRejected).map(type => (
                        <div key={type} style={styles.submissionTypeSection}>
                            <h3 style={{ ...styles.submissionTypeTitle, color: '#dc3545' }}>
                                {getSubmissionTypeTitle(`rejected-${type}`)}
                            </h3>
                            {groupedRejected[type].map(submission => (
                                <div key={submission._id} style={styles.itemCard}>
                                    <h4 style={styles.itemTitle}>
                                        {submission.homework?.title || submission.section?.title}
                                    </h4>
                                    <p><strong>الطالب:</strong> {submission.student?.fullName}</p>
                                    <p><strong>المصحح:</strong> {submission.correctedBy?.user?.fullName || 'غير محدد'}</p>
                                    <p><strong>المراجع:</strong> {submission.reviewedBy?.user?.fullName || 'غير محدد'}</p>
                                    <button
                                        style={{ ...styles.correctButton, backgroundColor: '#ffc107' }}
                                        onClick={() => handleCorrectionClick(submission._id, submission.homework ? 'homework' : 'section')}
                                    >
                                        إعادة تصحيح
                                    </button>
                                </div>
                            ))}
                        </div>
                    ))}
                </div>
            </div>
        );
    };

    if (loading) return <div style={styles.loading}>جاري تحميل بيانات التسليمات...</div>;
    if (error) return <div style={styles.error}>{error}</div>;

    return (
        <div style={styles.container}>
            <h1 style={styles.title}>لوحة تحكم تسليمات الطلاب</h1>

            <div style={styles.filterContainer}>
                <button
                    onClick={() => {
                        setViewType('pending');
                        setFilterType('all');
                    }}
                    style={viewType === 'pending' ? styles.activeFilterBtn : styles.filterBtn}
                >
                    تسليمات بانتظار التصحيح
                </button>
                <button
                    onClick={() => setViewType('rejected')}
                    style={viewType === 'rejected' ? styles.activeFilterBtn : styles.filterBtn}
                >
                    التسليمات المرفوضة
                </button>
            </div>
            
            {viewType === 'pending' && (
                <>
                    <div style={styles.filterContainer}>
                        <button
                            onClick={() => setFilterType('all')}
                            style={filterType === 'all' ? styles.activeFilterBtn : styles.filterBtn}
                        >
                            الكل
                        </button>
                        <button
                            onClick={() => setFilterType('homework')}
                            style={filterType === 'homework' ? styles.activeFilterBtn : styles.filterBtn}
                        >
                            واجبات
                        </button>
                        <button
                            onClick={() => setFilterType('section')}
                            style={filterType === 'section' ? styles.activeFilterBtn : styles.filterBtn}
                        >
                            أقسام
                        </button>
                        <button
                            onClick={() => setFilterType('exam')}
                            style={filterType === 'exam' ? styles.activeFilterBtn : styles.filterBtn}
                        >
                            امتحانات
                        </button>
                    </div>
                    {groupedData.length > 0 ? (
                        groupedData.map(group => (
                            <div key={group._id} style={styles.groupCardWrapper}>
                                <h2 style={styles.groupTitle}>مجموعة: {group.name}</h2>
                                <p style={styles.totalStudents}>إجمالي عدد الطلاب في المجموعة: {group.totalStudents}</p>

                                <div style={styles.submissionsContainer}>
                                    {['homework', 'section', 'exam'].filter(type =>
                                        filterType === 'all' || (group.submissions[type + 's'] && group.submissions[type + 's'].length > 0)
                                    ).map(type => (
                                        <div key={type} style={styles.submissionTypeSection}>
                                            <h3 style={styles.submissionTypeTitle}>{getSubmissionTypeTitle(type)}</h3>
                                            {group.submissions[type + 's'] && group.submissions[type + 's'].length > 0 ? (
                                                group.submissions[type + 's'].map(submissionItem => (
                                                    <div key={submissionItem.itemId} style={styles.itemCard}>
                                                        <h4 style={styles.itemTitle}>{submissionItem.title}</h4>
                                                        <p style={styles.statusText}>
                                                            <span style={styles.submittedCount}>سلموا: {submissionItem.submittedCount}</span> |
                                                            <span style={styles.notSubmittedCount}> لم يسلموا: {submissionItem.notSubmittedCount}</span>
                                                        </p>
                                                        <div style={styles.details}>
                                                            <p style={styles.summary}>الطلاب الذين سلموا ({submissionItem.submittedCount})</p>
                                                            {renderStudentsList(submissionItem.submittedStudents, type)}
                                                        </div>
                                                        <div style={styles.details}>
                                                            <p style={styles.summary}>الطلاب الذين لم يسلموا ({submissionItem.notSubmittedCount})</p>
                                                            {renderStudentsList(submissionItem.notSubmittedStudents)}
                                                        </div>
                                                    </div>
                                                ))
                                            ) : (
                                                <p style={styles.noData}>لا يوجد {getSubmissionTypeTitle(type)} لهذه المجموعة.</p>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))
                    ) : (
                        <p style={styles.noData}>لا يوجد بيانات تسليمات لعرضها حاليًا.</p>
                    )}
                </>
            )}

            {viewType === 'rejected' && (
                <>
                    {renderRejectedSubmissions()}
                </>
            )}
        </div>
    );
};

const styles = {
    container: {
        fontFamily: 'Arial, sans-serif',
        padding: '20px',
        direction: 'rtl',
        textAlign: 'right',
        maxWidth: '1200px',
        margin: '0 auto',
    },
    title: {
        textAlign: 'center',
        color: '#333',
        marginBottom: '30px',
    },
    filterContainer: {
        display: 'flex',
        justifyContent: 'center',
        gap: '10px',
        marginBottom: '30px',
    },
    filterBtn: {
        padding: '10px 20px',
        border: '1px solid #ccc',
        borderRadius: '5px',
        backgroundColor: '#f8f9fa',
        cursor: 'pointer',
        transition: 'background-color 0.3s',
    },
    activeFilterBtn: {
        padding: '10px 20px',
        border: '1px solid #007bff',
        borderRadius: '5px',
        backgroundColor: '#007bff',
        color: '#fff',
        cursor: 'pointer',
    },
    loading: {
        textAlign: 'center',
        padding: '50px',
        fontSize: '18px',
        color: '#555',
    },
    error: {
        color: '#721c24',
        textAlign: 'center',
        padding: '15px',
        border: '1px solid #f5c6cb',
        borderRadius: '4px',
        backgroundColor: '#f8d7da',
        marginBottom: '20px',
    },
    groupCardWrapper: {
        border: '2px solid #0056b3',
        borderRadius: '10px',
        padding: '25px',
        marginBottom: '30px',
        backgroundColor: '#e6f7ff',
        boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
    },
    groupTitle: {
        color: '#0056b3',
        borderBottom: '2px solid #007bff',
        paddingBottom: '10px',
        marginBottom: '10px',
    },
    totalStudents: {
        fontStyle: 'italic',
        color: '#555',
        marginBottom: '20px',
    },
    submissionsContainer: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
        gap: '20px',
    },
    submissionTypeSection: {
        border: '1px solid #ccc',
        borderRadius: '8px',
        padding: '15px',
        marginBottom: '15px',
        backgroundColor: '#f9f9f9',
    },
    submissionTypeTitle: {
        marginTop: '0',
        color: '#495057',
        fontSize: '1.2em',
        borderBottom: '1px solid #ddd',
        paddingBottom: '5px',
    },
    itemCard: {
        border: '1px solid #ddd',
        borderRadius: '8px',
        padding: '15px',
        marginBottom: '15px',
        backgroundColor: '#fff',
        boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
    },
    itemTitle: {
        margin: '0 0 10px 0',
        color: '#333',
    },
    statusText: {
        fontSize: '0.9em',
        color: '#555',
        marginBottom: '0',
    },
    submittedCount: {
        color: '#28a745',
        fontWeight: 'bold',
    },
    notSubmittedCount: {
        color: '#dc3545',
        fontWeight: 'bold',
    },
    noData: {
        textAlign: 'center',
        color: '#888',
        fontStyle: 'italic',
        marginTop: '15px',
    },
    details: {
        marginBottom: '10px',
    },
    summary: {
        fontWeight: 'bold',
        color: '#495057',
        cursor: 'pointer',
        padding: '5px 0',
    },
    studentList: {
        listStyle: 'none',
        padding: '0',
        margin: '10px 0 0 0',
    },
    studentItem: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '8px',
        borderBottom: '1px solid #f0f0f0',
    },
    correctButton: {
        padding: '5px 10px',
        border: 'none',
        borderRadius: '5px',
        backgroundColor: '#28a745',
        color: '#fff',
        cursor: 'pointer',
        transition: 'background-color 0.2s',
    },
    rejectedContainer: { // هذا أصبح أقل أهمية بعد إعادة هيكلة renderRejectedSubmissions
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
        gap: '20px',
        marginTop: '20px',
    },
    rejectedTitle: { // هذا لم يعد مستخدماً مباشرة ولكنه يمكن أن يكون مرجعًا للون
        color: '#dc3545',
        borderBottom: '2px solid #dc3545',
        paddingBottom: '10px',
        marginBottom: '20px',
    }
};

export default AssistantSubmissions;