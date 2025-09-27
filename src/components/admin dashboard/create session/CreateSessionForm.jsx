import React, { useState, useEffect } from "react";
import axios from 'axios';
const API_URL = "http://localhost:3000/teacher"
const CreateSessionForm = () => {
  // Lesson creation state
  const [lessonData, setLessonData] = useState({
    title: "",
    mathBranch: "", // ✅ New field
    prerequisites: [], // ✅ New field
    videoUrl: "",
    grade: "first_secondary", // ✅ Value updated to match API
    division: "", // ✅ Field name updated to match API
    isActive: false, // ✅ New field
    availabilityType: "immediate", // ✅ New field
    availableAt: "", // ✅ New field
    availableTill: "", // ✅ New field
    videoWatchPoints: 0, // ✅ New field
    segments: []
  });
  
  // Current editing state
  const [currentSegment, setCurrentSegment] = useState(0);
  const [showSegmentForm, setShowSegmentForm] = useState(false);
  // ✅ State to manage API request
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  // Determine if the division field should be shown
  const shouldShowDivision = lessonData.grade === "second_secondary" || lessonData.grade === "third_secondary";

  // Automatically update segment times on change
  useEffect(() => {
    const updatedSegments = [...lessonData.segments];
    
    for (let i = 1; i < updatedSegments.length; i++) {
      if (updatedSegments[i].end) {
        updatedSegments[i] = {
          ...updatedSegments[i],
          start: updatedSegments[i - 1].end
        };
      }
    }
    
    setLessonData({
      ...lessonData,
      segments: updatedSegments
    });
  }, [lessonData.segments.map(s => s.end).join()]);

  // Add a new segment
  const addNewSegment = () => {
    const newSegment = {
      title: "", // ✅ New field
      passingScore: 0, // ✅ New field
      start: lessonData.segments.length > 0 
        ? lessonData.segments[lessonData.segments.length - 1].end 
        : 0,
      end: lessonData.segments.length > 0 
        ? lessonData.segments[lessonData.segments.length - 1].end + 20 
        : 20,
      questions: []
    };
    
    setLessonData({
      ...lessonData,
      segments: [...lessonData.segments, newSegment]
    });
    
    setCurrentSegment(lessonData.segments.length);
    setShowSegmentForm(true);
  };

  // Update segment data
  const updateSegment = (index, field, value) => {
    const updatedSegments = [...lessonData.segments];
    
    // If changing the end time, check that it's after the start
    if (field === "end") {
      const numValue = parseInt(value);
      if (numValue <= updatedSegments[index].start) {
        alert("End time must be after start time");
        return;
      }
    }
    
    updatedSegments[index] = {
      ...updatedSegments[index],
      [field]: field === "end" || field === "start" || field === "passingScore" ? parseInt(value) : value
    };
    
    setLessonData({
      ...lessonData,
      segments: updatedSegments
    });
  };

  // Add a new question to the current segment
  const addQuestionToSegment = (segmentIndex) => {
    const newQuestion = {
      id: Date.now(),
      question: "",
      point: 1, // ✅ New field
      options: ["", "", "", ""],
      answer: ""
    };
    
    const updatedSegments = [...lessonData.segments];
    updatedSegments[segmentIndex].questions.push(newQuestion);
    
    setLessonData({
      ...lessonData,
      segments: updatedSegments
    });
  };

  // Update question data
  const updateQuestion = (segmentIndex, questionIndex, field, value) => {
    const updatedSegments = [...lessonData.segments];
    const questions = [...updatedSegments[segmentIndex].questions];
    
    if (field.startsWith("option-")) {
      const optIndex = parseInt(field.split("-")[1]);
      questions[questionIndex].options[optIndex] = value;
    } else {
      questions[questionIndex] = {
        ...questions[questionIndex],
        [field]: field === "point" ? parseInt(value) : value
      };
    }
    
    updatedSegments[segmentIndex].questions = questions;
    setLessonData({
      ...lessonData,
      segments: updatedSegments
    });
  };

  // Delete a question
  const deleteQuestion = (segmentIndex, questionIndex) => {
    const updatedSegments = [...lessonData.segments];
    updatedSegments[segmentIndex].questions.splice(questionIndex, 1);
    
    setLessonData({
      ...lessonData,
      segments: updatedSegments
    });
  };

  // Delete a segment
  const deleteSegment = (segmentIndex) => {
    const updatedSegments = [...lessonData.segments];
    updatedSegments.splice(segmentIndex, 1);
    
    // Adjust remaining segment times
    for (let i = segmentIndex; i < updatedSegments.length; i++) {
      if (i === 0) {
        updatedSegments[i].start = 0;
      } else {
        updatedSegments[i].start = updatedSegments[i-1].end;
      }
    }
    
    setLessonData({
      ...lessonData,
      segments: updatedSegments
    });
  };

  // Submit the final lesson
  const submitLesson = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    
    // Data validation
    if (!lessonData.title || !lessonData.videoUrl || !lessonData.mathBranch || !lessonData.availableTill || lessonData.videoWatchPoints == null) {
      setError("Please fill in all required fields.");
      return;
    }
    
    if (shouldShowDivision && !lessonData.division) {
      setError("Please select the division (Scientific/Literary).");
      return;
    }

    if (lessonData.availabilityType === 'scheduled' && !lessonData.availableAt) {
      setError("Please specify availability time when 'scheduled' is selected.");
      return;
    }
    
    if (lessonData.segments.length === 0) {
      setError("Please add at least one segment.");
      return;
    }
    
    for (let i = 0; i < lessonData.segments.length; i++) {
      const segment = lessonData.segments[i];
      
      if (!segment.title || segment.end <= segment.start || segment.passingScore == null) {
        setError(`Segment ${i + 1}: Please enter a valid title, passing score, and end time.`);
        return;
      }
      
      if (i > 0 && segment.start !== lessonData.segments[i-1].end) {
        setError(`Segment ${i + 1}: Start time must equal the end time of the previous segment.`);
        return;
      }
      
      if (segment.questions.length === 0) {
        setError(`Segment ${i + 1}: Please add at least one question.`);
        return;
      }
      
      for (let j = 0; j < segment.questions.length; j++) {
        const question = segment.questions[j];
        
        if (!question.question || !question.answer || question.options.includes("")) {
          setError(`Segment ${i + 1}, Question ${j + 1}: Please fill in the question text, correct answer, and all options.`);
          return;
        }
      }
    }
    
    // ✅ Build the data object that matches the API
    const apiPayload = {
      title: lessonData.title,
      mathBranch: lessonData.mathBranch,
      prerequisites: lessonData.prerequisites,
      videoLink: lessonData.videoUrl, // ✅ Change field name
      grade: lessonData.grade,
      division: lessonData.division, // ✅ Change field name
      isActive: lessonData.isActive,
      availabilityType: lessonData.availabilityType,
      // ✅ Add availableAt field based on availabilityType
      availableAt: lessonData.availabilityType === 'scheduled' ? lessonData.availableAt : undefined,
      availableTill: lessonData.availableTill,
      videoWatchPoints: lessonData.videoWatchPoints,
      segments: lessonData.segments.map(seg => ({
        title: seg.title,
        passingScore: seg.passingScore,
        startTime: seg.start, // ✅ Change field name
        endTime: seg.end, // ✅ Change field name
        questions: seg.questions.map(q => ({
          questionText: q.question, // ✅ Change field name
          correctAnswer: q.answer, // ✅ Change field name
          options: q.options,
          point: q.point,
        }))
      }))
    };

    try {
      setLoading(true);
      // ✅ تم تعديل هذا السطر لإرسال التوكن في الـ Headers
      const response = await axios.post(
        `${API_URL}/add_session`,
        apiPayload,
        { 
          headers: {
            access_token: localStorage.getItem("access_token"),
          },
        }
      );
      console.log("Final lesson:", response.data);
      setSuccess("✅ Lesson created successfully!");
      // You can reset the form here if you want
      // setLessonData(...)
    } catch (err) {
      console.error("Error creating lesson:", err.response ? err.response.data : err.message);
      setError(err.response ? err.response.data.message : "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-md p-8">
        <h1 className="text-3xl font-bold text-center text-blue-800 mb-8">
          Create a New Lesson
        </h1>
        
        <form onSubmit={submitLesson}>
          {/* Basic Lesson Information */}
          <div className="mb-8 p-6 bg-blue-50 rounded-lg">
            <h2 className="text-xl font-semibold text-blue-700 mb-4">Lesson Information</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Lesson Title
                </label>
                <input
                  type="text"
                  value={lessonData.title}
                  onChange={(e) => setLessonData({...lessonData, title: e.target.value})}
                  className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter lesson title"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Lesson Description
                </label>
                <textarea
                  value={lessonData.description}
                  onChange={(e) => setLessonData({...lessonData, description: e.target.value})}
                  className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  rows="3"
                  placeholder="Enter a description for the lesson"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Video URL
                </label>
                <input
                  type="url"
                  value={lessonData.videoUrl}
                  onChange={(e) => setLessonData({...lessonData, videoUrl: e.target.value})}
                  className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter video URL"
                  required
                />
              </div>
            
              {/* ✅ New fields */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Math Branch
                  </label>
                  <input
                    type="text"
                    value={lessonData.mathBranch}
                    onChange={(e) => setLessonData({...lessonData, mathBranch: e.target.value})}
                    className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Example: Algebra, Geometry..."
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Video Watch Points
                  </label>
                  <input
                    type="number"
                    value={lessonData.videoWatchPoints}
                    onChange={(e) => setLessonData({...lessonData, videoWatchPoints: e.target.value})}
                    className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    min="0"
                    required
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Grade
                  </label>
                  <select
                    value={lessonData.grade}
                    onChange={(e) => setLessonData({
                      ...lessonData, 
                      grade: e.target.value,
                      division: (e.target.value === "second_secondary" || e.target.value === "third_secondary") ? lessonData.division : ""
                    })}
                    className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="first_secondary">First Secondary</option>
                    <option value="second_secondary">Second Secondary</option>
                    <option value="third_secondary">Third Secondary</option>
                  </select>
                </div>
                
                {shouldShowDivision && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Division
                    </label>
                    <select
                      value={lessonData.division}
                      onChange={(e) => setLessonData({...lessonData, division: e.target.value})}
                      className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      required={shouldShowDivision}
                    >
                      <option value="">Select Division</option>
                      <option value="scientific">Scientific</option>
                      <option value="literary">Literary</option>
                    </select>
                  </div>
                )}
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Availability Type
                  </label>
                  <select
                    value={lessonData.availabilityType}
                    onChange={(e) => setLessonData({...lessonData, availabilityType: e.target.value})}
                    className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="immediate">Immediate</option>
                    <option value="scheduled">Scheduled</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Available Until (Date & Time)
                  </label>
                  <input
                    type="datetime-local"
                    value={lessonData.availableTill}
                    onChange={(e) => setLessonData({...lessonData, availableTill: e.target.value})}
                    className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>
              </div>
              {lessonData.availabilityType === 'scheduled' && (
                <div className="mt-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Availability Time (Date & Time)
                  </label>
                  <input
                    type="datetime-local"
                    value={lessonData.availableAt}
                    onChange={(e) => setLessonData({...lessonData, availableAt: e.target.value})}
                    className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required={lessonData.availabilityType === 'scheduled'}
                  />
                </div>
              )}
            </div>
          </div>
          
          {/* Lesson Segments and Checkpoints */}
          <div className="mb-8">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold text-blue-700">Lesson Segments & Checkpoints</h2>
              <button
                type="button"
                onClick={addNewSegment}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
              >
                + Add Segment
              </button>
            </div>
            
            {lessonData.segments.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <p>No segments have been added yet. Add a segment to start creating the lesson.</p>
              </div>
            ) : (
              <div className="space-y-6">
                {lessonData.segments.map((segment, segmentIndex) => (
                  <div key={segmentIndex} className="p-6 bg-gray-50 rounded-lg border border-gray-200">
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="text-lg font-medium text-blue-600">
                        Segment {segmentIndex + 1}
                      </h3>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setShowSegmentForm(!showSegmentForm)}
                          className="text-blue-500 hover:text-blue-700"
                        >
                          {showSegmentForm ? "Hide Details" : "Show Details"}
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteSegment(segmentIndex)}
                          className="text-red-500 hover:text-red-700"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Start Time (seconds)
                        </label>
                        <input
                          type="number"
                          value={segment.start}
                          onChange={(e) => updateSegment(segmentIndex, "start", e.target.value)}
                          className="w-full p-2 border border-gray-300 rounded-md"
                          min="0"
                          disabled={segmentIndex > 0} // Start time can only be edited for the first segment
                        />
                        {segmentIndex > 0 && (
                          <p className="text-xs text-gray-500 mt-1">
                            Automatically starts from the end of the previous segment
                          </p>
                        )}
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          End Time (seconds)
                        </label>
                        <input
                          type="number"
                          value={segment.end}
                          onChange={(e) => updateSegment(segmentIndex, "end", e.target.value)}
                          className="w-full p-2 border border-gray-300 rounded-md"
                          min={segment.start + 1}
                          required
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Segment Title
                        </label>
                        <input
                          type="text"
                          value={segment.title}
                          onChange={(e) => updateSegment(segmentIndex, "title", e.target.value)}
                          className="w-full p-2 border border-gray-300 rounded-md"
                          placeholder="Enter segment title"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Passing Score
                        </label>
                        <input
                          type="number"
                          value={segment.passingScore}
                          onChange={(e) => updateSegment(segmentIndex, "passingScore", e.target.value)}
                          className="w-full p-2 border border-gray-300 rounded-md"
                          placeholder="Enter passing score"
                          min="0"
                          required
                        />
                      </div>
                    </div>

                    {/* Questions section */}
                    <div className="mt-6 p-4 bg-white rounded-lg border border-gray-200">
                      <div className="flex justify-between items-center mb-4">
                        <h4 className="text-md font-medium text-blue-600">
                          Segment Questions
                        </h4>
                        <button
                          type="button"
                          onClick={() => addQuestionToSegment(segmentIndex)}
                          className="px-3 py-1 bg-green-500 text-white rounded-md text-sm hover:bg-green-600 transition-colors"
                        >
                          + Add Question
                        </button>
                      </div>

                      {segment.questions.length === 0 ? (
                        <p className="text-sm text-gray-400 text-center">No questions in this segment.</p>
                      ) : (
                        <div className="space-y-4">
                          {segment.questions.map((question, questionIndex) => (
                            <div key={question.id} className="p-4 bg-gray-100 rounded-md border border-gray-300">
                              <div className="flex justify-between items-center mb-3">
                                <h5 className="text-sm font-medium text-gray-800">
                                  Question {questionIndex + 1}
                                </h5>
                                <button
                                  type="button"
                                  onClick={() => deleteQuestion(segmentIndex, questionIndex)}
                                  className="text-red-500 hover:text-red-700 text-sm"
                                >
                                  Delete
                                </button>
                              </div>

                              <div className="space-y-3">
                                <div>
                                  <label className="block text-xs font-medium text-gray-600 mb-1">
                                    Question Text
                                  </label>
                                  <input
                                    type="text"
                                    value={question.question}
                                    onChange={(e) => updateQuestion(segmentIndex, questionIndex, "question", e.target.value)}
                                    className="w-full p-2 border border-gray-300 rounded-md text-sm"
                                    placeholder="Enter question text"
                                    required
                                  />
                                </div>
                                
                                <div>
                                  <label className="block text-xs font-medium text-gray-600 mb-1">
                                    Points
                                  </label>
                                  <input
                                    type="number"
                                    value={question.point}
                                    onChange={(e) => updateQuestion(segmentIndex, questionIndex, "point", e.target.value)}
                                    className="w-full p-2 border border-gray-300 rounded-md text-sm"
                                    min="1"
                                    required
                                  />
                                </div>

                                <div className="grid grid-cols-2 gap-2">
                                  {question.options.map((option, optionIndex) => (
                                    <div key={optionIndex}>
                                      <label className="block text-xs font-medium text-gray-600 mb-1">
                                        Option {optionIndex + 1}
                                      </label>
                                      <input
                                        type="text"
                                        value={option}
                                        onChange={(e) => updateQuestion(segmentIndex, questionIndex, `option-${optionIndex}`, e.target.value)}
                                        className="w-full p-2 border border-gray-300 rounded-md text-sm"
                                        placeholder="Enter option"
                                        required
                                      />
                                    </div>
                                  ))}
                                </div>

                                <div>
                                  <label className="block text-xs font-medium text-gray-600 mb-1">
                                    Correct Answer
                                  </label>
                                  <select
                                    value={question.answer}
                                    onChange={(e) => updateQuestion(segmentIndex, questionIndex, "answer", e.target.value)}
                                    className="w-full p-2 border border-gray-300 rounded-md text-sm"
                                    required
                                  >
                                    <option value="">Select the correct answer</option>
                                    {question.options.filter(opt => opt !== "").map((opt, optIndex) => (
                                      <option key={optIndex} value={opt}>{opt}</option>
                                    ))}
                                  </select>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Submission and Status */}
          <div className="mt-8 pt-6 border-t border-gray-200">
            {loading && (
              <p className="text-center text-blue-500 mb-4">Submitting lesson...</p>
            )}
            {error && (
              <p className="text-center text-red-500 mb-4">{error}</p>
            )}
            {success && (
              <p className="text-center text-green-600 mb-4">{success}</p>
            )}

            <button
              type="submit"
              className="w-full px-6 py-3 bg-blue-600 text-white font-semibold rounded-md hover:bg-blue-700 transition-colors disabled:bg-gray-400"
              disabled={loading}
            >
              Submit Lesson
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateSessionForm;