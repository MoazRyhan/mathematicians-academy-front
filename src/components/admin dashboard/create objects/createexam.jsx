import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { MathJax, MathJaxContext } from "better-react-mathjax";

const API_BASE_URL = "http://localhost:3000/teacher"

const ExamManager = () => {
    const navigate = useNavigate();

    // --- State for managing component view and data ---
    const [view, setView] = useState('sessions');
    const [selectedSessionId, setSelectedSessionId] = useState(null);
    const [sessions, setSessions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');

    // State for exam type (session or monthly)
    const [examType, setExamType] = useState('session');

    // --- State for the exam form ---
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        examType: 'session',
        isActive: true,
        availableFrom: '',
        deadline: '',
        questions: [],
        expectedMCQCount: 0,
        expectedEssayCount: 0,
        totalGrade: 0,
        totalPoints: 0,
        passingScore: 0,
        grade: '',
        division: '',
        month: new Date().getMonth() + 1,
        session: null
    });
    
    const [currentQuestion, setCurrentQuestion] = useState({
        questionText: '',
        type: 'multiple_choice',
        points: 0,
        grade: 0,
        options: ['', ''],
        correctAnswer: ''
    });

    // --- Handlers for fetching data and navigating views ---
    useEffect(() => {
        const fetchSessions = async () => {
            setLoading(true);
            setMessage('');
            try {
                const token = localStorage.getItem('access_token');
                if (!token) {
                    setMessage('يجب تسجيل الدخول أولاً');
                    setLoading(false);
                    return;
                }
                const response = await axios.get(`${API_BASE_URL}/allSessions`, {
                    headers: { 'access_token': token }
                });
                setSessions(response.data.sessions);
            } catch (err) {
                console.error('Error fetching sessions:', err);
                setMessage(err.response?.data?.message || 'فشل في جلب الحصص');
            } finally {
                setLoading(false);
            }
        };

        if (view === 'sessions') {
            fetchSessions();
        }
    }, [view]);

    const handleSelectSession = (sessionId) => {
        setSelectedSessionId(sessionId);
        setFormData(prev => ({
            ...prev,
            session: sessionId,
            examType: 'session'
        }));
        setExamType('session');
        setView('form');
        setMessage('');
        // Reset form data when selecting a new session
        setFormData({
            title: '',
            description: '',
            examType: 'session',
            isActive: true,
            availableFrom: '',
            deadline: '',
            questions: [],
            expectedMCQCount: 0,
            expectedEssayCount: 0,
            totalGrade: 0,
            totalPoints: 0,
            passingScore: 0,
            grade: '',
            division: '',
            month: new Date().getMonth() + 1,
            session: sessionId
        });
    };

    // ✅ Automatically calculate total grade and points
    useEffect(() => {
        let totalGradeFromQuestions = 0;
        let totalPointsFromQuestions = 0;
        
        formData.questions.forEach(q => {
            totalGradeFromQuestions += Number(q.grade);
            totalPointsFromQuestions += Number(q.points);
        });
        
        setFormData(prev => ({
            ...prev,
            totalGrade: totalGradeFromQuestions,
            totalPoints: totalPointsFromQuestions
        }));
    }, [formData.questions]);

    // --- Handlers for the form logic ---
    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : 
                    type === 'number' ? Number(value) : value
        }));
    };

    const handleExamTypeChange = (e) => {
        const type = e.target.value;
        setExamType(type);
        setFormData(prev => ({
            ...prev,
            examType: type,
            session: type === 'session' ? selectedSessionId : null
        }));
    };

    const handleQuestionChange = (e) => {
        const { name, value, type } = e.target;
        setCurrentQuestion(prev => ({
            ...prev,
            [name]: type === 'number' ? Number(value) : value
        }));
    };

    const handleOptionChange = (index, value) => {
        const newOptions = [...currentQuestion.options];
        newOptions[index] = value;
        setCurrentQuestion(prev => ({ ...prev, options: newOptions }));
    };

    const addOption = () => {
        setCurrentQuestion(prev => ({ ...prev, options: [...prev.options, ''] }));
    };

    const removeOption = (index) => {
        if (currentQuestion.options.length > 2) {
            const newOptions = [...currentQuestion.options];
            newOptions.splice(index, 1);
            setCurrentQuestion(prev => ({ ...prev, options: newOptions }));
        }
    };

    const addQuestion = () => {
        // Validation check
        if (!currentQuestion.questionText || !currentQuestion.points || !currentQuestion.grade) {
            setMessage('يرجى ملء جميع الحقول المطلوبة للسؤال');
            return;
        }

        const questionToAdd = { ...currentQuestion };

        if (questionToAdd.type === 'multiple_choice') {
            if (!questionToAdd.correctAnswer || questionToAdd.options.some(opt => !opt)) {
                setMessage('يرجى ملء جميع الخيارات وتحديد الإجابة الصحيحة');
                return;
            }
        } else if (questionToAdd.type === 'essay') {
            delete questionToAdd.options;
            delete questionToAdd.correctAnswer;
        }

        setFormData(prev => ({ ...prev, questions: [...prev.questions, questionToAdd] }));
        setCurrentQuestion({
            questionText: '',
            type: 'multiple_choice',
            points: 0,
            grade: 0,
            options: ['', ''],
            correctAnswer: ''
        });
        setMessage('تم إضافة السؤال بنجاح');
    };

    const removeQuestion = (index) => {
        const newQuestions = [...formData.questions];
        newQuestions.splice(index, 1);
        setFormData(prev => ({ ...prev, questions: newQuestions }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage('');

        const mcqCount = formData.questions.filter(q => q.type === 'multiple_choice').length;
        const essayCount = formData.questions.filter(q => q.type === 'essay').length;

        if (mcqCount !== Number(formData.expectedMCQCount) || essayCount !== Number(formData.expectedEssayCount)) {
            setMessage(`لم تقم بإضافة العدد الكامل من الأسئلة. يجب إضافة ${formData.expectedMCQCount} سؤال اختيار من متعدد و ${formData.expectedEssayCount} سؤال مقالي. حاليًا لديك ${mcqCount} سؤال اختيار و ${essayCount} سؤال مقالي.`);
            setLoading(false);
            return;
        }

        // Additional validation for monthly exams
        if (examType === 'monthly' && (!formData.grade || !formData.division)) {
            setMessage('يجب تحديد الصف والقسم لامتحان الشهر');
            setLoading(false);
            return;
        }

        // Validate passing score
        if (formData.passingScore < 0 || formData.passingScore > formData.totalPoints) {
            setMessage(`درجة النجاح يجب أن تكون بين 0 و ${formData.totalPoints}`);
            setLoading(false);
            return;
        }

        try {
            const token = localStorage.getItem('access_token');
            if (!token) {
                setMessage('يجب تسجيل الدخول أولاً');
                setLoading(false);
                return;
            }

            const payload = {
                ...formData,
                examType: examType
            };

            const response = await axios.post(
                `${API_BASE_URL}/add_exam`,
                payload,
                {
                    headers: {
                        'Content-Type': 'application/json',
                        'access_token': token
                    }
                }
            );

            if (response.status === 201) {
                setMessage(`تم إضافة ${examType === 'session' ? 'امتحان الحصة' : 'امتحان الشهر'} بنجاح`);
                setTimeout(() => {
                    setView('sessions');
                    setFormData({
                        title: '',
                        description: '',
                        examType: 'session',
                        isActive: true,
                        availableFrom: '',
                        deadline: '',
                        questions: [],
                        expectedMCQCount: 0,
                        expectedEssayCount: 0,
                        totalGrade: 0,
                        totalPoints: 0,
                        passingScore: 0,
                        grade: '',
                        division: '',
                        month: new Date().getMonth() + 1,
                        session: null
                    });
                    setCurrentQuestion({
                        questionText: '',
                        type: 'multiple_choice',
                        points: 0,
                        grade: 0,
                        options: ['', ''],
                        correctAnswer: ''
                    });
                }, 2000);
            }
        } catch (error) {
            console.error(`Error adding exam:`, error);
            setMessage(error.response?.data?.message || 'حدث خطأ أثناء الإضافة');
        } finally {
            setLoading(false);
        }
    };

    // Calculate current question counts
    const mcqCount = formData.questions.filter(q => q.type === 'multiple_choice').length;
    const essayCount = formData.questions.filter(q => q.type === 'essay').length;
    const canAddMoreMCQ = mcqCount < Number(formData.expectedMCQCount);
    const canAddMoreEssay = essayCount < Number(formData.expectedEssayCount);
    const canAddMoreQuestions = canAddMoreMCQ || canAddMoreEssay;

    // Render the component with MathJaxContext
    return (
        <MathJaxContext>
            {view === 'sessions' && (
                <div style={styles.sessionsContainer}>
                    <div style={styles.sessionsCard}>
                        <h2 style={styles.sessionsTitle}>اختر حصة لإضافة امتحان</h2>
                        {loading && <p style={styles.loadingMessage}>جاري تحميل الحصص...</p>}
                        {message && <p style={{...styles.message, ...styles[message.includes('نجاح') ? 'successMessage' : 'errorMessage']}}>{message}</p>}
                        {!loading && sessions.length === 0 && !message && (
                            <p style={styles.noSessionsMessage}>لا توجد حصص متاحة حاليًا.</p>
                        )}
                        <div style={styles.sessionsList}>
                            {sessions.map((session) => (
                                <div key={session._id} style={styles.sessionItem}>
                                    <div style={styles.sessionInfo}>
                                        <h3 style={styles.sessionCourseTitle}>
                                            {session.mathBranch || 'عنوان غير متوفر'}
                                        </h3>
                                        <p style={styles.sessionDetails}>
                                            <span style={styles.detailLabel}>المدرس:</span>
                                            {session.createdByTeacher?.name || 'غير محدد'}
                                        </p>
                                        <p style={styles.sessionDetails}>
                                            <span style={styles.detailLabel}>التاريخ:</span>
                                            {new Date(session.availableAt).toLocaleDateString()}
                                        </p>
                                    </div>
                                    <div style={styles.buttonGroup}>
                                        <button
                                            style={{...styles.createButton, backgroundColor: '#2980b9'}}
                                            onClick={() => handleSelectSession(session._id)}
                                        >
                                            إنشاء امتحان
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div style={styles.monthlyExamSection}>
                            <h3 style={styles.sectionHeading}>أو إنشاء امتحان شهر</h3>
                            <button
                                style={{...styles.createButton, backgroundColor: '#9b59b6'}}
                                onClick={() => {
                                    setView('form');
                                    setExamType('monthly');
                                    setFormData(prev => ({
                                        ...prev,
                                        examType: 'monthly',
                                        session: null
                                    }));
                                }}
                            >
                                إنشاء امتحان شهر
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {view === 'form' && (
                <div style={styles.formContainer}>
                    <div style={styles.formCard}>
                        <h2 style={styles.formTitle}>إضافة {examType === 'session' ? 'امتحان حصة' : 'امتحان شهر'} جديد</h2>
                        {message && (
                            <div style={{...styles.formMessage, ...styles[message.includes('نجاح') ? 'successMessage' : 'errorMessage']}}>
                                {message}
                            </div>
                        )}
                        <form onSubmit={handleSubmit} style={styles.examForm}>
                            {/* Exam Type Selection */}
                            <div style={styles.formSection}>
                                <h3 style={styles.sectionHeading}>نوع الامتحان</h3>
                                <div style={styles.radioGroup}>
                                    <label style={styles.radioLabel}>
                                        <input
                                            type="radio"
                                            value="session"
                                            checked={examType === 'session'}
                                            onChange={handleExamTypeChange}
                                            style={styles.radioInput}
                                        />
                                        امتحان حصة
                                    </label>
                                    <label style={styles.radioLabel}>
                                        <input
                                            type="radio"
                                            value="monthly"
                                            checked={examType === 'monthly'}
                                            onChange={handleExamTypeChange}
                                            style={styles.radioInput}
                                        />
                                        امتحان شهر
                                    </label>
                                </div>
                            </div>

                            {/* Exam Details */}
                            <div style={styles.formSection}>
                                <h3 style={styles.sectionHeading}>تفاصيل الامتحان</h3>
                                <div style={styles.formRow}>
                                    <div style={styles.inputGroup}>
                                        <label style={styles.label}>عنوان الامتحان</label>
                                        <input type="text" name="title" value={formData.title} onChange={handleInputChange} style={styles.input} required />
                                    </div>
                                    <div style={styles.inputGroup}>
                                        <label style={styles.label}>الوصف</label>
                                        <textarea name="description" value={formData.description} onChange={handleInputChange} style={styles.textarea} rows="3" />
                                    </div>
                                </div>
                                <div style={styles.formRow}>
                                    <div style={styles.inputGroup}>
                                        <label style={styles.label}>متاح من</label>
                                        <input type="datetime-local" name="availableFrom" value={formData.availableFrom} onChange={handleInputChange} style={styles.input} />
                                    </div>
                                    <div style={styles.inputGroup}>
                                        <label style={styles.label}>الموعد النهائي</label>
                                        <input type="datetime-local" name="deadline" value={formData.deadline} onChange={handleInputChange} style={styles.input} />
                                    </div>
                                </div>
                                
                                {/* Additional fields for monthly exam */}
                                {examType === 'monthly' && (
                                    <div style={styles.formRow}>
                                        <div style={styles.inputGroup}>
                                            <label style={styles.label}>الصف</label>
                                            <input type="text" name="grade" value={formData.grade} onChange={handleInputChange} style={styles.input} required />
                                        </div>
                                        <div style={styles.inputGroup}>
                                            <label style={styles.label}>القسم</label>
                                            <input type="text" name="division" value={formData.division} onChange={handleInputChange} style={styles.input} required />
                                        </div>
                                        <div style={styles.inputGroup}>
                                            <label style={styles.label}>الشهر</label>
                                            <select name="month" value={formData.month} onChange={handleInputChange} style={styles.select}>
                                                <option value={1}>يناير</option>
                                                <option value={2}>فبراير</option>
                                                <option value={3}>مارس</option>
                                                <option value={4}>أبريل</option>
                                                <option value={5}>مايو</option>
                                                <option value={6}>يونيو</option>
                                                <option value={7}>يوليو</option>
                                                <option value={8}>أغسطس</option>
                                                <option value={9}>سبتمبر</option>
                                                <option value={10}>أكتوبر</option>
                                                <option value={11}>نوفمبر</option>
                                                <option value={12}>ديسمبر</option>
                                            </select>
                                        </div>
                                    </div>
                                )}
                                
                                <div style={styles.formRow}>
                                    <div style={styles.inputGroup}>
                                        <label style={styles.label}>عدد أسئلة الاختيار المتعدد</label>
                                        <input type="number" name="expectedMCQCount" value={formData.expectedMCQCount} onChange={handleInputChange} style={styles.input} min="0" required />
                                    </div>
                                    <div style={styles.inputGroup}>
                                        <label style={styles.label}>عدد الأسئلة المقالية</label>
                                        <input type="number" name="expectedEssayCount" value={formData.expectedEssayCount} onChange={handleInputChange} style={styles.input} min="0" required />
                                    </div>
                                </div>
                                
                                <div style={styles.formRow}>
                                    <div style={styles.inputGroup}>
                                        <label style={styles.label}>الدرجة الكلية (تُحسب تلقائيًا)</label>
                                        <input type="number" name="totalGrade" value={formData.totalGrade} onChange={handleInputChange} style={styles.input} min="0" required readOnly />
                                    </div>
                                    <div style={styles.inputGroup}>
                                        <label style={styles.label}>النقاط الكلية (تُحسب تلقائيًا)</label>
                                        <input type="number" name="totalPoints" value={formData.totalPoints} onChange={handleInputChange} style={styles.input} min="0" required readOnly />
                                    </div>
                                    <div style={styles.inputGroup}>
                                        <label style={styles.label}>درجة النجاح</label>
                                        <input type="number" name="passingScore" value={formData.passingScore} onChange={handleInputChange} style={styles.input} min="0" required />
                                    </div>
                                    <div style={styles.inputGroup}>
                                        <label style={styles.label}>الحالة</label>
                                        <div style={styles.checkboxContainer}>
                                            <input type="checkbox" name="isActive" checked={formData.isActive} onChange={handleInputChange} style={styles.checkbox} />
                                            <span style={styles.checkboxLabel}>نشط</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* ✅ Question Section - Hidden when all questions are added */}
                            {canAddMoreQuestions && (
                                <div style={styles.formSection}>
                                    <h3 style={styles.sectionHeading}>إضافة سؤال جديد</h3>
                                    <p style={styles.questionsRemaining}>
                                        متبقي: 
                                        {canAddMoreMCQ && <span>{Number(formData.expectedMCQCount) - mcqCount} سؤال اختيار متعدد</span>}
                                        {canAddMoreMCQ && canAddMoreEssay && <span> و </span>}
                                        {canAddMoreEssay && <span>{Number(formData.expectedEssayCount) - essayCount} سؤال مقالي</span>}
                                    </p>
                                    <div style={styles.questionFormContainer}>
                                        <div style={styles.inputGroup}>
                                            <label style={styles.label}>نص السؤال</label>
                                            <textarea name="questionText" value={currentQuestion.questionText} onChange={handleQuestionChange} style={styles.textarea} rows="2" required />
                                        </div>
                                        <div style={styles.formRow}>
                                            <div style={styles.inputGroup}>
                                                <label style={styles.label}>نوع السؤال</label>
                                                <select name="type" value={currentQuestion.type} onChange={handleQuestionChange} style={styles.select}>
                                                    <option value="multiple_choice" disabled={!canAddMoreMCQ}>اختيار متعدد</option>
                                                    <option value="essay" disabled={!canAddMoreEssay}>مقالي</option>
                                                </select>
                                            </div>
                                            <div style={styles.inputGroup}>
                                                <label style={styles.label}>النقاط</label>
                                                <input type="number" name="points" value={currentQuestion.points} onChange={handleQuestionChange} style={styles.input} min="0" required />
                                            </div>
                                            <div style={styles.inputGroup}>
                                                <label style={styles.label}>الدرجة</label>
                                                <input type="number" name="grade" value={currentQuestion.grade} onChange={handleQuestionChange} style={styles.input} min="0" required />
                                            </div>
                                        </div>
                                        {currentQuestion.type === 'multiple_choice' && (
                                            <div style={styles.optionsSection}>
                                                <label style={styles.label}>خيارات الإجابة</label>
                                                {currentQuestion.options.map((option, index) => (
                                                    <div key={index} style={styles.optionRow}>
                                                        <input type="text" value={option} onChange={(e) => handleOptionChange(index, e.target.value)} style={styles.optionInput} placeholder={`خيار ${index + 1}`} required />
                                                        <button type="button" onClick={() => removeOption(index)} style={styles.removeOptionButton}>✕</button>
                                                    </div>
                                                ))}
                                                <button type="button" onClick={addOption} style={styles.addOptionButton}>+ إضافة خيار</button>
                                                <div style={styles.inputGroup}>
                                                    <label style={styles.label}>الإجابة الصحيحة</label>
                                                    <select name="correctAnswer" value={currentQuestion.correctAnswer} onChange={handleQuestionChange} style={styles.select} required>
                                                        <option value="">اختر الإجابة الصحيحة</option>
                                                        {currentQuestion.options.map((option, index) => (
                                                            <option key={index} value={option}>{option || `خيار ${index + 1}`}</option>
                                                        ))}
                                                    </select>
                                                </div>
                                            </div>
                                        )}
                                        <button
                                            type="button"
                                            onClick={addQuestion}
                                            style={styles.addQuestionButton}
                                        >
                                            إضافة السؤال
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* ✅ Display added questions */}
                            {formData.questions.length > 0 && (
                                <div style={styles.formSection}>
                                    <h3 style={styles.sectionHeading}>الأسئلة المضافة ({formData.questions.length})</h3>
                                    <p style={styles.questionsSummary}>
                                        <span style={styles.summaryItem}>أسئلة الاختيار المتعدد: {mcqCount} / {formData.expectedMCQCount}</span>
                                        <span style={styles.summaryItem}>أسئلة مقالية: {essayCount} / {formData.expectedEssayCount}</span>
                                        <span style={styles.summaryItem}>الدرجة الكلية: {formData.totalGrade}</span>
                                        <span style={styles.summaryItem}>النقاط الكلية: {formData.totalPoints}</span>
                                    </p>
                                    <div style={styles.questionsList}>
                                        {formData.questions.map((question, index) => (
                                            <div key={index} style={styles.questionItem}>
                                                <div style={styles.questionHeader}>
                                                    <span style={styles.questionNumber}>سؤال {index + 1}</span>
                                                    <button
                                                        type="button"
                                                        onClick={() => removeQuestion(index)}
                                                        style={styles.removeQuestionButton}
                                                    >
                                                        حذف
                                                    </button>
                                                </div>

                                                {/* عرض السؤال بالـ MathJax */}
                                                <p style={styles.questionText}>
                                                    <MathJax inline dynamic>{question.questionText}</MathJax>
                                                </p>

                                                <div style={styles.questionMeta}>
                                                    <span>
                                                        النوع:{" "}
                                                        {question.type === "multiple_choice" ? "اختيار متعدد" : "مقالي"}
                                                    </span>
                                                    <span>النقاط: {question.points}</span>
                                                    <span>الدرجة: {question.grade}</span>
                                                </div>

                                                {question.type === "multiple_choice" && (
                                                    <ul style={styles.optionsList}>
                                                        {question.options.map((option, optIndex) => (
                                                            <li
                                                                key={optIndex}
                                                                style={{
                                                                    ...styles.optionListItem,
                                                                    ...(option === question.correctAnswer
                                                                        ? styles.correctOption
                                                                        : {}),
                                                                }}
                                                            >
                                                                {/* عرض الاختيارات بالـ MathJax */}
                                                                <MathJax inline dynamic>{option}</MathJax>
                                                            </li>
                                                        ))}
                                                        <li style={styles.correctAnswerLabel}>
                                                            الإجابة الصحيحة:
                                                            <span style={styles.correctAnswerValue}>
                                                                {" "}
                                                                <MathJax inline dynamic>{question.correctAnswer}</MathJax>
                                                            </span>
                                                        </li>
                                                    </ul>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Form Actions */}
                            <div style={styles.formActions}>
                                <button
                                    type="submit"
                                    disabled={loading || mcqCount !== Number(formData.expectedMCQCount) || essayCount !== Number(formData.expectedEssayCount)}
                                    style={{
                                        ...styles.submitButton,
                                        ...(loading || mcqCount !== Number(formData.expectedMCQCount) || essayCount !== Number(formData.expectedEssayCount) ? styles.disabledButton : {})
                                    }}
                                >
                                    {loading ? 'جاري الإضافة...' : `إضافة ${examType === 'session' ? 'امتحان الحصة' : 'امتحان الشهر'}`}
                                </button>
                                <button type="button" onClick={() => setView('sessions')} style={styles.cancelButton}>
                                    إلغاء
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </MathJaxContext>
    );
};
const styles = {
    sessionsContainer: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        backgroundColor: '#f0f4f8',
        padding: '20px',
        fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
        direction: 'rtl'
    },
    formContainer: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        backgroundColor: '#f0f4f8',
        padding: '20px',
        fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
        direction: 'rtl'
    },
    sessionsCard: {
        backgroundColor: 'white',
        borderRadius: '12px',
        boxShadow: '0 10px 30px rgba(0, 0, 0, 0.1)',
        padding: '30px',
        width: '100%',
        maxWidth: '900px'
    },
    formCard: {
        backgroundColor: 'white',
        borderRadius: '12px',
        boxShadow: '0 10px 30px rgba(0, 0, 0, 0.1)',
        padding: '30px',
        width: '100%',
        maxWidth: '900px'
    },
    sessionsTitle: {
        color: '#2c3e50',
        textAlign: 'center',
        marginBottom: '30px',
        fontSize: '28px',
        fontWeight: '600'
    },
    formTitle: {
        color: '#2c3e50',
        textAlign: 'center',
        marginBottom: '30px',
        fontSize: '28px',
        fontWeight: '600'
    },
    loadingMessage: {
        textAlign: 'center',
        padding: '20px',
        fontSize: '16px',
        color: '#7f8c8d'
    },
    message: {
        padding: '12px 15px',
        borderRadius: '6px',
        marginBottom: '20px',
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
    },
    noSessionsMessage: {
        textAlign: 'center',
        padding: '20px',
        fontSize: '16px',
        color: '#7f8c8d'
    },
    sessionsList: {
        display: 'flex',
        flexDirection: 'column',
        gap: '15px'
    },
    sessionItem: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#f9fafb',
        border: '1px solid #e8e8e8',
        borderRadius: '8px',
        padding: '15px 20px',
        transition: 'transform 0.2s, box-shadow 0.2s'
    },
    sessionInfo: {
        flexGrow: '1'
    },
    sessionCourseTitle: {
        color: '#2980b9',
        fontSize: '20px',
        marginTop: '0',
        marginBottom: '5px'
    },
    sessionDetails: {
        margin: '0',
        color: '#555',
        fontSize: '14px'
    },
    detailLabel: {
        fontWeight: 'bold',
        color: '#34495e',
        marginLeft: '5px'
    },
    buttonGroup: {
        display: 'flex',
        gap: '10px'
    },
    createButton: {
        color: 'white',
        border: 'none',
        borderRadius: '6px',
        padding: '10px 20px',
        cursor: 'pointer',
        fontSize: '15px',
        fontWeight: '500',
        transition: 'background-color 0.3s'
    },
    monthlyExamSection: {
        marginTop: '30px',
        paddingTop: '20px',
        borderTop: '1px solid #e8e8e8',
        textAlign: 'center'
    },
    examForm: {
        display: 'flex',
        flexDirection: 'column',
        gap: '25px'
    },
    formSection: {
        border: '1px solid #e8e8e8',
        borderRadius: '8px',
        padding: '20px',
        backgroundColor: '#f9fafb'
    },
    sectionHeading: {
        color: '#2c3e50',
        marginTop: '0',
        marginBottom: '20px',
        fontSize: '20px'
    },
    radioGroup: {
        display: 'flex',
        gap: '20px'
    },
    radioLabel: {
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        cursor: 'pointer'
    },
    radioInput: {
        width: '18px',
        height: '18px'
    },
    formRow: {
        display: 'flex',
        gap: '20px',
        flexWrap: 'wrap'
    },
    inputGroup: {
        flex: '1',
        minWidth: '250px'
    },
    label: {
        display: 'block',
        marginBottom: '8px',
        color: '#34495e',
        fontWeight: '500'
    },
    input: {
        width: '100%',
        padding: '12px 15px',
        border: '1px solid #ddd',
        borderRadius: '6px',
        fontSize: '16px',
        boxSizing: 'border-box',
        transition: 'border-color 0.3s',
        outline: 'none'
    },
    textarea: {
        width: '100%',
        padding: '12px 15px',
        border: '1px solid #ddd',
        borderRadius: '6px',
        fontSize: '16px',
        boxSizing: 'border-box',
        transition: 'border-color 0.3s',
        outline: 'none',
        resize: 'vertical',
        fontFamily: 'inherit'
    },
    select: {
        width: '100%',
        padding: '12px 15px',
        border: '1px solid #ddd',
        borderRadius: '6px',
        fontSize: '16px',
        boxSizing: 'border-box',
        backgroundColor: 'white',
        cursor: 'pointer'
    },
    checkboxContainer: {
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        marginTop: '8px'
    },
    checkbox: {
        width: '18px',
        height: '18px'
    },
    checkboxLabel: {
        color: '#34495e'
    },
    questionFormContainer: {
        display: 'flex',
        flexDirection: 'column',
        gap: '15px'
    },
    optionsSection: {
        border: '1px dashed #ccc',
        borderRadius: '6px',
        padding: '15px',
        backgroundColor: 'white'
    },
    optionRow: {
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        marginBottom: '10px'
    },
    optionInput: {
        flex: '1',
        padding: '10px',
        border: '1px solid #ddd',
        borderRadius: '4px',
        fontSize: '14px'
    },
    removeOptionButton: {
        backgroundColor: '#e74c3c',
        color: 'white',
        border: 'none',
        borderRadius: '4px',
        width: '30px',
        height: '30px',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
    },
    addOptionButton: {
        backgroundColor: '#3498db',
        color: 'white',
        border: 'none',
        borderRadius: '6px',
        padding: '8px 15px',
        cursor: 'pointer',
        fontSize: '14px',
        marginBottom: '15px'
    },
    addQuestionButton: {
        backgroundColor: '#2ecc71',
        color: 'white',
        border: 'none',
        borderRadius: '6px',
        padding: '12px 20px',
        cursor: 'pointer',
        fontSize: '16px',
        fontWeight: '500',
        alignSelf: 'flex-start'
    },
    questionsList: {
        marginTop: '20px'
    },
    listTitle: {
        color: '#34495e',
        marginBottom: '15px',
        fontSize: '18px'
    },
    questionItem: {
        border: '1px solid #e8e8e8',
        borderRadius: '6px',
        padding: '15px',
        marginBottom: '15px',
        backgroundColor: 'white'
    },
    questionHeader: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '10px'
    },
    questionNumber: {
        fontWeight: '600',
        color: '#2c3e50'
    },
    removeQuestionButton: {
        backgroundColor: '#e74c3c',
        color: 'white',
        border: 'none',
        borderRadius: '4px',
        padding: '5px 10px',
        cursor: 'pointer',
        fontSize: '12px'
    },
    questionText: {
        margin: '0 0 10px 0',
        color: '#2c3e50',
        lineHeight: '1.5'
    },
    questionMeta: {
        display: 'flex',
        gap: '15px',
        fontSize: '14px',
        color: '#7f8c8d'
    },
    formActions: {
        display: 'flex',
        justifyContent: 'center',
        gap: '15px',
        marginTop: '20px'
    },
    submitButton: {
        backgroundColor: '#2980b9',
        color: 'white',
        border: 'none',
        borderRadius: '6px',
        padding: '12px 30px',
        cursor: 'pointer',
        fontSize: '16px',
        fontWeight: '500',
        transition: 'background-color 0.3s'
    },
    disabledButton: {
        backgroundColor: '#bdc3c7',
        cursor: 'not-allowed'
    },
    cancelButton: {
        backgroundColor: '#e74c3c',
        color: 'white',
        border: 'none',
        borderRadius: '6px',
        padding: '12px 30px',
        cursor: 'pointer',
        fontSize: '16px',
        fontWeight: '500'
    },
    questionsRemaining: {
        textAlign: 'center',
        color: '#2980b9',
        fontSize: '16px',
        fontWeight: 'bold',
        marginBottom: '15px'
    },
    questionsSummary: {
        display: 'flex',
        justifyContent: 'space-around',
        backgroundColor: '#ecf0f1',
        padding: '10px',
        borderRadius: '6px',
        marginBottom: '15px'
    },
    summaryItem: {
        color: '#34495e',
        fontSize: '14px',
        fontWeight: 'bold'
    },
    optionsList: {
        listStyleType: 'none',
        padding: '0',
        marginTop: '10px',
        marginBottom: '0'
    },
    optionListItem: {
        backgroundColor: '#f1f1f1',
        padding: '8px 12px',
        marginBottom: '5px',
        borderRadius: '4px',
        color: '#555',
        fontSize: '14px'
    },
    correctOption: {
        fontWeight: 'bold',
        color: '#27ae60',
        backgroundColor: '#e8f6f1'
    },
    correctAnswerLabel: {
        fontWeight: 'bold',
        color: '#27ae60',
        marginTop: '10px'
    },
    correctAnswerValue: {
        fontWeight: 'normal',
        color: '#555'
    }
};
export default ExamManager;