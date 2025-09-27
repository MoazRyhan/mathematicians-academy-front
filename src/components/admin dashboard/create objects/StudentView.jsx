import React from "react";
import { MathJax, MathJaxContext } from "better-react-mathjax";

export default function StudentView({ questions }) {
  return (
    <MathJaxContext>
      <div className="p-4">
        <h2 className="text-lg font-bold mb-4">الأسئلة</h2>
        {questions.map((q) => (
          <div key={q.id} className="mb-4 p-2 border rounded">
            <MathJax>{q.questionText}</MathJax>
          </div>
        ))}
      </div>
    </MathJaxContext>
  );
}
