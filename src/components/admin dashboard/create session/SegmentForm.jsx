// SegmentForm.jsx
import React from 'react';

const QuestionForm = ({ question, onUpdate, onRemove, index }) => {
  const handleChange = (e) => {
    const { name, value } = e.target;
    onUpdate(index, { ...question, [name]: value });
  };
  
  const handleOptionsChange = (e, optIndex) => {
    const newOptions = [...(question.options || [])];
    newOptions[optIndex] = e.target.value;
    onUpdate(index, { ...question, options: newOptions });
  };
  
  const addOption = () => {
    onUpdate(index, { ...question, options: [...(question.options || []), ""] });
  };
  
  const removeOption = (optIndex) => {
    const newOptions = (question.options || []).filter((_, i) => i !== optIndex);
    onUpdate(index, { ...question, options: newOptions });
  };

  return (
    <div className="bg-gray-100 p-3 rounded-lg mt-2 mb-4 border border-gray-300">
      <div className="flex justify-between items-center mb-2">
        <h4 className="font-semibold text-sm">Question {index + 1}</h4>
        <button type="button" onClick={() => onRemove(index)} className="text-red-500 hover:text-red-700">Remove</button>
      </div>
      <input name="questionText" placeholder="Question Text" value={question.questionText || ""} onChange={handleChange} className="w-full p-2 border rounded-lg mb-2 text-sm" />
      <input name="correctAnswer" placeholder="Correct Answer" value={question.correctAnswer || ""} onChange={handleChange} className="w-full p-2 border rounded-lg mb-2 text-sm" />
      <input name="point" type="number" placeholder="Points (default 1)" value={question.point || 1} onChange={handleChange} className="w-full p-2 border rounded-lg mb-2 text-sm" />
      
      <div className="mt-2">
        <h5 className="font-semibold text-xs mb-1">Options:</h5>
        {(question.options || []).map((option, optIndex) => (
          <div key={optIndex} className="flex items-center mb-1">
            <input value={option} onChange={(e) => handleOptionsChange(e, optIndex)} className="w-full p-1 border rounded-lg text-sm" placeholder={`Option ${optIndex + 1}`} />
            <button type="button" onClick={() => removeOption(optIndex)} className="ml-2 text-red-400 hover:text-red-600 text-xs">x</button>
          </div>
        ))}
        <button type="button" onClick={addOption} className="bg-green-500 text-white text-xs px-2 py-1 rounded mt-1">Add Option</button>
      </div>
    </div>
  );
};

const SegmentForm = ({ segment, onUpdate, onRemove, index }) => {
  const handleChange = (e) => {
    const { name, value } = e.target;
    onUpdate(index, { ...segment, [name]: value });
  };

  const addQuestion = () => {
    onUpdate(index, {
      ...segment,
      questions: [...(segment.questions || []), { questionText: "", options: ["", ""] }]
    });
  };
  
  const handleQuestionUpdate = (qIndex, newQuestionData) => {
    const newQuestions = [...(segment.questions || [])];
    newQuestions[qIndex] = newQuestionData;
    onUpdate(index, { ...segment, questions: newQuestions });
  };
  
  const handleQuestionRemove = (qIndex) => {
    const newQuestions = (segment.questions || []).filter((_, i) => i !== qIndex);
    onUpdate(index, { ...segment, questions: newQuestions });
  };
  
  return (
    <div className="border border-blue-400 p-4 rounded-lg mb-4">
      <div className="flex justify-between items-center mb-2">
        <h3 className="font-bold text-blue-700">Segment {index + 1}</h3>
        <button type="button" onClick={() => onRemove(index)} className="text-red-500 hover:text-red-700">
          Remove Segment
        </button>
      </div>
      <input name="title" placeholder="Segment Title" value={segment.title || ""} onChange={handleChange} className="w-full p-2 border rounded-lg mb-2" />
      <div className="flex space-x-2 mb-2">
        <input name="startTime" type="number" placeholder="Start Time (seconds)" value={segment.startTime || ""} onChange={handleChange} className="w-1/3 p-2 border rounded-lg" />
        <input name="endTime" type="number" placeholder="End Time (seconds)" value={segment.endTime || ""} onChange={handleChange} className="w-1/3 p-2 border rounded-lg" />
        <input name="passingScore" type="number" placeholder="Passing Score" value={segment.passingScore || ""} onChange={handleChange} className="w-1/3 p-2 border rounded-lg" />
      </div>

      {/* ✅ حقول الأسئلة */}
      <div className="mt-4">
        <h4 className="font-semibold text-blue-600 mb-2">Questions</h4>
        {(segment.questions || []).map((question, qIndex) => (
          <QuestionForm
            key={qIndex}
            index={qIndex}
            question={question}
            onUpdate={handleQuestionUpdate}
            onRemove={handleQuestionRemove}
          />
        ))}
        <button type="button" onClick={addQuestion} className="bg-blue-500 text-white px-3 py-1 rounded-lg hover:bg-blue-600 mt-2">
          Add Question
        </button>
      </div>
    </div>
  );
};

export default SegmentForm;