import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import { MathJax, MathJaxContext } from "better-react-mathjax";

const CorrectHSComponent = () => {
    const { submissionId } = useParams();
    const navigate = useNavigate();
    const token = localStorage.getItem('access_token');
    const API_URL = 'http://localhost:3000/assistant';

    const [submission, setSubmission] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formCorrections, setFormCorrections] = useState([]);

    useEffect(() => {
        const fetchSubmissionData = async () => {
            if (!token) {
                setError('يجب تسجيل الدخول أولاً.');
                setLoading(false);
                return;
            }
            
            try {
                const res = await axios.get(`${API_URL}/get_hs_submission?submissionId=${submissionId}`, {
                    headers: { access_token: token }
                });
                
                const fetchedSubmission = res.data.submission;
                setSubmission(fetchedSubmission);
                
                setFormCorrections(fetchedSubmission.studentResultHS.answers.questions.map(q => ({
                    questionId: q.questionId,
                    gradeAfter: q.gradeAfter || 0,
                    pointsAfter: q.point || 0,
                    isCorrect: q.isCorrect !== null ? q.isCorrect : false,
                    assistantNotes: q.assistantNotes || '',
                })));

            } catch (err) {
                console.error('Failed to fetch submission details:', err);
                setError(err.response?.data?.message || 'فشل في تحميل بيانات التسليم.');
            } finally {
                setLoading(false);
            }
        };

        fetchSubmissionData();
    }, [submissionId, token]);

    const handleInputChange = (e, questionId) => {
        const { name, value, type, checked } = e.target;
        setFormCorrections(prev => 
            prev.map(q => 
                q.questionId === questionId
                    ? { ...q, [name]: type === 'checkbox' ? checked : value }
                    : q
            )
        );
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError('');

        try {
            await axios.put(
                `${API_URL}/correct_homework_section_submission`, 
                { 
                    submissionId: submissionId,
                    corrections: formCorrections 
                },
                { 
                    headers: { access_token: token } 
                }
            );

            alert('تم التصحيح بنجاح وإرساله للمراجعة!');
            navigate('/assistant/submissions');
        } catch (err) {
            console.error('Failed to submit correction:', err);
            setError(err.response?.data?.message || 'فشل في إرسال التصحيح.');
        } finally {
            setIsSubmitting(false);
        }
    };

    // ✅ Styles Object
    const styles = {
        container: {
            maxWidth: '900px',
            margin: '40px auto',
            padding: '30px',
            backgroundColor: '#ffffff',
            borderRadius: '12px',
            boxShadow: '0 6px 20px rgba(0, 0, 0, 0.08)',
            fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
            color: '#333'
        },
        title: {
            color: '#004d99',
            textAlign: 'center',
            marginBottom: '25px',
            fontWeight: '600',
            borderBottom: '2px solid #e0e0e0',
            paddingBottom: '15px'
        },
        header: {
            backgroundColor: '#f8f9fa',
            padding: '20px',
            borderRadius: '8px',
            border: '1px solid #e9ecef',
            marginBottom: '30px'
        },
        message: {
            textAlign: 'center',
            padding: '20px',
            margin: '20px auto',
            borderRadius: '8px',
            fontSize: '1.1em',
            fontWeight: '500'
        },
        loading: {
            backgroundColor: '#e3f2fd',
            color: '#0d47a1'
        },
        error: {
            backgroundColor: '#ffebee',
            color: '#c62828'
        },
        info: {
            backgroundColor: '#fff3e0',
            color: '#e65100'
        },
        form: {
            display: 'flex',
            flexDirection: 'column',
            gap: '25px'
        },
        questionCard: {
            backgroundColor: '#fcfcfc',
            border: '1px solid #e0e0e0',
            borderLeft: '5px solid #007bff',
            borderRadius: '8px',
            padding: '20px',
            transition: 'all 0.3s ease'
        },
        errorCard: {
            borderLeftColor: '#e74c3c',
            backgroundColor: '#fdeded'
        },
        questionTitle: {
            marginTop: '0',
            fontSize: '1.2em',
            color: '#2c3e50'
        },
        supervisorComment: {
            marginTop: '15px',
            padding: '10px',
            backgroundColor: '#fff8e1',
            borderLeft: '4px solid #fbc02d',
            borderRadius: '4px'
        },
        commentLabel: {
            fontWeight: '600',
            color: '#f9a825',
            marginBottom: '5px'
        },
        fields: {
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '20px',
            marginTop: '20px'
        },
        label: {
            display: 'flex',
            flexDirection: 'column',
            fontWeight: '500',
            color: '#555'
        },
        input: {
            width: '100%',
            padding: '10px',
            border: '1px solid #ccc',
            borderRadius: '6px',
            marginTop: '5px',
            boxSizing: 'border-box'
        },
        submitButton: {
            width: '100%',
            padding: '15px',
            backgroundColor: '#28a745',
            color: '#fff',
            border: 'none',
            borderRadius: '8px',
            fontSize: '1.1em',
            fontWeight: 'bold',
            cursor: 'pointer',
            transition: 'background-color 0.3s ease, transform 0.2s ease',
            marginTop: '20px'
        },
        disabledButton: {
            backgroundColor: '#95a5a6',
            cursor: 'not-allowed',
            transform: 'none'
        },
        mathContainer: {
            margin: '10px 0',
            padding: '10px',
            backgroundColor: '#f8f9fa',
            borderRadius: '6px',
            border: '1px solid #e9ecef'
        }
    };

    if (loading) return <div style={{...styles.message, ...styles.loading}}>جاري تحميل بيانات التسليم...</div>;
    if (error) return <div style={{...styles.message, ...styles.error}}>{error}</div>;
    if (!submission) return <div style={{...styles.message, ...styles.info}}>لا توجد بيانات لهذا التسليم.</div>;

    if (submission.reviewStatus === 'CONFIRMED') {
        return <div style={{...styles.message, ...styles.info}}>هذا التسليم قد تم تأكيده ولا يمكن تعديل تصحيحه.</div>;
    }
    
    if (submission.reviewStatus === 'IN_REVIEW' && !submission.didSomeThingWrong) {
        return <div style={{...styles.message, ...styles.info}}>هذا التسليم قيد المراجعة حاليًا من قبل المشرف.</div>;
    }

    return (
        <MathJaxContext>
            <div style={styles.container}>
                <h1 style={styles.title}>تصحيح تسليم الطالب</h1>
                <div style={styles.header}>
                    <h2>بيانات الطالب: {submission.student?.fullName}</h2>
                    <p>نوع التسليم: {submission.submissionType === 'homework' ? 'واجب' : 'قسم'}</p>
                    
                    {submission.pdfSolution?.files?.secure_url && (
                        <div style={{ marginTop: '20px' }}>
                            <iframe 
                                src={submission.pdfSolution.files.secure_url} 
                                width="100%" 
                                height="600px" 
                                title="Student Submission PDF"
                                style={{ border: 'none', borderRadius: '8px' }}
                            >
                                هذا المتصفح لا يدعم عرض ملفات PDF.
                            </iframe>
                        </div>
                    )}
                </div>

                <form onSubmit={handleSubmit} style={styles.form}>
                    {submission.studentResultHS.answers.questions.map((q, index) => {
                        const correction = formCorrections.find(c => c.questionId === q.questionId);
                        const cardStyle = {
                            ...styles.questionCard,
                            ...(q.didSomeThingWrong && styles.errorCard)
                        };
                        return (
                            <div key={q.questionId} style={cardStyle}>
                                <div style={{ marginBottom: '15px' }}>
                                    <h3 style={styles.questionTitle}>
                                        السؤال {index + 1}:
                                        <span style={{ fontSize: '0.85em', color: '#7f8c8d', fontWeight: 'normal' }}>
                                            &nbsp;({q.grade} درجة، {q.points} نقطة)
                                        </span>
                                    </h3>
                                    {/* ✅ عرض السؤال بصيغة LaTeX باستخدام MathJax */}
                                    <div style={styles.mathContainer}>
                                        <MathJax inline dynamic>{q.questionText}</MathJax>
                                    </div>
                                </div>

                                {q.didSomeThingWrong && (
                                    <div style={styles.supervisorComment}>
                                        <p style={styles.commentLabel}>ملاحظات المشرف:</p>
                                        <p>{q.supervisorComment}</p>
                                    </div>
                                )}

                                <div style={styles.fields}>
                                    <label style={styles.label}>
                                        الدرجة:
                                        <input
                                            type="number"
                                            name="gradeAfter"
                                            value={correction?.gradeAfter || ''}
                                            onChange={(e) => handleInputChange(e, q.questionId)}
                                            min="0"
                                            max={q.grade}
                                            required
                                            style={styles.input}
                                        />
                                    </label>

                                    <label style={styles.label}>
                                        النقاط:
                                        <input
                                            type="number"
                                            name="pointsAfter"
                                            value={correction?.pointsAfter || ''}
                                            onChange={(e) => handleInputChange(e, q.questionId)}
                                            min="0"
                                            max={q.points}
                                            required
                                            style={styles.input}
                                        />
                                    </label>

                                    <label style={{...styles.label, flexDirection: 'row', alignItems: 'center', gap: '10px'}}>
                                        <input
                                            type="checkbox"
                                            name="isCorrect"
                                            checked={correction?.isCorrect || false}
                                            onChange={(e) => handleInputChange(e, q.questionId)}
                                        />
                                        إجابة صحيحة
                                    </label>

                                    <label style={styles.label}>
                                        ملاحظات المساعد:
                                        <textarea
                                            name="assistantNotes"
                                            value={correction?.assistantNotes || ''}
                                            onChange={(e) => handleInputChange(e, q.questionId)}
                                            rows="3"
                                            style={{...styles.input, resize: 'vertical'}}
                                        />
                                    </label>
                                </div>
                            </div>
                        );
                    })}
                    
                    <button 
                        type="submit" 
                        style={{...styles.submitButton, ...(isSubmitting && styles.disabledButton)}} 
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? 'جاري الإرسال...' : 'إرسال التصحيح للمراجعة'}
                    </button>
                </form>
            </div>
        </MathJaxContext>
    );
};

export default CorrectHSComponent;