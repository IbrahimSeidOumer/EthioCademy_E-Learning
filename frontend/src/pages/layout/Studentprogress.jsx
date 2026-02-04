import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FaBookOpen,
  FaClipboardList,
  FaCalendarCheck,
  FaChalkboardTeacher,
  FaCommentDots,
  FaUserCircle
} from 'react-icons/fa';
import { IoIosArrowBack } from 'react-icons/io';
import Sidebar from '../Components/Sidebar';
import Navbar from '../Components/Navbar';
import { sendMessageToBot } from "../../api/chatbot";

const studentStats = {
  activeLessons: 5,
  quizzesTaken: 8,
  feedbackSubmissions: 3,
  scheduledSessions: [
    { id: 1, title: 'Math Tutoring', date: '2024-01-15', time: '2:00 PM' },
    { id: 2, title: 'Physics Review', date: '2024-01-17', time: '10:00 AM' }
  ],
  enrolledInstructors: [
    { id: 1, name: 'abc 123', subject: 'Mathematics' },
    { id: 2, name: 'Tomy@edu.com', subject: 'Physics' }
  ]
};

const passedPercentage = 75;
const failedPercentage = 25;
const totalQuizzes = studentStats.quizzesTaken;

const Studentprogress = () => {
  const navigate = useNavigate();
  const [sharedResults, setSharedResults] = React.useState([]);

  const handleNavClick = (section) => {
    console.log('Navigation clicked:', section);
  };

  const handleBackClick = () => {
    navigate('/student');
  };

  React.useEffect(() => {
    const result = localStorage.getItem('sharedResult');
    if (result) {
      setSharedResults([JSON.parse(result)]);
    }
  }, []);

  return (
    <div className="flex flex-col min-h-screen bg-gray-100">
      <Sidebar onNavClick={handleNavClick} />

      <div className="ml-[284px]">
        <Navbar />

        <div className="p-8 bg-gray-100 min-h-screen">

          {/* Back Arrow */}
          <div className="flex items-center mb-6">
            <IoIosArrowBack
              className="w-6 h-6 text-gray-600 mr-4 cursor-pointer hover:text-gray-800 transition duration-150"
              onClick={handleBackClick}
            />
            <h1 className="text-3xl font-bold text-gray-800">Student Progress Dashboard</h1>
          </div>


        <div className="w-full max-w-[1550px] mx-auto bg-white rounded-xl shadow-lg p-8 ml-0 md:ml-[11px]">


            {/* Shared Quiz Results */}
            {sharedResults.length > 0 && (
              <div className="bg-green-50 p-6 rounded-lg shadow-md mb-8 border border-green-200">
                <h2 className="text-xl font-semibold text-green-800 mb-4">Latest Quiz Result</h2>

                {sharedResults.map((result, index) => (
                  <div key={index} className="bg-white p-4 rounded-md shadow-sm">
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="font-medium text-gray-800">{result.quiz_title}</p>
                        <p className="text-sm text-gray-600">{result.subject}</p>
                      </div>

                      <div className="text-right">
                        <p className="text-2xl font-bold text-green-600">{result.score}/{result.total_questions}</p>
                        <p className="text-sm text-gray-500">
                          {Math.round((result.score / result.total_questions) * 100)}%
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Overview Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              <StatCard icon={<FaBookOpen />} title="Active Lessons" value={studentStats.activeLessons} color="blue" />
              <StatCard icon={<FaClipboardList />} title="Quizzes Taken" value={studentStats.quizzesTaken} color="green" />
              <StatCard icon={<FaCommentDots />} title="Feedback Submissions" value={studentStats.feedbackSubmissions} color="purple" />
            </div>

            {/* Quiz Pie Chart & Scheduled Sessions */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">

              {/* Pie Chart */}
              <div className="bg-gray-50 p-6 rounded-lg shadow-md flex flex-col items-center">
                <h2 className="text-xl font-semibold text-gray-700 mb-4">Quiz Results</h2>

                <div className="relative w-40 h-40">
                  <div
                    className="absolute inset-0 rounded-full flex items-center justify-center text-gray-700 text-sm font-semibold"
                    style={{
                      background: `conic-gradient(#10B981 0% ${passedPercentage}%, #EF4444 ${passedPercentage}% 100%)`,
                    }}
                  >
                    {totalQuizzes} Quizzes
                  </div>
                </div>

                <div className="mt-4 flex space-x-4 text-sm">
                  <div className="flex items-center">
                    <span className="w-3 h-3 rounded-full bg-green-500 mr-2"></span>
                    Passed ({passedPercentage}%)
                  </div>
                  <div className="flex items-center">
                    <span className="w-3 h-3 rounded-full bg-red-500 mr-2"></span>
                    Failed ({failedPercentage}%)
                  </div>
                </div>
              </div>

              {/* Scheduled Sessions */}
              <div className="bg-gray-50 p-6 rounded-lg shadow-md">
                <h2 className="text-xl font-semibold text-gray-700 mb-4 flex items-center">
                  <FaCalendarCheck className="mr-2 text-indigo-500" />
                  Scheduled Sessions
                </h2>

                {studentStats.scheduledSessions.length > 0 ? (
                  <ul className="space-y-3">
                    {studentStats.scheduledSessions.map((session) => (
                      <li key={session.id} className="bg-white p-3 rounded-md shadow-sm border border-gray-200">
                        <p className="font-medium text-gray-800">{session.title}</p>
                        <p className="text-sm text-gray-600">
                          {session.date} at {session.time}
                        </p>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-gray-500 italic">No sessions scheduled.</p>
                )}
              </div>
            </div>


            {/* Enrolled Instructors */}
            <div className="bg-gray-50 p-6 rounded-lg shadow-md mb-8">
              <h2 className="text-xl font-semibold text-gray-700 mb-4 flex items-center">
                <FaChalkboardTeacher className="mr-2 text-teal-500" />
                Enrolled Instructors
              </h2>

              {studentStats.enrolledInstructors.length > 0 ? (
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {studentStats.enrolledInstructors.map((instructor) => (
                    <li
                      key={instructor.id}
                      className="bg-white p-3 rounded-md shadow-sm border border-gray-200 flex items-center"
                    >
                      <FaUserCircle className="w-6 h-6 text-gray-500 mr-3" />
                      <div>
                        <p className="font-medium text-gray-800">{instructor.name}</p>
                        <p className="text-sm text-gray-600">{instructor.subject}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-gray-500 italic">Not enrolled with any instructors yet.</p>
              )}
            </div>

          </div>

        </div>
      </div>
    </div>
  );
};

const StatCard = ({ icon, title, value, color }) => {
  const colorMap = {
    blue: { bg: 'bg-blue-500', text: 'text-blue-500' },
    green: { bg: 'bg-green-500', text: 'text-green-500' },
    purple: { bg: 'bg-purple-500', text: 'text-purple-500' }
  };

  const colors = colorMap[color] || { bg: 'bg-gray-500', text: 'text-gray-500' };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md flex items-center space-x-4">
      <div className={`p-3 rounded-full ${colors.bg} text-white text-xl`}>
        {icon}
      </div>
      <div>
        <p className="text-lg font-semibold text-gray-700">{title}</p>
        <p className={`text-2xl font-bold ${colors.text}`}>{value}</p>
      </div>
    </div>
  );
};

export default Studentprogress;
