import React, { useEffect, useRef, useState } from "react";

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

const videoSegments = [
    {
        start: 0, end: 20, questions: [
            { id: 1, question: "What is the square root of 16?", options: ["2", "4", "8", "16"], answer: "4" },
            { id: 2, question: "Which symbol represents summation?", options: ["∫", "Σ", "π", "∞"], answer: "Σ" },
        ]
    },
    {
        start: 20, end: 40, questions: [
            { id: 3, question: "What is 5 × 6?", options: ["11", "30", "56", "60"], answer: "30" },
            { id: 4, question: "What does π approximately equal?", options: ["3.14", "2.17", "1.62", "4.13"], answer: "3.14" },
        ]
    },
    {
        start: 40, end: 60, questions: [
            { id: 5, question: "Derivative of x³ is?", options: ["3x²", "x²", "x³", "1"], answer: "3x²" },
            { id: 6, question: "Integral of 1 dx is?", options: ["x + C", "1", "0", "C"], answer: "x + C" },
        ]
    },
];

const lessonInfo = {
    lessonNumber: 1, year: 2024, lessonTitle: "Fundamentals of Algebra",
    mathBranch: "Algebra",
    description: "Explore the basics of algebra: variables, expressions, and equations. Interactive checkpoints every 20s.",
    duration: "1 minute", checkpoints: videoSegments.length,
};

export default function EducationalVideo() {
    const vimeoVideoId = "76979871"; // replace with your Vimeo ID
    const iframeRef = useRef(null);
    const playerRef = useRef(null);

    // state
    const [segmentIndex, setSegmentIndex] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const [isPausedForCheckpoint, setIsPausedForCheckpoint] = useState(false);
    const [showQuestions, setShowQuestions] = useState(false);
    const [showResultOverlay, setShowResultOverlay] = useState(false);
    const [answers, setAnswers] = useState({});
    const [score, setScore] = useState(null);
    const [videoEnded, setVideoEnded] = useState(false);

    // refs to avoid stale closures inside player event handlers
    const segmentIndexRef = useRef(segmentIndex);
    const isPlayingRef = useRef(isPlaying);
    const pausedForCheckpointRef = useRef(isPausedForCheckpoint);

    useEffect(() => { segmentIndexRef.current = segmentIndex; }, [segmentIndex]);
    useEffect(() => { isPlayingRef.current = isPlaying; }, [isPlaying]);
    useEffect(() => { pausedForCheckpointRef.current = isPausedForCheckpoint; }, [isPausedForCheckpoint]);

    // initialize Vimeo player and attach handler that uses refs
    useEffect(() => {
        let destroyed = false;
        function initPlayer() {
            if (playerRef.current || !window.Vimeo) return;
            playerRef.current = new window.Vimeo.Player(iframeRef.current);

            const onTimeUpdate = (data) => {
                if (destroyed) return;
                const seconds = data.seconds;
                const idx = segmentIndexRef.current;
                const playingNow = isPlayingRef.current;
                const pausedCheckpoint = pausedForCheckpointRef.current;

                // Safety: if idx is out of bounds, do nothing
                if (idx >= videoSegments.length) return;

                // Pause when the current segment reaches its "end" and we're playing
                // small epsilon to avoid floating point edge cases
                if (playingNow && !pausedCheckpoint && seconds >= (videoSegments[idx].end - 0.2)) {
                    playerRef.current.pause().catch(() => { });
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

            // optional: resume playing from the first segment start
            playerRef.current.setCurrentTime(videoSegments[segmentIndexRef.current].start || 0)
                .then(() => playerRef.current.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false)))
                .catch(() => { });

            // cleanup on unmount
            return () => {
                destroyed = true;
                try {
                    playerRef.current.off && playerRef.current.off("timeupdate", onTimeUpdate);
                    playerRef.current.off && playerRef.current.off("ended", onEnded);
                } catch (e) { }
            };
        }

        if (!window.Vimeo) {
            const tag = document.createElement("script");
            tag.src = "https://player.vimeo.com/api/player.js";
            tag.async = true;
            tag.onload = initPlayer;
            document.body.appendChild(tag);
            return () => { /* nothing to cleanup here; script stays */ };
        } else {
            const cleanup = initPlayer();
            return cleanup;
        }
        // we intentionally run this effect only once on mount
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Whenever segmentIndex or isPlaying changes to "play next segment", ensure player seeks to its start before playing.
    useEffect(() => {
        if (!playerRef.current) return;
        if (isPlaying && segmentIndex < videoSegments.length) {
            const seg = videoSegments[segmentIndex];
            // set current time to start of the new segment then play.
            playerRef.current.setCurrentTime(seg.start).then(() => {
                return playerRef.current.play();
            }).then(() => {
                setIsPlaying(true);
                setIsPausedForCheckpoint(false);
            }).catch(() => {
                // ignore play errors (autoplay restrictions)
                setIsPlaying(false);
            });
        }
        // ensure this runs when segmentIndex or isPlaying changes to true
    }, [segmentIndex, isPlaying]);

    // answer handling
    const handleAnswerChange = (questionId, opt) => {
        setAnswers(prev => ({ ...prev, [questionId]: opt }));
    };

    const submitAnswers = () => {
        const seg = videoSegments[segmentIndex];
        let correctCount = 0;
        seg.questions.forEach(q => { if (answers[q.id] === q.answer) correctCount++; });
        setScore({ correct: correctCount, total: seg.questions.length });
        setShowResultOverlay(true);
        setShowQuestions(false);
    };

    // Continue when passed: resume from current time until next checkpoint
    const continueAfterPass = () => {
        // advance the segmentIndex so the next pause happens at the next checkpoint end
        const nextIndex = Math.min(segmentIndex + 1, videoSegments.length);
        setSegmentIndex(nextIndex);
        // mark playing true; effect will seek to new segment start and play
        setShowResultOverlay(false);
        setAnswers({});
        setScore(null);
        setIsPlaying(true);
        setIsPausedForCheckpoint(false);
    };

    // Try questions again (stay paused, show questions overlay)
    const tryQuestionsAgain = () => {
        setShowResultOverlay(false);
        setAnswers({});
        setScore(null);
        setShowQuestions(true);
        // remain paused at current time
    };

    // Watch this part again: seek to current segment start then play
    const watchPartAgain = () => {
        const seg = videoSegments[segmentIndex];
        setShowResultOverlay(false);
        setShowQuestions(false);
        setAnswers({});
        setScore(null);
        setIsPausedForCheckpoint(false);
        if (playerRef.current) {
            playerRef.current.setCurrentTime(seg.start).then(() => {
                playerRef.current.play().then(() => {
                    setIsPlaying(true);
                }).catch(() => setIsPlaying(false));
            }).catch(() => { });
        }
    };

    // determine pass (70%)
    const passed = score && (score.correct / score.total) >= 0.7;

    return (
        <>
            <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0 }}>
                {mathSymbols.concat(mathSymbols).map((s, i) => <FloatingSymbol key={i} symbol={s} />)}
            </div>

            <div style={{ minHeight: "100vh", padding: 24, display: "flex", flexDirection: "column", alignItems: "center", background: "linear-gradient(180deg,#f0f8ff,#fff)" }}>
                <header style={{ maxWidth: 900, width: "100%", textAlign: "center", marginBottom: 12 }}>
                    <p style={{ fontSize: 13, fontWeight: 600, letterSpacing: 1.2, color: "#0f4c81" }}>
                        Lesson {lessonInfo.lessonNumber} · Year {lessonInfo.year}
                    </p>
                    <h2 style={{ margin: "6px 0", fontSize: 18, color: "#0b3b66" }}>{lessonInfo.lessonTitle}</h2>
                </header>

                <main style={{ maxWidth: 900, width: "100%", background: "rgba(255,255,255,0.95)", borderRadius: 20, boxShadow: "0 10px 30px rgba(2,6,23,0.08)", overflow: "hidden", border: "1px solid rgba(10,60,120,0.06)" }}>
                    <div style={{ position: "relative", width: "100%", paddingTop: "56.25%", background: "#000" }}>
                        <iframe
                            ref={iframeRef}
                            title="Vimeo educational"
                            src={`https://player.vimeo.com/video/${vimeoVideoId}?muted=0&transparent=0`}
                            frameBorder="0"
                            allow="autoplay; fullscreen; picture-in-picture"
                            allowFullScreen
                            style={{ position: "absolute", left: 0, top: 0, width: "100%", height: "100%" }}
                        />

                        {videoEnded ? (
                            <div style={{
                                position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center",
                                background: "linear-gradient(rgba(2,6,23,0.75), rgba(2,6,23,0.75))", padding: 20
                            }}>
                                <div style={{
                                    width: "100%",
                                    maxWidth: 820,
                                    background: "rgba(255,255,255,0.98)",
                                    borderRadius: 14,
                                    padding: 24,
                                    boxShadow: "0 8px 30px rgba(0,0,0,0.18)",
                                    color: "#04345b",
                                    textAlign: "center",
                                    position: "relative"  // Added for positioning the close button
                                }}>
                                    {/* Close button (X) */}
                                    <button
                                        onClick={() => setVideoEnded(false)}
                                        style={{
                                            position: "absolute",
                                            top: 16,
                                            right: 16,
                                            width: 32,
                                            height: 32,
                                            borderRadius: "50%",
                                            background: "#f1f5f9",
                                            border: "1px solid #e2e8f0",
                                            color: "#64748b",
                                            fontSize: 18,
                                            fontWeight: "bold",
                                            cursor: "pointer",
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                            transition: "all 0.2s ease"
                                        }}
                                        onMouseOver={(e) => {
                                            e.target.style.background = "#e2e8f0";
                                            e.target.style.color = "#475569";
                                        }}
                                        onMouseOut={(e) => {
                                            e.target.style.background = "#f1f5f9";
                                            e.target.style.color = "#64748b";
                                        }}
                                    >
                                        ×
                                    </button>

                                    <h3 style={{ margin: "0 0 12px 0", fontSize: 24, color: "#003a66" }}>🎉 Congratulations!</h3>
                                    <p style={{ margin: "0 0 20px 0", fontSize: 18, color: "#12507a" }}>
                                        You have successfully completed the lesson.
                                    </p>
                                    <button
                                        onClick={() => window.location.reload()}
                                        style={{
                                            padding: "12px 24px",
                                            borderRadius: 12,
                                            background: "linear-gradient(90deg,#2bb673,#1fa65a)",
                                            color: "#fff",
                                            fontWeight: 800,
                                            border: "none",
                                            cursor: "pointer",
                                            fontSize: 16
                                        }}
                                    >
                                        Restart Lesson
                                    </button>
                                </div>
                            </div>
                        ) : (showQuestions || showResultOverlay) && (
                            <div style={{
                                position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center",
                                background: "linear-gradient(rgba(2,6,23,0.45), rgba(2,6,23,0.45))", padding: 20
                            }}>
                                <div style={{ width: "100%", maxWidth: 820, background: "rgba(255,255,255,0.98)", borderRadius: 14, padding: 18, boxShadow: "0 8px 30px rgba(0,0,0,0.18)", color: "#04345b" }}>
                                    {!showResultOverlay && showQuestions && (
                                        <>
                                            <h3 style={{ margin: "0 0 8px 0", fontSize: 20, color: "#003a66" }}>Checkpoint Questions</h3>
                                            <p style={{ margin: "0 0 12px 0", color: "#12507a" }}>
                                                Answer all questions to continue the video.
                                            </p>

                                            <div style={{ maxHeight: "48vh", overflow: "auto", paddingRight: 6 }}>
                                                {videoSegments[segmentIndex].questions.map((q) => (
                                                    <div key={q.id} style={{ marginBottom: 14 }}>
                                                        <p style={{ margin: "6px 0", fontWeight: 700 }}>{q.question}</p>
                                                        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                                                            {q.options.map(opt => (
                                                                <button
                                                                    key={opt}
                                                                    onClick={() => handleAnswerChange(q.id, opt)}
                                                                    style={{
                                                                        padding: "8px 12px",
                                                                        borderRadius: 10,
                                                                        border: answers[q.id] === opt ? "2px solid #0b63c4" : "1px solid #cfe6ff",
                                                                        background: answers[q.id] === opt ? "#0b63c4" : "#fff",
                                                                        color: answers[q.id] === opt ? "#fff" : "#0b3b66",
                                                                        cursor: "pointer",
                                                                        fontWeight: 600,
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
                                                    disabled={Object.keys(answers).length !== videoSegments[segmentIndex].questions.length}
                                                    style={{
                                                        width: "100%",
                                                        padding: "12px 16px",
                                                        borderRadius: 12,
                                                        background: Object.keys(answers).length === videoSegments[segmentIndex].questions.length ? "linear-gradient(90deg,#1663d6,#0b8bd6)" : "#c7dbf8",
                                                        color: "#fff",
                                                        fontWeight: 800,
                                                        border: "none",
                                                        cursor: Object.keys(answers).length === videoSegments[segmentIndex].questions.length ? "pointer" : "not-allowed",
                                                    }}
                                                >
                                                    Submit Answers
                                                </button>
                                            </div>
                                        </>
                                    )}

                                    {showResultOverlay && score && (
                                        <>
                                            <h3 style={{ margin: 0, fontSize: 20 }}>
                                                {passed ? "🎉 Checkpoint Passed" : "⚠️ Checkpoint Result"}
                                            </h3>

                                            <p style={{ marginTop: 8, fontWeight: 700 }}>
                                                You got {score.correct} out of {score.total}
                                            </p>

                                            <div style={{ marginTop: 14, display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
                                                {passed ? (
                                                    <button
                                                        onClick={continueAfterPass}
                                                        style={{
                                                            padding: "10px 16px",
                                                            borderRadius: 12,
                                                            background: "linear-gradient(90deg,#2bb673,#1fa65a)",
                                                            color: "#fff",
                                                            fontWeight: 800,
                                                            border: "none",
                                                            cursor: "pointer"
                                                        }}
                                                    >
                                                        Continue Video
                                                    </button>
                                                ) : (
                                                    <>
                                                        <button
                                                            onClick={tryQuestionsAgain}
                                                            style={{
                                                                padding: "10px 16px",
                                                                borderRadius: 12,
                                                                background: "linear-gradient(90deg,#f6b443,#f59f1a)",
                                                                color: "#fff",
                                                                fontWeight: 800,
                                                                border: "none",
                                                                cursor: "pointer"
                                                            }}
                                                        >
                                                            Try Questions Again
                                                        </button>

                                                        <button
                                                            onClick={watchPartAgain}
                                                            style={{
                                                                padding: "10px 16px",
                                                                borderRadius: 12,
                                                                background: "#fff",
                                                                color: "#0b63c4",
                                                                fontWeight: 800,
                                                                border: "2px solid #cfe6ff",
                                                                cursor: "pointer"
                                                            }}
                                                        >
                                                            Watch This Part Again
                                                        </button>
                                                    </>
                                                )}
                                            </div>
                                        </>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>

                    <div style={{ padding: 20 }}>
                        <h1 style={{ margin: 0, fontSize: 22, color: "#052f53" }}>{lessonInfo.lessonTitle}</h1>
                        <p style={{ marginTop: 8, fontWeight: 700, color: "#0b63c4" }}>Branch: {lessonInfo.mathBranch}</p>
                        <p style={{ marginTop: 10, color: "#114a6a", lineHeight: 1.5 }}>{lessonInfo.description}</p>

                        <div style={{ marginTop: 16, display: "flex", gap: 12, flexWrap: "wrap" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 8, background: "#eef7ff", padding: "8px 12px", borderRadius: 999 }}>
                                <strong style={{ color: "#0b63c4" }}>Duration:</strong> <span style={{ color: "#0b63c4" }}>{lessonInfo.duration}</span>
                            </div>
                            <div style={{ display: "flex", alignItems: "center", gap: 8, background: "#eef7ff", padding: "8px 12px", borderRadius: 999 }}>
                                <strong style={{ color: "#0b63c4" }}>Checkpoints:</strong> <span style={{ color: "#0b63c4" }}>{lessonInfo.checkpoints}</span>
                            </div>
                        </div>
                    </div>
                </main>

                <footer style={{ maxWidth: 900, width: "100%", textAlign: "center", marginTop: 18, color: "#0b63c4" }}>
                    <p style={{ margin: 0, fontStyle: "italic" }}>Stay curious — each checkpoint strengthens understanding.</p>
                </footer>
            </div>
        </>
    );
}