import React, { useState, useEffect } from 'react';
import { MdQuiz, MdGrade } from 'react-icons/md';
import Sidebar from '../Components/Sidebar';
import Navbar from '../Components/Navbar';

const AssessQuizzes = () => {
  const [quizzes, setQuizzes] = useState([]);
  const [selectedQuiz, setSelectedQuiz] = useState(null);
  const [submissions, setSubmissions] = useState([]);

  useEffect(() => {
    fetchQuizzes();
  }, []);

  const fetchQuizzes = async () => {
    try {
      const response = await fetch('http://localhost:8000/api/quiz/');
      if (response.ok) {
        const data = await response.json();
        setQuizzes(data);
      }
    } catch (error) {
      console.error('Error fetching quizzes:', error);
    }
  };

  const fetchSubmissions = async (quizId) => {
    try {
      const response = await fetch(`http://localhost:8000/api/quiz/${quizId}/submissions/`);
      if (response.ok) {
        const data = await response.json();
        setSubmissions(data);
      }
    } catch (error) {
      console.error('Error fetching submissions:', error);
    }
  };

  const handleQuizSelect = (quiz) => {
    setSelectedQuiz(quiz);
    fetchSubmissions(quiz.id);
  };

  return (
    <div className="flex flex-col min-h-screen bg-gray-100">
      <Sidebar />
      <div className="ml-[284px]">
        <Navbar />
        <div className="flex-1 bg-gray-50 p-8 pt-6">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl font-bold text-[#0A7CFF]">Assess Quizzes</h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Quiz List */}
            <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100">
              <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
                <MdQuiz className="w-5 h-5 mr-2 text-blue-500" />
                Available Quizzes
              </h3>
              <div className="space-y-4">
                {quizzes.map((quiz) => (
                  <div
                    key={quiz.id}
                    className={`p-4 border rounded-lg cursor-pointer transition ${
                      selectedQuiz?.id === quiz.id
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => handleQuizSelect(quiz)}
                  >
                    <h4 className="font-semibold text-gray-800">{quiz.subject}</h4>
                    <p className="text-sm text-gray-600">By: {quiz.instructorName}</p>
                    <p className="text-sm text-gray-500">Questions: {quiz.questions?.length || 0}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Submissions */}
            <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100">
              <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
                <MdGrade className="w-5 h-5 mr-2 text-green-500" />
                Student Submissions
              </h3>
              {selectedQuiz ? (
                <div className="space-y-4">
                  {submissions.length > 0 ? (
                    submissions.map((submission) => (
                      <div key={submission.id} className="p-4 border border-gray-200 rounded-lg">
                        <div className="flex justify-between items-center">
                          <div>
                            <p className="font-semibold text-gray-800">{submission.studentName}</p>
                            <p className="text-sm text-gray-600">Score: {submission.score}%</p>
                            <p className="text-sm text-gray-500">Submitted: {new Date(submission.submittedAt).toLocaleDateString()}</p>
                          </div>
                          <div className={`px-3 py-1 rounded-full text-sm font-semibold ${
                            submission.score >= 80 ? 'bg-green-100 text-green-800' :
                            submission.score >= 60 ? 'bg-yellow-100 text-yellow-800' :
                            'bg-red-100 text-red-800'
                          }`}>
                            {submission.score >= 80 ? 'Excellent' :
                             submission.score >= 60 ? 'Good' : 'Needs Improvement'}
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-gray-500 text-center">No submissions yet</p>
                  )}
                </div>
              ) : (
                <p className="text-gray-500 text-center">Select a quiz to view submissions</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AssessQuizzes;