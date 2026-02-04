import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { IoIosArrowBack, IoIosArrowForward } from 'react-icons/io';
import { LuClipboardList, LuBookOpen } from 'react-icons/lu'; // Icons for lessons
import { RiRobot2Fill, RiSendPlaneFill } from 'react-icons/ri'; // Icon for AI Assistance
import { RiMessage2Line } from 'react-icons/ri'; // Option icon
import Sidebar from '../Components/Sidebar';
import Navbar from '../Components/Navbar';

// --- AI Chat Box Component ---
const AIChatBox = ({ onClose }) => {
  const [messages, setMessages] = useState([
    { id: 1, sender: "bot", text: "Hello! How can I help you with this quiz?" }
  ]);
  const [input, setInput] = useState("");

  const sendMessage = () => {
    if (!input.trim()) return;
    const userMsg = { id: messages.length + 1, sender: "user", text: input.trim() };
    setMessages([...messages, userMsg]);
    setInput("");
    const botReply = { id: messages.length + 2, sender: "bot", text: "I can help explain concepts, but I can't provide direct answers to quiz questions." };
    setMessages((prev) => [...prev, botReply]);
  };

  return (
    <div className="fixed left-0 top-0 h-full w-[300px] bg-white shadow-xl z-50 flex flex-col">
      <div className="p-4 border-b flex justify-between items-center">
        <h3 className="text-lg font-bold text-[#49BBBD]">AI Assistant</h3>
        <button onClick={onClose} className="text-gray-500 hover:text-gray-700 text-xl">×</button>
      </div>
      <div className="flex-1 p-4 overflow-y-auto">
        {messages.map((msg) => (
          <div key={msg.id} className={`mb-3 p-2 rounded text-sm ${
            msg.sender === 'user' ? 'bg-blue-100 text-blue-800 ml-4' : 'bg-gray-100 text-gray-800 mr-4'
          }`}>
            {msg.text}
          </div>
        ))}
      </div>
      <div className="p-4 border-t">
        <div className="flex">
          <input
            type="text"
            placeholder="Ask for help..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            className="flex-1 p-2 border border-gray-300 rounded-l-lg focus:outline-none focus:ring-2 focus:ring-[#49BBBD]"
          />
          <button onClick={sendMessage} className="bg-[#49BBBD] text-white p-2 rounded-r-lg hover:bg-[#3AA8A9] transition">
            <RiSendPlaneFill className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

// --- Helper Components ---

const LessonCard = ({ lessonNumber, title, duration, bgColorClass, isActive }) => (
  <div
    className={`p-4 rounded-lg shadow-md mb-4 cursor-pointer transition duration-200 ${
      isActive
        ? 'bg-[#003844] text-white shadow-lg' // Dark background for active/selected lesson
        : `${bgColorClass} text-white hover:opacity-90` // Colored background for non-active
    }`}
  >
    <div className="flex items-center text-sm font-semibold mb-1">
      <LuBookOpen className="w-4 h-4 mr-2" />
      Lesson {lessonNumber}: {title}
    </div>
    <p className={`text-xs ${isActive ? 'text-gray-300' : 'text-white opacity-80'}`}>{duration}</p>
  </div>
);

const QuestionNavigationButton = ({ direction, onClick }) => (
  <button
    onClick={onClick}
    className={`p-2 rounded-full shadow-md text-white transition duration-200 ${
      direction === 'back'
        ? 'bg-gray-400 hover:bg-gray-500' // Color for the back button
        : 'bg-[#49BBBD] hover:bg-[#3AA8A9]' // Color for the forward button
    }`}
  >
    {direction === 'back' ? <IoIosArrowBack className="w-5 h-5" /> : <IoIosArrowForward className="w-5 h-5" />}
  </button>
);

const OptionItem = ({ label, isSelected }) => (
  <div className="flex items-center mb-4 cursor-pointer">
    <div
      className={`w-4 h-4 rounded-full border-2 mr-3 transition duration-150 ${
        isSelected
          ? 'bg-[#49BBBD] border-[#49BBBD]'
          : 'bg-white border-gray-400 hover:border-[#49BBBD]'
      }`}
    />
    <p className="text-gray-700 text-sm py-1 border-b border-gray-200 w-full">{label}</p>
  </div>
);

// --- Main Component ---

const TakeQuiz = () => {
  const navigate = useNavigate();
  const [quizzes, setQuizzes] = useState([]);
  const [selectedQuiz, setSelectedQuiz] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [quizStarted, setQuizStarted] = useState(false);
  const [showAIChat, setShowAIChat] = useState(false);
  const [studentProfile, setStudentProfile] = useState(null);

  React.useEffect(() => {
    const profile = localStorage.getItem('studentProfile');
    if (profile) {
      setStudentProfile(JSON.parse(profile));
    }
  }, []);

  const handleNavClick = (section) => {
    console.log('Navigation clicked:', section);
  };

  const handleBackClick = () => {
    navigate('/student');
  };

  useEffect(() => {
    fetchQuizzes();
  }, []);

  useEffect(() => {
    if (selectedQuiz && quizStarted && timeLeft === 0) {
      setTimeLeft(selectedQuiz.timer_minutes * 60);
    }
  }, [selectedQuiz, quizStarted]);

  useEffect(() => {
    let timer;
    if (timeLeft > 0 && quizStarted) {
      timer = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            alert('Time is up!');
            setQuizStarted(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [quizStarted]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const fetchQuizzes = async () => {
    try {
      const response = await fetch('http://localhost:8000/api/quiz/list/');
      if (response.ok) {
        const data = await response.json();
        setQuizzes(data);
        if (data.length > 0) {
          setSelectedQuiz(data[0]);
        }
      }
    } catch (error) {
      console.error('Error fetching quizzes:', error);
    }
  };

  const currentQuestionData = selectedQuiz?.questions?.[currentQuestion];

  const handleBack = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
      setSelectedAnswer(answers[selectedQuiz?.questions?.[currentQuestion - 1]?.question_id] || null);
    }
  };
  
  const handleForward = () => {
    if (currentQuestion < (selectedQuiz?.questions?.length || 0) - 1) {
      setCurrentQuestion(currentQuestion + 1);
      setSelectedAnswer(answers[selectedQuiz?.questions?.[currentQuestion + 1]?.question_id] || null);
    }
  };

  const startQuiz = () => {
    setQuizStarted(true);
    setCurrentQuestion(0);
    setSelectedAnswer(null);
    setAnswers({});
    setTimeLeft(selectedQuiz.timer_minutes * 60);
  };

  const submitQuiz = async () => {
    try {
      const response = await fetch('http://localhost:8000/api/quiz/submit/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          quiz_id: selectedQuiz.quiz_id,
          student_name: studentProfile?.name || 'Student',
          answers: answers
        })
      });
      
      if (response.ok) {
        const result = await response.json();
        alert(`Quiz submitted! Score: ${result.score}/${result.total}`);
        setQuizStarted(false);
        setAnswers({});
      }
    } catch (error) {
      alert('Error submitting quiz: ' + error.message);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-gray-100">
      <Sidebar onNavClick={handleNavClick} />
      <div className="ml-[284px]">
        <Navbar />
        <div className="flex-1 bg-gray-50 p-8 pt-6">
        
        {/* Main Header */}
        <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl font-bold text-[#0A7CFF] ml-[530px] mt-[12px]">Take a Quiz</h2>
        </div>

        {/* --- Quiz Content Grid --- */}
        <div className="grid grid-cols-12 gap-6 h-[calc(100vh-150px)]">
          
          {/* 1. Quiz Navigation/Lesson List (Left Column) */}
          <div className="col-span-3">
            <h3 className="text-xl font-bold text-gray-800 mb-4">PRACTICE QUIZ</h3>
            
            <div className="mb-6">
                 {/* Navigation back arrow */}
                 <IoIosArrowBack 
                   className="w-8 h-8 text-gray-600 mb-4 cursor-pointer hover:text-gray-800 transition duration-150" 
                   onClick={handleBackClick}
                 />
            </div>

            {quizzes.map((quiz, index) => (
              <div
                key={quiz.quiz_id}
                className={`p-4 rounded-lg shadow-md mb-4 cursor-pointer transition duration-200 ${
                  selectedQuiz?.quiz_id === quiz.quiz_id
                    ? 'bg-[#003844] text-white shadow-lg'
                    : 'bg-[#49BBBD] text-white hover:opacity-90'
                }`}
                onClick={() => setSelectedQuiz(quiz)}
              >
                <div className="flex items-center text-sm font-semibold mb-1">
                  <LuBookOpen className="w-4 h-4 mr-2" />
                  {quiz.subject}
                </div>
                <p className="text-xs text-white opacity-80">{quiz.timer_minutes} mins</p>
                <p className="text-xs text-white opacity-60">by {quiz.creator_name}</p>
              </div>
            ))}
          </div>

          {/* 2. Main Question & Options Area (Right 3/4) */}
          <div className="col-span-9 flex flex-col">
            
            <h3 className="text-xl font-bold text-gray-800 mb-4">Question View</h3>
            
            {/* Question Box (Top) */}
            <div className="bg-white p-6 rounded-xl shadow-lg mb-6 flex-grow-0 border border-purple-300">
              {currentQuestionData ? (
                <div>
                  <h4 className="text-lg font-bold text-gray-800 mb-4">
                    Question {currentQuestion + 1} of {selectedQuiz?.questions?.length || 0}
                  </h4>
                  <p className="text-gray-700 text-base leading-relaxed">
                    {currentQuestionData.question_text}
                  </p>
                </div>
              ) : (
                <div className="text-gray-500 text-center">
                  No quiz selected or no questions available
                </div>
              )}
            </div>

            {/* Bottom Row: Options and Explanations */}
            <div className="grid grid-cols-2 gap-6 flex-grow h-[120px]">
              
              {/* Options Box (Bottom Left) */}
              <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 flex flex-col">
                <h4 className="text-lg font-bold text-gray-800 mb-6 border-b-2 border-[#49BBBD] w-1/4 pb-1">Options</h4>
                <div className="flex-1">
                  {currentQuestionData?.answers?.map((answer, index) => (
                    <div key={index} className="flex items-center mb-4 cursor-pointer" onClick={() => {
                      setSelectedAnswer(index);
                      setAnswers({...answers, [currentQuestionData.question_id]: index});
                    }}>
                      <div
                        className={`w-4 h-4 rounded-full border-2 mr-3 transition duration-150 ${
                          answers[currentQuestionData.question_id] === index
                            ? 'bg-[#49BBBD] border-[#49BBBD]'
                            : 'bg-white border-gray-400 hover:border-[#49BBBD]'
                        }`}
                      />
                      <p className="text-gray-700 text-sm py-1 border-b border-gray-200 w-full">
                        {String.fromCharCode(65 + index)}: {answer}
                      </p>
                    </div>
                  )) || <div className="text-gray-500">No answers available</div>}
                  <button 
                    onClick={submitQuiz}
                    className="bg-[#49BBBD] text-white px-6 py-2 rounded-lg mt-4 shadow-md hover:bg-[#3AA8A9] transition"
                  >
                    Submit Quiz
                  </button>
                </div>
              </div>

              {/* Timer Box (Bottom Right) */}
              <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 flex flex-col items-center justify-center">
                <h4 className="text-lg font-bold text-gray-800 mb-4">Timer</h4>
                <div className={`text-4xl font-bold mb-4 ${
                  timeLeft <= 60 ? 'text-red-600 animate-pulse' : 
                  timeLeft <= 300 ? 'text-orange-500' : 'text-green-500'
                }`}>
                  {quizStarted ? formatTime(timeLeft) : `${selectedQuiz?.timer_minutes || 0}:00`}
                </div>
                {!quizStarted ? (
                  <button
                    onClick={startQuiz}
                    className="px-6 py-2 bg-green-500 text-white font-bold rounded-lg shadow-md hover:bg-green-600 transition"
                  >
                    Start Quiz
                  </button>
                ) : (
                  <div className="text-sm text-gray-600 text-center">
                    Quiz in progress...
                  </div>
                )}
              </div>
            </div>
            
            {/* Navigation Arrows and AI Assist (Bottom Right Alignment) */}
            <div className="flex justify-end items-end mt-1">
                
                {/* Navigation Arrows */}
                <div className="flex space-x-3 mr-10">
                    <QuestionNavigationButton direction="back" onClick={handleBack} />
                    <QuestionNavigationButton direction="forward" onClick={handleForward} />
                </div>

                {/* AI Assistance Button */}
                <button
                    className="flex items-center bg-white text-[#49BBBD] font-semibold py-2 px-4 rounded-full shadow-lg border border-gray-200 hover:shadow-xl transition duration-300"
                    onClick={() => setShowAIChat(true)} 
                >
                    <RiRobot2Fill className="w-5 h-5 mr-2" />
                    AI Assistance
                    <span className="text-xs font-normal ml-2 text-gray-500">need any help ??</span>
                </button>
            </div>
            
          </div>
        </div>
        </div>
      </div>
      {showAIChat && <AIChatBox onClose={() => setShowAIChat(false)} />}
    </div>
  );
};

export default TakeQuiz;