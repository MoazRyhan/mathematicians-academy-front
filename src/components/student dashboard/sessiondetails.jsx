import React, { useEffect, useRef, useState } from "react";
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';

const API_BASE_URL = 'http://localhost:3000/student';

const mathSymbols = [
    "∑", "∫", "√", "π", "∞", "≈", "≠", "≤", "≥", "∂", "∆", "θ", "λ", "µ", "∇", "∈", "∉", "∩", "∪", "⊂", "⊃", "±", "×", "÷", "∝", "∵",
];

function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function FloatingSymbol({ symbol }) {
    const style = {
        left: `${randomInt(0, 100)}vw`,
        top: `${randomInt(0, 100)}vh`,
        animationDuration: `${randomInt(15, 30)}s`,
        fontSize: `${randomInt(14, 32)}px`,
        opacity: Math.random() * 0.6 + 0.3,
        color: `hsl(${randomInt(180, 240)}, 80%, 60%)`,
        position: "absolute",
        pointerEvents: "none",
    };
    return <div style={style} aria-hidden="true">{symbol}</div>;
}



export default function EducationalVideo() {
    const { sessionId } = useParams();
    const navigate = useNavigate();
    const iframeRef = useRef(null);
    const playerRef = useRef(null);
    const overlayRef = useRef(null);

    const [lessonData, setLessonData] = useState(null);
    const [videoSegments, setVideoSegments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [apiError, setApiError] = useState(null);

    const [sessionStatus, setSessionStatus] = useState({
        expired: false,
        expiresAt: null,
        message: '',
        remainingCredits: null,
    });

    const [segmentIndex, setSegmentIndex] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const [isPausedForCheckpoint, setIsPausedForCheckpoint] = useState(false);
    const [showQuestions, setShowQuestions] = useState(false);
    const [showResultOverlay, setShowResultOverlay] = useState(false);
    const [answers, setAnswers] = useState({});
    const [score, setScore] = useState(null);
    const [videoEnded, setVideoEnded] = useState(false);
    const [isFullscreen, setIsFullscreen] = useState(false);
    
    // استخدام useRef لضمان الوصول إلى أحدث قيمة للحالة
    const segmentIndexRef = useRef(segmentIndex);
    const isPlayingRef = useRef(isPlaying);
    const pausedForCheckpointRef = useRef(isPausedForCheckpoint);

    useEffect(() => { segmentIndexRef.current = segmentIndex; }, [segmentIndex]);
    useEffect(() => { isPlayingRef.current = isPlaying; }, [isPlaying]);
    useEffect(() => { pausedForCheckpointRef.current = isPausedForCheckpoint; }, [isPausedForCheckpoint]);

    // منع النقر الأيمن وسحب الروابط
    useEffect(() => {
        const preventDefault = (e) => {
            e.preventDefault();
            return false;
        };

        // منع النقر الأيمن على كل الصفحة
        document.addEventListener('contextmenu', preventDefault);
        
        // منع سحب الصور والروابط
        document.addEventListener('dragstart', preventDefault);
        
        // منع فتح القائمة السياقية عند الضغط على Shift+F10 أو زر القائمة
        document.addEventListener('keydown', (e) => {
            if (e.key === 'F10' && e.shiftKey || e.keyCode === 93) {
                e.preventDefault();
            }
        });
        
        return () => {
            document.removeEventListener('contextmenu', preventDefault);
            document.removeEventListener('dragstart', preventDefault);
        };
    }, []);

    // إضافة event listener للكشف عن وضع fullscreen
    useEffect(() => {
        const handleFullscreenChange = () => {
            const fullscreenElement = document.fullscreenElement || 
                                    document.webkitFullscreenElement || 
                                    document.mozFullScreenElement ||
                                    document.msFullscreenElement;
            
            setIsFullscreen(!!fullscreenElement);
            
            if (fullscreenElement && overlayRef.current) {
                // إذا كان الـ iframe في وضع fullscreen، أضف الـ overlay إليه
                if (fullscreenElement === iframeRef.current) {
                    fullscreenElement.appendChild(overlayRef.current);
                }
            } else if (overlayRef.current && overlayRef.current.parentNode) {
                // إذا خرجنا من وضع fullscreen، أعد الـ overlay إلى مكانه الأصلي
                document.getElementById('video-container').appendChild(overlayRef.current);
            }
        };

        document.addEventListener('fullscreenchange', handleFullscreenChange);
        document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
        document.addEventListener('mozfullscreenchange', handleFullscreenChange);
        document.addEventListener('MSFullscreenChange', handleFullscreenChange);

        return () => {
            document.removeEventListener('fullscreenchange', handleFullscreenChange);
            document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
            document.removeEventListener('mozfullscreenchange', handleFullscreenChange);
            document.removeEventListener('MSFullscreenChange', handleFullscreenChange);
        };
    }, []);

    useEffect(() => {
        const fetchSessionData = async () => {
            const accessToken = localStorage.getItem('access_token');
            if (!accessToken) {
                navigate('/login');
                return;
            }

            try {
                const response = await axios.get(
                    `${API_BASE_URL}/open_session_video/${sessionId}`,
                    { headers: { 'access_token': accessToken } }
                );

                const { session, message, expired, expiresAt, remainingCredits } = response.data;
                setLessonData(session);
                setVideoSegments(session.segments || []);
                setSessionStatus({ expired, expiresAt, message, remainingCredits });
                setLoading(false);
            } catch (err) {
                console.error("Error opening session:", err.response || err);
                const message = err.response?.data?.message || 'Failed to open session. Please try again.';
                setApiError(message);
                setLoading(false);
            }
        };

        fetchSessionData();
    }, [sessionId, navigate]);

    // **التغيير الرئيسي: دمج منطق المشغل بالكامل هنا**
    useEffect(() => {
        let destroyed = false;
        
        function initPlayer() {
            if (playerRef.current || !window.Vimeo || !iframeRef.current) return;
            playerRef.current = new window.Vimeo.Player(iframeRef.current);

            const onTimeUpdate = (data) => {
                if (destroyed) return;
                const seconds = data.seconds;
                const idx = segmentIndexRef.current;
                const playingNow = isPlayingRef.current;
                const pausedCheckpoint = pausedForCheckpointRef.current;

                if (idx >= videoSegments.length) return;

                if (playingNow && !pausedCheckpoint && seconds >= (videoSegments[idx].endTime - 0.2)) {
                    playerRef.current.pause().catch(() => {});
                    setIsPlaying(false);
                    setIsPausedForCheckpoint(true);
                    setShowQuestions(true);
                    setShowResultOverlay(false);
                    setAnswers({});
                    setScore(null);
                }
            };

            const onEnded = () => {
                setVideoEnded(true);
                setIsPlaying(false);
            };

            playerRef.current.on("timeupdate", onTimeUpdate);
            playerRef.current.on("ended", onEnded);

            if (videoSegments.length > 0) {
                playerRef.current.setCurrentTime(videoSegments[segmentIndexRef.current].startTime || 0)
                    .then(() => playerRef.current.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false)))
                    .catch(() => {});
            }

            return () => {
                destroyed = true;
                try {
                    playerRef.current.off && playerRef.current.off("timeupdate", onTimeUpdate);
                    playerRef.current.off && playerRef.current.off("ended", onEnded);
                } catch (e) {}
            };
        }

        if (lessonData && lessonData.videoLink) {
            if (!window.Vimeo) {
                const tag = document.createElement("script");
                tag.src = "https://player.vimeo.com/api/player.js";
                tag.async = true;
                tag.onload = initPlayer;
                document.body.appendChild(tag);
            } else {
                const cleanup = initPlayer();
                return cleanup;
            }
        }
    }, [lessonData, videoSegments]);


    // **useEffect جديد لإدارة التشغيل بعد الانتقال**
    useEffect(() => {
        if (!playerRef.current) return;
        if (isPlaying && segmentIndex < videoSegments.length) {
            const seg = videoSegments[segmentIndex];
            playerRef.current.setCurrentTime(seg.startTime)
                .then(() => playerRef.current.play())
                .then(() => {
                    setIsPlaying(true);
                    setIsPausedForCheckpoint(false);
                })
                .catch(() => {
                    setIsPlaying(false);
                });
        }
    }, [segmentIndex, isPlaying, videoSegments]);

    const handleAnswerChange = (questionId, opt) => {
        setAnswers(prev => ({ ...prev, [questionId]: opt }));
    };

    const submitAnswers = async () => {
        const seg = videoSegments[segmentIndex];
        const accessToken = localStorage.getItem("access_token");
      
        // تجهيز الـ responses بالشكل المتوقع من الباك
        const responses = seg.questions.map((q) => ({
          questionId: q._id,
          answer: answers[q._id],
        }));
      
        try {
          const res = await axios.post(
            `${API_BASE_URL}/submit_video_quizzes/${sessionId}`,
            { responses, segmentId: seg._id },
            { headers: { access_token: accessToken } }
          );
      
          console.log("✅ Quiz submission response:", res.data);
      
          // لو الطالب عدى
          if (res.data.passed) {
            setScore({
              correct: res.data.score,
              total: seg.questions.length,
            });
            setShowResultOverlay(true);
            setShowQuestions(false);
      
            // 🔹 لو خلص كل السيجمنتات
            if (res.data.message?.includes("Quiz completed successfully")) {
              alert("🎉 مبروك! خلصت كل الكويز.");
            }
          } else {
            // الطالب ما عداش
            setScore({
              correct: res.data.score,
              total: seg.questions.length,
            });
            setShowResultOverlay(true);
            setShowQuestions(false);
          }
        } catch (err) {
          console.error("❌ Error submitting quiz:", err.response || err);
          alert(
            err.response?.data?.message ||
              "حدث خطأ أثناء إرسال الإجابات. حاول مرة أخرى."
          );
        }
      };
      

    const continueAfterPass = () => {
        const nextIndex = Math.min(segmentIndex + 1, videoSegments.length);
        setSegmentIndex(nextIndex);
        setShowResultOverlay(false);
        setAnswers({});
        setScore(null);
        setIsPausedForCheckpoint(false);
        setIsPlaying(true);
    };

    const tryQuestionsAgain = () => {
        setShowResultOverlay(false);
        setAnswers({});
        setScore(null);
        setShowQuestions(true);
    };

    const watchPartAgain = async () => {
        const seg = videoSegments[segmentIndex];
        setShowResultOverlay(false);
        setShowQuestions(false);
        setAnswers({});
        setScore(null);
        setIsPausedForCheckpoint(false);
        if (playerRef.current) {
            await playerRef.current.setCurrentTime(seg.startTime);
            await playerRef.current.play();
            setIsPlaying(true);
        }
    };

    const passed = score && score.correct >= videoSegments[segmentIndex]?.passingScore;

    if (loading) {
        return <div style={{ minHeight: "100vh", padding: 24, display: "flex", justifyContent: "center", alignItems: "center" }}>جاري تحميل تفاصيل الجلسة...</div>;
    }

    if (apiError) {
        return <div style={{ minHeight: "100vh", padding: 24, display: "flex", justifyContent: "center", alignItems: "center", color: "#E53E3E", backgroundColor: '#FED7D7', borderRadius: '0.5rem' }}>خطأ: {apiError}</div>;
    }

    if (!lessonData) {
        return <div style={{ minHeight: "100vh", padding: 24, display: "flex", justifyContent: "center", alignItems: "center" }}>لم يتم العثور على الجلسة أو حدث خطأ غير متوقع.</div>;
    }

    const videoLink = lessonData.videoLink;
    const vimeoVideoId = videoLink.split('/').pop().split('?')[0];

    return (
        <>
            <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0 }}>
                {mathSymbols.concat(mathSymbols).map((s, i) => <FloatingSymbol key={i} symbol={s} />)}
            </div>

            <div style={{ minHeight: "100vh", padding: 24, display: "flex", flexDirection: "column", alignItems: "center", background: "linear-gradient(180deg,#f0f8ff,#fff)" }}>
                <header style={{ maxWidth: 1200, width: "100%", textAlign: "center", marginBottom: 12 }}>
                    <p style={{ fontSize: 13, fontWeight: 600, letterSpacing: 1.2, color: "#0f4c81" }}>
                        الدرس {lessonData.lessonNumber} · السنة {new Date(lessonData.createdAt).getFullYear()}
                    </p>
                    <h2 style={{ margin: "6px 0", fontSize: 18, color: "#0b3b66" }}>{lessonData.title}</h2>
                </header>

                <main style={{
                    maxWidth: 1200, 
                    width: "100%", 
                    display: "flex", 
                    gap: 20, 
                    background: "rgba(255,255,255,0.95)",
                    borderRadius: 20, 
                    boxShadow: "0 10px 30px rgba(2,6,23,0.08)", 
                    overflow: "hidden", 
                    border: "1px solid rgba(10,60,120,0.06)"
                }}>
                    <div id="video-container" style={{ flex: 2, position: 'relative', background: "#000" }}>
                        <div style={{ position: "relative", width: "100%", paddingTop: "56.25%" }}>
                            <iframe
                                ref={iframeRef}
                                title="فيديو تعليمي على Vimeo"
                                src={`https://player.vimeo.com/video/${vimeoVideoId}?muted=0&transparent=0`}
                                frameBorder="0"
                                allow="autoplay; fullscreen; picture-in-picture"
                                allowFullScreen
                                style={{ position: "absolute", left: 0, top: 0, width: "100%", height: "100%" }}
                            />
                        </div>

                        {/* Overlay للأسئلة والنتائج - سيتم نقله ديناميكيًا عند الدخول في وضع fullscreen */}
                        <div ref={overlayRef} style={{
                            position: "absolute",
                            inset: 0,
                            display: (showQuestions || showResultOverlay || videoEnded) ? "flex" : "none",
                            alignItems: "center",
                            justifyContent: "center",
                            background: "linear-gradient(rgba(2,6,23,0.75), rgba(2,6,23,0.75))",
                            padding: 20,
                            zIndex: 9999,
                            pointerEvents: "auto"
                        }}>
                            {videoEnded ? (
                                <div style={{
                                    width: "100%", maxWidth: 820, background: "rgba(255,255,255,0.98)", borderRadius: 14, padding: 24,
                                    boxShadow: "0 8px 30px rgba(0,0,0,0.18)", color: "#04345b", textAlign: "center", position: "relative"
                                }}>
                                    <button
                                        onClick={() => setVideoEnded(false)}
                                        style={{
                                            position: "absolute", top: 16, right: 16, width: 32, height: 32,
                                            borderRadius: "50%", background: "#f1f5f9", border: "1px solid #e2e8f0",
                                            color: "#64748b", fontSize: 18, fontWeight: "bold", cursor: "pointer",
                                            display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.2s ease"
                                        }}
                                        onMouseOver={(e) => { e.target.style.background = "#e2e8f0"; e.target.style.color = "#475569"; }}
                                        onMouseOut={(e) => { e.target.style.background = "#f1f5f9"; e.target.style.color = "#64748b"; }}
                                    >
                                        ×
                                    </button>
                                    <h3 style={{ margin: "0 0 12px 0", fontSize: 24, color: "#003a66" }}>🎉 تهانينا!</h3>
                                    <p style={{ margin: "0 0 20px 0", fontSize: 18, color: "#12507a" }}>لقد أكملت الدرس بنجاح.</p>
                                    <button
                                        onClick={() => window.location.reload()}
                                        style={{
                                            padding: "12px 24px", borderRadius: 12, background: "linear-gradient(90deg,#2bb673,#1fa65a)",
                                            color: "#fff", fontWeight: 800, border: "none", cursor: "pointer", fontSize: 16
                                        }}
                                    >
                                        إعادة تشغيل الدرس
                                    </button>
                                </div>
                            ) : (
                                <div style={{ width: "100%", maxWidth: 820, background: "rgba(255,255,255,0.98)", borderRadius: 14, padding: 18, boxShadow: "0 8px 30px rgba(0,0,0,0.18)", color: "#04345b" }}>
                                    {!showResultOverlay && showQuestions && (
                                        <>
                                            <h3 style={{ margin: "0 0 8px 0", fontSize: 20, color: "#003a66" }}>أسئلة التحقق</h3>
                                            <p style={{ margin: "0 0 12px 0", color: "#12507a" }}>أجب عن جميع الأسئلة للمتابعة.</p>
                                            <div style={{ maxHeight: "48vh", overflow: "auto", paddingRight: 6 }}>
                                                {videoSegments[segmentIndex]?.questions.map((q) => (
                                                    <div key={q._id} style={{ marginBottom: 14 }}>
                                                        <p style={{ margin: "6px 0", fontWeight: 700 }}>{q.questionText}</p>
                                                        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                                                            {q.options.map(opt => (
                                                                <button
                                                                    key={opt}
                                                                    onClick={() => handleAnswerChange(q._id, opt)}
                                                                    style={{
                                                                        padding: "8px 12px", borderRadius: 10,
                                                                        border: answers[q._id] === opt ? "2px solid #0b63c4" : "1px solid #cfe6ff",
                                                                        background: answers[q._id] === opt ? "#0b63c4" : "#fff",
                                                                        color: answers[q._id] === opt ? "#fff" : "#0b3b66",
                                                                        cursor: "pointer", fontWeight: 600,
                                                                    }}
                                                                >
                                                                    {opt}
                                                                </button>
                                                            ))}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                            <div style={{ marginTop: 12 }}>
                                                <button
                                                    onClick={submitAnswers}
                                                    disabled={Object.keys(answers).length !== videoSegments[segmentIndex]?.questions.length}
                                                    style={{
                                                        width: "100%", padding: "12px 16px", borderRadius: 12,
                                                        background: Object.keys(answers).length === videoSegments[segmentIndex]?.questions.length ? "linear-gradient(90deg,#1663d6,#0b8bd6)" : "#c7dbf8",
                                                        color: "#fff", fontWeight: 800, border: "none",
                                                        cursor: Object.keys(answers).length === videoSegments[segmentIndex]?.questions.length ? "pointer" : "not-allowed",
                                                    }}
                                                >
                                                    إرسال الإجابات
                                                </button>
                                            </div>
                                        </>
                                    )}

                                    {showResultOverlay && score && (
                                        <>
                                            <h3 style={{ margin: 0, fontSize: 20 }}>
                                                {passed ? "🎉 نجحت في التحقق" : "⚠️ نتيجة التحقق"}
                                            </h3>
                                            <p style={{ marginTop: 8, fontWeight: 700 }}>حصلت على {score.correct} من {videoSegments[segmentIndex].passingScore} نقاط المطلوبة</p>
                                            <div style={{ marginTop: 14, display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
                                                {passed ? (
                                                    <button
                                                        onClick={continueAfterPass}
                                                        style={{
                                                            padding: "10px 16px", borderRadius: 12,
                                                            background: "linear-gradient(90deg,#2bb673,#1fa65a)",
                                                            color: "#fff", fontWeight: 800, border: "none", cursor: "pointer"
                                                        }}
                                                    >
                                                        متابعة الفيديو
                                                    </button>
                                                ) : (
                                                    <>
                                                        <button
                                                            onClick={tryQuestionsAgain}
                                                            style={{
                                                                padding: "10px 16px", borderRadius: 12,
                                                                background: "linear-gradient(90deg,#f6b443,#f59f1a)",
                                                                color: "#fff", fontWeight: 800, border: "none", cursor: "pointer"
                                                            }}
                                                        >
                                                            إعادة المحاولة
                                                        </button>
                                                        <button
                                                            onClick={watchPartAgain}
                                                            style={{
                                                                padding: "10px 16px", borderRadius: 12,
                                                                background: "#fff", color: "#0b63c4", fontWeight: 800,
                                                                border: "2px solid #cfe6ff", cursor: "pointer"
                                                            }}
                                                        >
                                                            مشاهدة هذا الجزء مرة أخرى
                                                        </button>
                                                    </>
                                                )}
                                            </div>
                                        </>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                    
                    <div style={{ flex: 1, padding: 20, borderLeft: '1px solid #e2e8f0', overflowY: 'auto' }}>
                        <h3 style={{ margin: "0 0 16px 0", color: "#0b3b66" }}>فصول الدرس</h3>
                        <ul style={{ listStyle: 'none', padding: 0 }}>
                            {videoSegments.map((seg, index) => (
                                <li 
                                    key={seg._id} 
                                    style={{
                                        padding: '12px',
                                        marginBottom: '8px',
                                        borderRadius: '8px',
                                        cursor: 'pointer',
                                        background: index === segmentIndex ? '#e0f0ff' : '#f0f4f7',
                                        color: index === segmentIndex ? '#004085' : '#4a5568',
                                        fontWeight: index === segmentIndex ? 'bold' : 'normal',
                                        transition: 'background 0.2s',
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                    }}
                                    onClick={() => {
                                        if (playerRef.current) {
                                            playerRef.current.setCurrentTime(seg.startTime);
                                        }
                                    }}
                                >
                                    <span>الجزء {index + 1}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </main>

                <footer style={{ maxWidth: 1200, width: "100%", textAlign: "center", marginTop: 18, color: "#0b63c4" }}>
                    <p style={{ margin: 0, fontStyle: "italic" }}>كن فضوليًا — كل نقطة تحقق تعزز فهمك.</p>
                </footer>
            </div>
        </>
    );
}