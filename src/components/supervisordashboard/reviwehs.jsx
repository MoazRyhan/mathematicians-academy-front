import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';

const SupervisorReviewComponent = () => {
    const { submissionId } = useParams();
    const navigate = useNavigate();
    const token = localStorage.getItem('access_token');
    const API_URL = 'http://localhost:3000/supervisor'; // Supervisor API path

    const [submission, setSubmission] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [rejectionNote, setRejectionNote] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        const fetchSubmissionData = async () => {
            if (!token) {
                setError('You must be logged in first.');
                setLoading(false);
                return;
            }
            try {
                // Using the shared get_hs_submission_service
                const res = await axios.get(`http://localhost:3000/assistant/get_hs_submission?submissionId=${submissionId}`, {
                    headers: { access_token: token }
                });
                setSubmission(res.data.submission);
            } catch (err) {
                console.error('Failed to fetch submission details:', err);
                setError(err.response?.data?.message || 'Failed to load submission data.');
            } finally {
                setLoading(false);
            }
        };

        fetchSubmissionData();
    }, [submissionId, token]);

    const handleConfirm = async () => {
        setIsSubmitting(true);
        setError('');
        try {
            await axios.put(
                `${API_URL}/confirm_correction`,
                { submissionId },
                { headers: { access_token: token } }
            );
            alert('Correction successfully confirmed!');
            navigate('/supervisor-dashboard'); // Return to the dashboard
        } catch (err) {
            console.error('Failed to confirm correction:', err);
            setError(err.response?.data?.message || 'Failed to confirm correction.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleReject = async () => {
        if (!rejectionNote.trim()) {
            setError('A rejection note is required to resubmit the correction.');
            return;
        }
        setIsSubmitting(true);
        setError('');
        try {
            await axios.put(
                `${API_URL}/reject_correction`,
                { submissionId, supervisorComment: rejectionNote },
                { headers: { access_token: token } }
            );
            alert('Correction rejected and returned to the assistant!');
            navigate('/supervisor-dashboard'); // Return to the dashboard
        } catch (err) {
            console.error('Failed to reject correction:', err);
            setError(err.response?.data?.message || 'Failed to reject correction.');
        } finally {
            setIsSubmitting(false);
        }
    };

    // --- Loading and Error States ---
    if (loading) return <div>Loading data...</div>;
    if (error) return <div>Error: {error}</div>;
    if (!submission) return <div>No data available for this submission.</div>;

    return (
        <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
            <h2>Review Student Submission: {submission.student?.fullName}</h2>

            {/* Display the student's solution PDF file */}
            {submission.pdfSolution?.files?.secure_url && (
                <div style={{ marginBottom: '20px' }}>
                    <h3>Student's Solution</h3>
                    <iframe
                        src={submission.pdfSolution.files.secure_url}
                        width="100%"
                        height="600px"
                        style={{ border: '1px solid #ccc', borderRadius: '8px' }}
                        title="Student Submission PDF"
                    >
                        Your browser does not support PDF viewing.
                    </iframe>
                </div>
            )}

            {/* Display assistant's corrections */}
            <div>
                <h3>Assistant's Corrections</h3>
                {submission.studentResultHS.answers.questions.map((q, index) => (
                    <div key={q.questionId} style={{ border: '1px solid #eee', padding: '15px', marginBottom: '15px', borderRadius: '8px', backgroundColor: '#f9f9f9' }}>
                        <h4>Question {index + 1}</h4>
                        <p><strong>Question Text:</strong> {q.questionText}</p>
                        
                        <div style={{ borderLeft: '3px solid #007bff', paddingLeft: '10px', marginTop: '10px' }}>
                            <p><strong>Original Grade:</strong> {q.grade}, <strong>Original Points:</strong> {q.points}</p>
                            <p><strong>Corrected Grade:</strong> {q.gradeAfter}</p>
                            <p><strong>Corrected Points:</strong> {q.point}</p>
                            <p><strong>Answer Status:</strong> {q.isCorrect ? 'Correct' : 'Incorrect'}</p>
                            <p><strong>Assistant's Notes:</strong> {q.assistantNotes || 'No notes'}</p>
                        </div>

                        {/* ✅ Display previous supervisor note in case of rejection */}
                        {q.didSomeThingWrong && (
                            <div style={{ marginTop: '15px', border: '1px solid #ffcc00', padding: '10px', borderRadius: '4px', backgroundColor: '#fffbe6' }}>
                                <p style={{ fontWeight: 'bold', color: '#e69900' }}>Previous Supervisor's Note:</p>
                                <p>{q.supervisorComment}</p>
                            </div>
                        )}
                    </div>
                ))}
            </div>

            {/* Supervisor's action buttons */}
            <div style={{ marginTop: '30px' }}>
                <button 
                    onClick={handleConfirm} 
                    disabled={isSubmitting} 
                    style={{ padding: '10px 20px', fontSize: '16px', cursor: 'pointer', backgroundColor: '#28a745', color: 'white', border: 'none', borderRadius: '5px', marginRight: '10px' }}
                >
                    {isSubmitting ? 'Confirming...' : 'Confirm Correction'}
                </button>
                <div style={{ marginTop: '15px' }}>
                    <textarea
                        placeholder="Enter rejection note here..."
                        value={rejectionNote}
                        onChange={(e) => setRejectionNote(e.target.value)}
                        style={{ width: 'calc(100% - 22px)', padding: '10px', borderRadius: '5px', border: '1px solid #ccc', resize: 'vertical' }}
                    />
                    <button 
                        onClick={handleReject} 
                        disabled={isSubmitting} 
                        style={{ padding: '10px 20px', fontSize: '16px', cursor: 'pointer', backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: '5px', marginTop: '10px' }}
                    >
                        {isSubmitting ? 'Rejecting...' : 'Reject Correction'}
                    </button>
                </div>
                {error && <div style={{ color: 'red', marginTop: '10px' }}>{error}</div>}
            </div>
        </div>
    );
};

export default SupervisorReviewComponent;