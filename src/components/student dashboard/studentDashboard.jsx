import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_BASE_URL = 'http://localhost:3000/student';

const StudentDashboard = () => {
    const [studentData, setStudentData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [paymentMethod, setPaymentMethod] = useState('code');
    const [paymentCode, setPaymentCode] = useState('');
    const [amount, setAmount] = useState('');
    const [vodafoneCashNumber, setVodafoneCashNumber] = useState('');
    const [paymentImage, setPaymentImage] = useState(null);
    const [paymentMessage, setPaymentMessage] = useState(null);

    const fetchStudentData = async () => {
        try {
            const token = localStorage.getItem('access_token');
            if (!token) {
                throw new Error("You are not authorized. Please log in.");
            }
            const response = await axios.get(`${API_BASE_URL}/get_student_data`, {
                headers: { access_token: token },
            });
            setStudentData(response.data);
            setLoading(false);
        } catch (err) {
            setError(err.response?.data?.message || err.message || "An error occurred while fetching data.");
            setLoading(false);
        }
    };

    const handlePaymentSubmit = async (e) => {
        e.preventDefault();
        setPaymentMessage(null);
        const token = localStorage.getItem('access_token');
        const formData = new FormData();

        formData.append('paymentMethod', paymentMethod);

        if (paymentMethod === 'code') {
            formData.append('paymentCode', paymentCode);
        } else if (paymentMethod === 'vodafone_cash') {
            if (!amount || !vodafoneCashNumber || !paymentImage) {
                setPaymentMessage({ type: 'error', text: 'All Vodafone Cash fields are required.' });
                return;
            }
            formData.append('amount', amount);
            formData.append('vodafoneCashNumber', vodafoneCashNumber);
            
            // 🚨 هنا التعديل: تغيير اسم الحقل ليطابق الباك إند
            formData.append('VodeImage', paymentImage);
        }
        try {
            const response = await axios.post(`${API_BASE_URL}/make_session_payment`, formData, {
              headers: {
                'Content-Type': 'multipart/form-data',
                access_token: token,
              },
            });
          
            const msg = response.data?.message?.trim() || "";
          
            if (msg.toLowerCase().startsWith("payment successful")) {
              // 🔹 نجاح بالكود
              setPaymentMessage({ type: 'success', text: msg });
              fetchStudentData();
          
              // Reset form
              setPaymentCode('');
              setAmount('');
              setVodafoneCashNumber('');
              setPaymentImage(null);
              const fileInput = document.getElementById('vodafoneCashImage');
              if (fileInput) fileInput.value = null;
          
            } else if (msg.toLowerCase().includes("awaiting confirmation")) {
              // 🔹 فودافون كاش (بانتظار التأكيد) → أخضر
              setPaymentMessage({ type: 'success', text: msg });
          
              // ممكن تسيب البيانات زي ما هي أو تعمل reset زي الكود العادي
              setPaymentCode('');
              setAmount('');
              setVodafoneCashNumber('');
              setPaymentImage(null);
              const fileInput = document.getElementById('vodafoneCashImage');
              if (fileInput) fileInput.value = null;
          
            } else {
              // 🔹 أي حاجة تانية = خطأ
              setPaymentMessage({ type: 'error', text: msg || 'Payment failed. Please try again.' });
            }
          
          } catch (err) {
            setPaymentMessage({
              type: 'error',
              text: err.response?.data?.message || 'Payment failed. Please try again.',
            });
          }
          
          
    };

    useEffect(() => {
        fetchStudentData();
    }, []);

    if (loading) {
        return <div className="text-center p-8">Loading student data...</div>;
    }

    if (error) {
        return <div className="text-center p-8 text-red-600 font-bold">{error}</div>;
    }

    const { student, user } = studentData;

    return (
        <div className="container mx-auto p-6 bg-gray-100 min-h-screen font-sans text-right" dir="rtl">
            <div className="bg-white rounded-lg shadow-md p-8 mb-6">
                <h2 className="text-2xl font-bold text-gray-800 border-b-2 border-blue-900 pb-2 mb-4">ملفي الشخصي</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-gray-700">
                    <p><strong>الاسم:</strong> {student.fullName}</p>
                    <p><strong>المرحلة:</strong> {student.grade}</p>
                    <p><strong>رصيد الحصص:</strong> {student.sessionCredits || 0} حصة</p>
                    <p><strong>رقم الهاتف:</strong> {user.phoneNumber}</p>
                    <p><strong>رقم ولي الأمر:</strong> {student.parentPhoneNumber}</p>
                </div>
            </div>
            
            <div className="bg-white rounded-lg shadow-md p-8">
                <h2 className="text-2xl font-bold text-gray-800 border-b-2 border-blue-900 pb-2 mb-4">الدفع</h2>
                
                <div className="flex justify-start gap-4 mb-6">
                    <button
                        onClick={() => setPaymentMethod('code')}
                        className={`px-6 py-2 rounded-full font-semibold transition-colors duration-300 ${paymentMethod === 'code' ? 'bg-blue-900 text-white' : 'bg-gray-200 text-gray-800'}`}
                    >
                        دفع بالكود
                    </button>
                    <button
                        onClick={() => setPaymentMethod('vodafone_cash')}
                        className={`px-6 py-2 rounded-full font-semibold transition-colors duration-300 ${paymentMethod === 'vodafone_cash' ? 'bg-blue-900 text-white' : 'bg-gray-200 text-gray-800'}`}
                    >
                        فودافون كاش
                    </button>
                </div>

                <form onSubmit={handlePaymentSubmit} className="space-y-6">
                    {paymentMethod === 'code' && (
                        <div>
                            <label htmlFor="paymentCode" className="block text-gray-700 font-medium mb-2">أدخل كود الدفع</label>
                            <input
                                type="text"
                                id="paymentCode"
                                value={paymentCode}
                                onChange={(e) => setPaymentCode(e.target.value)}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                required
                            />
                        </div>
                    )}
                    
                    {paymentMethod === 'vodafone_cash' && (
                        <>
                            <div>
                                <label htmlFor="amount" className="block text-gray-700 font-medium mb-2">المبلغ</label>
                                <input
                                    type="number"
                                    id="amount"
                                    value={amount}
                                    onChange={(e) => setAmount(e.target.value)}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    required
                                />
                            </div>
                            <div>
                                <label htmlFor="vodafoneCashNumber" className="block text-gray-700 font-medium mb-2">رقم فودافون كاش</label>
                                <input
                                    type="text"
                                    id="vodafoneCashNumber"
                                    value={vodafoneCashNumber}
                                    onChange={(e) => setVodafoneCashNumber(e.target.value)}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    required
                                />
                            </div>
                            <div>
                                <label htmlFor="vodafoneCashImage" className="block text-gray-700 font-medium mb-2">صورة إيصال الدفع</label>
                                <input
                                    type="file"
                                    id="vodafoneCashImage"
                                    onChange={(e) => setPaymentImage(e.target.files[0])}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                                    required
                                />
                            </div>
                        </>
                    )}

                    <button
                        type="submit"
                        className="w-full py-3 bg-blue-900 text-white font-bold rounded-lg hover:bg-blue-800 transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        تأكيد الدفع
                    </button>
                </form>
                
                {paymentMessage && (
                    <div className={`mt-4 p-4 rounded-lg font-medium text-center ${paymentMessage.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {paymentMessage.text}
                    </div>
                )}
            </div>
        </div>
    );
};

export default StudentDashboard;