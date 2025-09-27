import React, { useState } from "react";

export default function TeacherForm({ questions, setQuestions }) {
  const [questionText, setQuestionText] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    const newQuestion = { id: questions.length + 1, questionText };
    setQuestions([...questions, newQuestion]);
    setQuestionText("");
  };

  return (
    <form onSubmit={handleSubmit} className="p-4 border rounded">
      <h2 className="text-lg font-bold mb-2">إنشاء سؤال جديد</h2>
      <textarea
        className="w-full p-2 border rounded"
        rows={5}
        value={questionText}
        onChange={(e) => setQuestionText(e.target.value)}
        placeholder="اكتب السؤال هنا باستخدام LaTeX لو عايز (مثال: \frac{dy}{dx} = 6x^2 + bx)"
      />
      <button
        type="submit"
        className="mt-2 bg-blue-500 text-white px-4 py-2 rounded"
      >
        حفظ
      </button>
    </form>
  );
}
