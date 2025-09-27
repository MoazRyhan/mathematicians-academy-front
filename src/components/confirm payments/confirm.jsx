import React, { useEffect, useState } from 'react';
import axios from 'axios';

const PendingPayments = () => {
  const [pendingPayments, setPendingPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    const fetchPendingPayments = async () => {
      try {
        const response = await axios.get('http://localhost:5000/accountant/pending-payments', {
          headers: {
            token: localStorage.getItem('token'),
          },
        });
        setPendingPayments(response.data.data || []);
      } catch (err) {
        setError('Error fetching pending payments');
      } finally {
        setLoading(false);
      }
    };

    fetchPendingPayments();
  }, []);

  const confirmPayment = async (studentId) => {
    try {
      const response = await axios.post(
        'http://localhost:5000/accountant/confirm-payment',
        { studentId },
        {
          headers: {
            token: localStorage.getItem('token'),
          },
        }
      );
      setMessage({ type: 'success', text: response.data.message || 'Payment confirmed successfully!' });
      // Remove the confirmed payment from the list
      setPendingPayments(prev => prev.filter(payment => payment.studentId !== studentId));
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to confirm payment' });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen text-blue-600 text-xl">
        Loading pending payments...
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen text-red-500 text-xl">
        {error}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f9fafb] p-8">
      <h1 className="text-4xl font-bold text-[#337ab7] mb-8 text-center">Pending Payments</h1>

      {message.text && (
        <div
          className={`mb-6 p-4 rounded-xl text-center font-semibold transition ${
            message.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
          }`}
        >
          {message.text}
        </div>
      )}

      {pendingPayments.length === 0 ? (
        <div className="text-center text-gray-600 text-lg">No pending payments found.</div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {pendingPayments.map(payment => (
            <div
              key={payment.studentId}
              className="bg-white p-6 rounded-2xl shadow-md border border-[#f57f21] hover:shadow-lg transition hover:scale-105 duration-200"
            >
              <h2 className="text-2xl font-semibold text-[#337ab7] mb-2">{payment.studentName}</h2>
              <p className="text-gray-700 mb-1">Course: <span className="font-medium">{payment.courseName} - {payment.courseTitle}</span></p>
              <p className="text-[#f57f21] font-bold text-lg mb-4">Amount: {payment.amount} EGP</p>
              <button
                onClick={() => confirmPayment(payment.studentId)}
                className="w-full bg-[#337ab7] hover:bg-[#285f94] text-white font-semibold py-2 rounded-xl transition"
              >
                Confirm Payment
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PendingPayments;
