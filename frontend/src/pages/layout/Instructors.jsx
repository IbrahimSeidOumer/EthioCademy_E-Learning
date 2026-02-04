import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { IoIosArrowBack, IoIosArrowDown } from 'react-icons/io';
import { FaFileUpload, FaCalendarAlt, FaCheckCircle, FaBell } from 'react-icons/fa';
import { MdQuiz } from 'react-icons/md';
import Sidebar from '../Components/Sidebar';
import Navbar from '../Components/Navbar';

// ---------------- Calendar ----------------
const CalendarIntegrationSpace = () => (
  <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 h-full min-h-[300px]">
    <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
      <FaCalendarAlt className="w-5 h-5 mr-2 text-red-500" />
      Google Calendar - Scheduled Sessions
    </h3>
    <iframe
      src="https://calendar.google.com/calendar/embed?src=primary&ctz=UTC"
      style={{ border: 0, width: '100%', height: '400px', borderRadius: '8px' }}
      frameBorder="0"
      scrolling="no"
    />
  </div>
);

// ---------------- Student Requests ----------------
const StudentRequestCard = () => (
  <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 mb-6 h-fit">
    <h3 className="text-lg font-bold text-gray-800 mb-4">View Student Requests</h3>
    <div className="flex items-center justify-between mb-4 pb-4 border-b border-gray-100">
      <div className="flex items-center">
        <div className="w-10 h-10 rounded-full overflow-hidden mr-3">
          <img src="" alt="" className="w-full h-full object-cover" />
        </div>
        <div>
          <p className="text-sm font-semibold text-gray-800">Joshua</p>
          <p className="text-xs text-gray-500">1 Hour Ago</p>
        </div>
      </div>
      <IoIosArrowDown className="w-4 h-4 text-gray-600 cursor-pointer" />
    </div>
    <div className="flex justify-center">
      <button className="px-8 py-2 bg-green-500 text-white font-bold rounded-lg shadow-md hover:bg-green-600 transition duration-200">
        Accept
      </button>
    </div>
  </div>
);

// ---------------- Booking Requests ----------------
const BookingRequestsCard = ({ bookingRequests, handleBookingAction }) => {
  const getStatusColor = (status) => {
    switch (status) {
      case 'approved': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      default: return 'bg-yellow-100 text-yellow-800';
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100">
      <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
        <FaBell className="w-5 h-5 mr-2 text-blue-500" />
        Student Booking Requests
      </h3>

      <div className="space-y-3 max-h-96 overflow-y-auto">
        {bookingRequests.length > 0 ? bookingRequests.map((booking) => (
          <div key={booking.id} className="border rounded-lg p-4 bg-gray-50">
            <div className="flex justify-between items-start mb-2">
              <div>
                <p className="font-semibold text-gray-800">
                  {booking.student_details.first_name} {booking.student_details.last_name}
                </p>
                <p className="text-sm text-gray-600">{booking.subject}</p>
                <p className="text-xs text-gray-500">
                  {new Date(booking.start_date).toLocaleString()}
                </p>
                <p className="text-xs text-gray-500">{booking.duration}</p>
              </div>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(booking.status)}`}>
                {booking.status}
              </span>
            </div>

            {booking.status === 'pending' && (
              <div className="flex gap-2 mt-3">
                <button
                  onClick={() => handleBookingAction(booking.id, 'approve')}
                  className="px-3 py-1 bg-green-500 text-white text-sm rounded hover:bg-green-600"
                >
                  Approve
                </button>
                <button
                  onClick={() => handleBookingAction(booking.id, 'reject')}
                  className="px-3 py-1 bg-red-500 text-white text-sm rounded hover:bg-red-600"
                >
                  Reject
                </button>
              </div>
            )}

          </div>
        )) : (
          <p className="text-gray-500 text-center py-4">No booking requests yet</p>
        )}
      </div>
    </div>
  );
};

// ---------------- Create Live Session ----------------
const InstructorInputCard = ({ tutorName, tutorSubjects }) => {
  const [topic, setTopic] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [duration, setDuration] = useState('');
  const [course, setCourse] = useState('');
  const [customCourse, setCustomCourse] = useState('');
  const [useCustomCourse, setUseCustomCourse] = useState(false);
  const [students, setStudents] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    const selectedCourse = useCustomCourse ? customCourse : course;
    if (!topic || !date || !time || !duration || !selectedCourse) {
      alert('Please fill in all required fields');
      return;
    }
    setLoading(true);

    try {
      const startDateTime = new Date(`${date}T${time}`);
      const sessionData = {
        title: topic,
        course: selectedCourse,
        start_time: startDateTime.toISOString(),
        duration: parseInt(duration),
        students: students || '',
        platform: 'webrtc'
      };

      const token = localStorage.getItem('access');
      const userRole = localStorage.getItem('role');

      console.log('User role from localStorage:', userRole);
      console.log('Tutor approval status:', localStorage.getItem('tutor_approval_status'));

      if (!token) throw new Error('Authentication token not found.');
      if (userRole !== 'tutor') {
        throw new Error(`Only tutors can create sessions. Your current role is: ${userRole}`);
      }

      console.log('Creating session with data:', sessionData);
      console.log('Auth token present:', !!token);

      let response = await fetch('http://localhost:8000/api/live-sessions/create/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(sessionData)
      });

      console.log('Response status:', response.status);
      console.log('Response headers:', Object.fromEntries(response.headers.entries()));

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Session creation failed:', response.status, errorText);
        throw new Error(`Failed to create session: ${response.status} - ${errorText}`);
      }
      const result = await response.json();
      alert(`WebRTC session created successfully!\nSession ID: ${result.meeting_id}\nRoom ID: ${result.webrtc_room_id}\nStudents can now join the video call.`);
      setTopic(''); setDate(''); setTime(''); setDuration(''); setCourse(''); setStudents('');
    } catch (err) {
      console.error(err);
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 mb-6 h-fit">
      <h3 className="text-lg font-bold text-gray-800 mb-4">Create Live Session</h3>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Topic *</label>
          <input type="text" className="w-full p-2 border rounded" placeholder="Advanced Calculus" value={topic} onChange={(e) => setTopic(e.target.value)} />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label>Date *</label>
            <input type="date" className="w-full p-2 border rounded" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
          <div>
            <label>Time *</label>
            <input type="time" className="w-full p-2 border rounded" value={time} onChange={(e) => setTime(e.target.value)} />
          </div>
        </div>

        <div>
          <label>Duration (minutes) *</label>
          <input type="number" className="w-full p-2 border rounded" placeholder="60" min="15" max="180" value={duration} onChange={(e) => setDuration(e.target.value)} />
        </div>

        <div>
          <label>Associated Course *</label>

          {!useCustomCourse ? (
            <>
              <select className="w-full p-2 border rounded" value={course} onChange={(e) => setCourse(e.target.value)}>
                <option value="">
                  {tutorSubjects.length > 0 ? 'Select Course' : 'No subjects registered'}
                </option>
                {tutorSubjects.map((subj) => <option key={subj} value={subj}>{subj}</option>)}
              </select>
              <button
                type="button"
                onClick={() => setUseCustomCourse(true)}
                className="text-sm text-blue-600 hover:text-blue-800 mt-1 underline"
              >
                Or enter custom course
              </button>
            </>
          ) : (
            <>
              <input
                type="text"
                className="w-full p-2 border rounded"
                placeholder="Enter custom course name"
                value={customCourse}
                onChange={(e) => setCustomCourse(e.target.value)}
              />
              <button
                type="button"
                onClick={() => {
                  setUseCustomCourse(false);
                  setCustomCourse('');
                }}
                className="text-sm text-blue-600 hover:text-blue-800 mt-1 underline"
              >
                Back to registered subjects
              </button>
            </>
          )}

          {tutorSubjects.length === 0 && !useCustomCourse && (
            <p className="text-sm text-red-600 mt-1">
              You haven't registered any subjects yet. Use "enter custom course" or update your tutor profile.
            </p>
          )}
        </div>

        <button onClick={handleSubmit} disabled={loading} className="w-full py-2 bg-[#49BBBD] text-white rounded">
          {loading ? 'Creating...' : 'Create Session'}
        </button>
      </div>
    </div>
  );
};

// ---------------- Create Quiz ----------------
const CreateQuizCard = ({ tutorName, tutorSubjects }) => {
  const [subject, setSubject] = useState('');
  const [timer, setTimer] = useState(30);
  const [numQuestions, setNumQuestions] = useState(1);
  const [questions, setQuestions] = useState([{ question: '', answers: ['', '', '', ''], correctAnswer: 0 }]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);

  const handleNumQuestionsChange = (num) => {
    const newNum = parseInt(num);
    setNumQuestions(newNum);
    const newQuestions = [...questions];
    if (newNum > questions.length) {
      for (let i = questions.length; i < newNum; i++) newQuestions.push({ question: '', answers: ['', '', '', ''], correctAnswer: 0 });
    } else newQuestions.splice(newNum);
    setQuestions(newQuestions);
    if (currentQuestionIndex >= newNum) setCurrentQuestionIndex(newNum - 1);
  };

  const handleQuestionChange = (val) => {
    const newQuestions = [...questions];
    newQuestions[currentQuestionIndex].question = val;
    setQuestions(newQuestions);
  };

  const handleAnswerChange = (idx, val) => {
    const newQuestions = [...questions];
    newQuestions[currentQuestionIndex].answers[idx] = val;
    setQuestions(newQuestions);
  };

  const handleCorrectAnswerChange = (idx) => {
    const newQuestions = [...questions];
    newQuestions[currentQuestionIndex].correctAnswer = idx;
    setQuestions(newQuestions);
  };

  const handleSubmit = async () => {
    if (!subject) return alert('Select a subject');
    try {
      const response = await fetch('http://localhost:8000/api/quiz/create/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ instructorName: tutorName, subject, timer, questions })
      });
      if (!response.ok) throw new Error('Failed to create quiz');
      alert('Quiz created successfully!');
      setSubject(''); setTimer(30); setNumQuestions(1); setQuestions([{ question: '', answers: ['', '', '', ''], correctAnswer: 0 }]); setCurrentQuestionIndex(0);
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-lg border-2 border-green-300 mb-6">
      <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
        <MdQuiz className="w-5 h-5 mr-2 text-green-500" /> Create Quiz
      </h3>
      <div className="space-y-4">
        <div>
          <label>Subject</label>
          <select className="w-full p-2 border rounded" value={subject} onChange={(e) => setSubject(e.target.value)}>
            <option value="">Select Subject</option>
            {tutorSubjects.map((subj) => <option key={subj} value={subj}>{subj}</option>)}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label>Timer (minutes)</label>
            <input type="number" min="1" max="180" className="w-full p-2 border rounded" value={timer} onChange={(e) => setTimer(e.target.value)} />
          </div>
          <div>
            <label>Number of Questions</label>
            <input type="number" min="1" max="20" className="w-full p-2 border rounded" value={numQuestions} onChange={(e) => handleNumQuestionsChange(e.target.value)} />
          </div>
        </div>

        <div>
          <h4>Question {currentQuestionIndex + 1} of {numQuestions}</h4>
          <input type="text" value={questions[currentQuestionIndex].question} onChange={(e) => handleQuestionChange(e.target.value)} placeholder="Question" className="w-full p-2 border rounded mb-2" />
          {questions[currentQuestionIndex].answers.map((ans, i) => (
            <div key={i} className="flex items-center mb-1">
              <input type="radio" checked={questions[currentQuestionIndex].correctAnswer === i} onChange={() => handleCorrectAnswerChange(i)} className="mr-2" />
              <input type="text" value={ans} onChange={(e) => handleAnswerChange(i, e.target.value)} placeholder={`Answer ${String.fromCharCode(65 + i)}`} className="flex-1 p-2 border rounded" />
            </div>
          ))}
        </div>

        <button onClick={handleSubmit} className="w-full py-2 bg-green-500 text-white rounded">Create Quiz</button>
      </div>
    </div>
  );
};

// ---------------- Main Tutor Dashboard ----------------
const TutorDashboardPage = () => {
  const navigate = useNavigate();
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [tutorSubjects, setTutorSubjects] = useState([]);
  const [tutorName, setTutorName] = useState('');
  const [tutorStatus, setTutorStatus] = useState('pending');
  const [bookingRequests, setBookingRequests] = useState([]);

  useEffect(() => {
    const fetchTutorData = async () => {
      try {
        const token = localStorage.getItem('access');
        const userRole = localStorage.getItem('role');
        const approvalStatus = localStorage.getItem('tutor_approval_status') || 'pending';

        console.log('Tutor dashboard - Token exists:', !!token);
        console.log('User role from localStorage:', userRole);
        console.log('Tutor approval status:', approvalStatus);

        if (!token) {
          console.error('No access token found');
          alert('Please login first.');
          navigate('/login');
          return;
        }

        if (userRole !== 'tutor') {
          console.warn('User is not a tutor, current role:', userRole);
          alert('This page is for tutors only. Please login as a tutor.');
          navigate('/login');
          return;
        }

        setTutorStatus(approvalStatus);

        const res = await fetch('http://localhost:8000/api/users/profile/', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (!res.ok) {
          console.error('Profile API error:', res.status, res.statusText);
          throw new Error('Failed to fetch tutor info');
        }
        const data = await res.json();
        setTutorName(`${data.first_name} ${data.last_name}`);

        // Extract subjects from tutor profile
        let subjects = [];
        if (data.tutor_profile) {
          if (data.tutor_profile.school_subjects) {
            const schoolSubs = data.tutor_profile.school_subjects.split(',').map(s => s.trim()).filter(s => s);
            subjects.push(...schoolSubs);
          }
          if (data.tutor_profile.college_subjects) {
            const collegeSubs = data.tutor_profile.college_subjects.split(',').map(s => s.trim()).filter(s => s);
            subjects.push(...collegeSubs);
          }
        }
        setTutorSubjects(subjects);
      } catch (err) {
        console.error('Error fetching tutor data:', err);
        setTutorSubjects([]);
      }
    };

    const fetchBookingRequests = async () => {
      try {
        const token = localStorage.getItem('access');
        const response = await fetch('http://localhost:8000/api/users/tutor/booking-requests/', {
          headers: { Authorization: `Bearer ${token}` }
        });

        if (response.ok) {
          const data = await response.json();
          setBookingRequests(data);
        } else {
          console.error('Failed to fetch booking requests');
        }
      } catch (err) {
        console.error('Error fetching booking requests:', err);
      }
    };

    fetchTutorData();
    fetchBookingRequests();
  }, []);

  const handleFileChange = (e) => setSelectedFile(e.target.files[0]);
  const handleUploadClick = () => document.getElementById('file-upload-input').click();

  const handleBookingAction = async (bookingId, action) => {
    try {
      const token = localStorage.getItem('access');
      const response = await fetch(`http://localhost:8000/api/users/tutor/booking-requests/${bookingId}/`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ action })
      });

      if (response.ok) {
        const responseData = await response.json();
        const updatedBooking = responseData;

        if (action === 'approve') {
          if (updatedBooking.session_type === 'online' && responseData.live_session) {
            // Live session was created automatically by backend
            const liveSession = responseData.live_session;
            alert(`Booking request approved! Live session created successfully!\n\nSession: ${liveSession.title}\nRoom ID: ${liveSession.webrtc_room_id}\nMeeting ID: ${liveSession.meeting_id}\n\nStudents can now join using the Room ID.`);
          } else {
            alert(`Booking request approved successfully!`);
          }
        } else {
          alert(`Booking request ${action}d successfully!`);
        }

        // If this tutor approved an online booking and a session was created, they can join it
        if (action === 'approve' && booking.session_type === 'online' && responseData.live_session) {
          const joinSession = window.confirm('Live session created! Would you like to join the session now?');
          if (joinSession) {
            // Store session info and navigate to online session page
            localStorage.setItem('currentSession', JSON.stringify(responseData.live_session));
            navigate('/online-session');
          }
        }

        // Refresh booking requests
        const refreshResponse = await fetch('http://localhost:8000/api/users/tutor/booking-requests/', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (refreshResponse.ok) {
          const data = await refreshResponse.json();
          setBookingRequests(data);
        }
      } else {
        const error = await response.json();
        alert('Error: ' + (error.error || 'Unknown error'));
      }
    } catch (error) {
      console.error('Booking action error:', error);
      alert('Network error. Please try again.');
    }
  };


  const handleFileUpload = async () => {
    if (!selectedFile || uploading) return;
    const formData = new FormData();
    formData.append('title', selectedFile.name);
    formData.append('file', selectedFile);

    try {
      setUploading(true);
      const token = localStorage.getItem('access');
      const response = await fetch("http://localhost:8000/api/resources/upload/", {
        method: "POST",
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData,
      });
      if (!response.ok) throw new Error("Upload failed");
      alert("Upload successful!");
      setSelectedFile(null);
    } catch (err) {
      alert("Upload error: " + err.message);
    } finally {
      setUploading(false);
    }
  };

  const UploadMaterialCardWithProps = () => (
    <div className="bg-white p-6 rounded-xl shadow-lg border-2 border-blue-300 flex flex-col items-center justify-center h-full max-h-[350px] transition duration-200 hover:shadow-xl cursor-pointer">
      <h3 className="text-lg font-bold text-gray-800 mb-2">Upload Materials</h3>
      <p className="text-sm text-gray-500 mb-6 text-center">Upload Questions, Books and videos</p>
      <FaFileUpload className="w-16 h-16 text-[#49BBBD] mb-6" />
      <input id="file-upload-input" type="file" className="hidden" onChange={handleFileChange} />
      <button className="px-8 py-3 bg-[#49BBBD] text-white rounded" onClick={handleUploadClick}>Upload</button>
      {selectedFile && (
        <div className="mt-4 flex flex-col items-center">
          <span className="text-sm text-gray-700 mb-2">{selectedFile.name}</span>
          <button className="px-4 py-2 bg-green-500 text-white rounded hover:bg-[#49BBBD]" onClick={handleFileUpload} disabled={uploading}>
            {uploading ? 'Uploading...' : 'Confirm Upload'}
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div className="flex flex-col min-h-screen bg-gray-100">
      <Sidebar />
      <div className="ml-[284px]">
        <Navbar />
        <div className="flex-1 bg-gray-50 p-8 pt-6">
          {/* Tutor Status Banner */}
        {tutorStatus !== 'approved' && (
          <div className={`mb-6 p-4 rounded-lg border ${
            tutorStatus === 'pending'
              ? 'bg-yellow-50 border-yellow-200 text-yellow-800'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}>
            <div className="flex items-center">
              <div className={`w-6 h-6 rounded-full mr-3 flex items-center justify-center ${
                tutorStatus === 'pending' ? 'bg-yellow-400' : 'bg-red-400'
              }`}>
                <span className="text-white text-sm font-bold">!</span>
              </div>
              <div>
                <h3 className="font-semibold">
                  {tutorStatus === 'pending' ? 'Account Pending Approval' : 'Account Rejected'}
                </h3>
                <p className="text-sm">
                  {tutorStatus === 'pending'
                    ? 'Your tutor account is pending admin approval. You can still create sessions, but they may not be visible to students until approved.'
                    : 'Your tutor account has been rejected. Please contact the admin for more information.'
                  }
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl font-bold text-[#0A7CFF] ml-[530px] mt-[10px]">For Tutor Instructors</h2>
          </div>

          <div className="flex items-center mb-10">
            <IoIosArrowBack className="w-6 h-6 text-gray-600 mr-4 cursor-pointer" />
            <p className="text-2xl font-semibold text-gray-800">Welcome {tutorName}</p>
            <FaCheckCircle className="w-6 h-6 text-green-500 ml-3" title="Verified Tutor" />
          </div>

          <div className="grid grid-cols-12 gap-8">
            <div className="col-span-5 flex flex-col space-y-8">
              <BookingRequestsCard
                bookingRequests={bookingRequests}
                handleBookingAction={handleBookingAction}
              />
              <UploadMaterialCardWithProps />
              <CalendarIntegrationSpace />
            </div>

            <div className="col-span-7 flex flex-col space-y-8">
              <StudentRequestCard />
              <InstructorInputCard tutorSubjects={tutorSubjects} tutorName={tutorName} />
              <CreateQuizCard tutorSubjects={tutorSubjects} tutorName={tutorName} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TutorDashboardPage;

// data fetch from db

// import React, { useEffect, useState } from 'react';
// import { IoIosArrowBack, IoIosArrowDown } from 'react-icons/io';
// import { FaFileUpload, FaCalendarAlt, FaCheckCircle } from 'react-icons/fa';
// import { MdQuiz } from 'react-icons/md';
// import Sidebar from '../Components/Sidebar';
// import Navbar from '../Components/Navbar';

// // ---------------- Calendar ----------------
// const CalendarIntegrationSpace = () => (
//   <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 h-full min-h-[300px]">
//     <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
//       <FaCalendarAlt className="w-5 h-5 mr-2 text-red-500" />
//       Google Calendar - Scheduled Sessions
//     </h3>
//     <iframe
//       src="https://calendar.google.com/calendar/embed?src=primary&ctz=UTC"
//       style={{ border: 0, width: '100%', height: '400px', borderRadius: '8px' }}
//       frameBorder="0"
//       scrolling="no"
//     />
//   </div>
// );

// // ---------------- Student Requests ----------------
// const StudentRequestCard = () => (
//   <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 mb-6 h-fit">
//     <h3 className="text-lg font-bold text-gray-800 mb-4">View Student Requests</h3>
//     <div className="flex items-center justify-between mb-4 pb-4 border-b border-gray-100">
//       <div className="flex items-center">
//         <div className="w-10 h-10 rounded-full overflow-hidden mr-3">
//           <img src="" alt="" className="w-full h-full object-cover" />
//         </div>
//         <div>
//           <p className="text-sm font-semibold text-gray-800">Joshua</p>
//           <p className="text-xs text-gray-500">1 Hour Ago</p>
//         </div>
//       </div>
//       <IoIosArrowDown className="w-4 h-4 text-gray-600 cursor-pointer" />
//     </div>
//     <div className="flex justify-center">
//       <button className="px-8 py-2 bg-green-500 text-white font-bold rounded-lg shadow-md hover:bg-green-600 transition duration-200">
//         Accept
//       </button>
//     </div>
//   </div>
// );

// // ---------------- Create Live Session ----------------
// const InstructorInputCard = ({ tutorName, tutorSubjects }) => {
//   const [topic, setTopic] = useState('');
//   const [date, setDate] = useState('');
//   const [time, setTime] = useState('');
//   const [duration, setDuration] = useState('');
//   const [course, setCourse] = useState('');
//   const [students, setStudents] = useState('');
//   const [loading, setLoading] = useState(false);

//   const handleSubmit = async () => {
//     if (!topic || !date || !time || !duration || !course) {
//       alert('Please fill in all required fields');
//       return;
//     }
//     setLoading(true);

//     try {
//       const startDateTime = new Date(`${date}T${time}`);
//       const sessionData = {
//         title: topic,
//         course,
//         start_time: startDateTime.toISOString(),
//         duration: parseInt(duration),
//         students: students || '',
//         platform: 'meet'
//       };

//       const token = localStorage.getItem('access');
//       if (!token) throw new Error('Authentication token not found.');

//       let response = await fetch('http://localhost:8000/api/live-sessions/create/', {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
//         body: JSON.stringify(sessionData)
//       });

//       if (!response.ok) throw new Error('Failed to create session');
//       const result = await response.json();
//       alert(`Session created successfully!\nMeeting ID: ${result.meeting_id}\nGoogle Meet: ${result.join_url}`);
//       setTopic(''); setDate(''); setTime(''); setDuration(''); setCourse(''); setStudents('');
//     } catch (err) {
//       console.error(err);
//       alert(err.message);
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 mb-6 h-fit">
//       <h3 className="text-lg font-bold text-gray-800 mb-4">Create Live Session</h3>
//       <div className="space-y-4">
//         <div>
//           <label className="block text-sm font-medium text-gray-700 mb-2">Topic *</label>
//           <input type="text" className="w-full p-2 border rounded" placeholder="Advanced Calculus" value={topic} onChange={(e) => setTopic(e.target.value)} />
//         </div>

//         <div className="grid grid-cols-2 gap-4">
//           <div>
//             <label>Date *</label>
//             <input type="date" className="w-full p-2 border rounded" value={date} onChange={(e) => setDate(e.target.value)} />
//           </div>
//           <div>
//             <label>Time *</label>
//             <input type="time" className="w-full p-2 border rounded" value={time} onChange={(e) => setTime(e.target.value)} />
//           </div>
//         </div>

//         <div>
//           <label>Duration (minutes) *</label>
//           <input type="number" className="w-full p-2 border rounded" placeholder="60" min="15" max="180" value={duration} onChange={(e) => setDuration(e.target.value)} />
//         </div>

//         <div>
//           <label>Associated Course *</label>
//           <select className="w-full p-2 border rounded" value={course} onChange={(e) => setCourse(e.target.value)}>
//             <option value="">Select Course</option>
//             {tutorSubjects.map((subj) => <option key={subj} value={subj}>{subj}</option>)}
//           </select>
//         </div>

//         <button onClick={handleSubmit} disabled={loading} className="w-full py-2 bg-[#49BBBD] text-white rounded">
//           {loading ? 'Creating...' : 'Create Session'}
//         </button>
//       </div>
//     </div>
//   );
// };

// // ---------------- Create Quiz ----------------
// const CreateQuizCard = ({ tutorName, tutorSubjects }) => {
//   const [subject, setSubject] = useState('');
//   const [timer, setTimer] = useState(30);
//   const [numQuestions, setNumQuestions] = useState(1);
//   const [questions, setQuestions] = useState([{ question: '', answers: ['', '', '', ''], correctAnswer: 0 }]);
//   const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);

//   const handleNumQuestionsChange = (num) => {
//     const newNum = parseInt(num);
//     setNumQuestions(newNum);
//     const newQuestions = [...questions];
//     if (newNum > questions.length) {
//       for (let i = questions.length; i < newNum; i++) newQuestions.push({ question: '', answers: ['', '', '', ''], correctAnswer: 0 });
//     } else newQuestions.splice(newNum);
//     setQuestions(newQuestions);
//     if (currentQuestionIndex >= newNum) setCurrentQuestionIndex(newNum - 1);
//   };

//   const handleQuestionChange = (val) => {
//     const newQuestions = [...questions];
//     newQuestions[currentQuestionIndex].question = val;
//     setQuestions(newQuestions);
//   };

//   const handleAnswerChange = (idx, val) => {
//     const newQuestions = [...questions];
//     newQuestions[currentQuestionIndex].answers[idx] = val;
//     setQuestions(newQuestions);
//   };

//   const handleCorrectAnswerChange = (idx) => {
//     const newQuestions = [...questions];
//     newQuestions[currentQuestionIndex].correctAnswer = idx;
//     setQuestions(newQuestions);
//   };

//   const handleSubmit = async () => {
//     if (!subject) return alert('Select a subject');
//     try {
//       const response = await fetch('http://localhost:8000/api/quiz/create/', {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({ instructorName: tutorName, subject, timer, questions })
//       });
//       if (!response.ok) throw new Error('Failed to create quiz');
//       alert('Quiz created successfully!');
//       setSubject(''); setTimer(30); setNumQuestions(1); setQuestions([{ question: '', answers: ['', '', '', ''], correctAnswer: 0 }]); setCurrentQuestionIndex(0);
//     } catch (err) {
//       alert(err.message);
//     }
//   };

//   return (
//     <div className="bg-white p-6 rounded-xl shadow-lg border-2 border-green-300 mb-6">
//       <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
//         <MdQuiz className="w-5 h-5 mr-2 text-green-500" /> Create Quiz
//       </h3>
//       <div className="space-y-4">
//         <div>
//           <label>Subject</label>
//           <select className="w-full p-2 border rounded" value={subject} onChange={(e) => setSubject(e.target.value)}>
//             <option value="">Select Subject</option>
//             {tutorSubjects.map((subj) => <option key={subj} value={subj}>{subj}</option>)}
//           </select>
//         </div>

//         <div className="grid grid-cols-2 gap-4">
//           <div>
//             <label>Timer (minutes)</label>
//             <input type="number" min="1" max="180" className="w-full p-2 border rounded" value={timer} onChange={(e) => setTimer(e.target.value)} />
//           </div>
//           <div>
//             <label>Number of Questions</label>
//             <input type="number" min="1" max="20" className="w-full p-2 border rounded" value={numQuestions} onChange={(e) => handleNumQuestionsChange(e.target.value)} />
//           </div>
//         </div>

//         <div>
//           <h4>Question {currentQuestionIndex + 1} of {numQuestions}</h4>
//           <input type="text" value={questions[currentQuestionIndex].question} onChange={(e) => handleQuestionChange(e.target.value)} placeholder="Question" className="w-full p-2 border rounded mb-2" />
//           {questions[currentQuestionIndex].answers.map((ans, i) => (
//             <div key={i} className="flex items-center mb-1">
//               <input type="radio" checked={questions[currentQuestionIndex].correctAnswer === i} onChange={() => handleCorrectAnswerChange(i)} className="mr-2" />
//               <input type="text" value={ans} onChange={(e) => handleAnswerChange(i, e.target.value)} placeholder={`Answer ${String.fromCharCode(65 + i)}`} className="flex-1 p-2 border rounded" />
//             </div>
//           ))}
//         </div>

//         <button onClick={handleSubmit} className="w-full py-2 bg-green-500 text-white rounded">Create Quiz</button>
//       </div>
//     </div>
//   );
// };

// // ---------------- Main Tutor Dashboard ----------------
// const TutorDashboardPage = () => {
//   const [selectedFile, setSelectedFile] = useState(null);
//   const [uploading, setUploading] = useState(false);
//   const [tutorSubjects, setTutorSubjects] = useState([]);
//   const [tutorName, setTutorName] = useState('');

//   useEffect(() => {
//     const fetchTutorData = async () => {
//       try {
//         const token = localStorage.getItem('access');
//         const res = await fetch('http://localhost:8000/api/accounts/tutor/me/', {
//           headers: { Authorization: `Bearer ${token}` }
//         });
//         if (!res.ok) throw new Error('Failed to fetch tutor info');
//         const data = await res.json();
//         setTutorName(`${data.first_name} ${data.last_name}`);
//         setTutorSubjects(data.subjects ? data.subjects.split(',') : []);
//       } catch (err) {
//         console.error(err);
//       }
//     };
//     fetchTutorData();
//   }, []);

//   const handleFileChange = (e) => setSelectedFile(e.target.files[0]);
//   const handleUploadClick = () => document.getElementById('file-upload-input').click();

//   const handleFileUpload = async () => {
//     if (!selectedFile || uploading) return;
//     const formData = new FormData();
//     formData.append('title', selectedFile.name);
//     formData.append('file', selectedFile);

//     try {
//       setUploading(true);
//       const response = await fetch("http://localhost:8000/api/accounts/resource/upload/", {
//         method: "POST",
//         body: formData,
//       });
//       if (!response.ok) throw new Error("Upload failed");
//       alert("Upload successful!");
//       setSelectedFile(null);
//     } catch (err) {
//       alert("Upload error: " + err.message);
//     } finally {
//       setUploading(false);
//     }
//   };

//   const UploadMaterialCardWithProps = () => (
//     <div className="bg-white p-6 rounded-xl shadow-lg border-2 border-blue-300 flex flex-col items-center justify-center h-full max-h-[350px] transition duration-200 hover:shadow-xl cursor-pointer">
//       <h3 className="text-lg font-bold text-gray-800 mb-2">Upload Materials</h3>
//       <p className="text-sm text-gray-500 mb-6 text-center">Upload Questions, Books and videos</p>
//       <FaFileUpload className="w-16 h-16 text-[#49BBBD] mb-6" />
//       <input id="file-upload-input" type="file" className="hidden" onChange={handleFileChange} />
//       <button className="px-8 py-3 bg-[#49BBBD] text-white rounded" onClick={handleUploadClick}>Upload</button>
//       {selectedFile && (
//         <div className="mt-4 flex flex-col items-center">
//           <span className="text-sm text-gray-700 mb-2">{selectedFile.name}</span>
//           <button className="px-4 py-2 bg-green-500 text-white rounded hover:bg-[#49BBBD]" onClick={handleFileUpload} disabled={uploading}>
//             {uploading ? 'Uploading...' : 'Confirm Upload'}
//           </button>
//         </div>
//       )}
//     </div>
//   );

//   return (
//     <div className="flex flex-col min-h-screen bg-gray-100">
//       <Sidebar />
//       <div className="ml-[284px]">
//         <Navbar />
//         <div className="flex-1 bg-gray-50 p-8 pt-6">
//           <div className="flex justify-between items-center mb-8">
//             <h2 className="text-2xl font-bold text-[#0A7CFF] ml-[530px] mt-[10px]">For Tutor Instructors</h2>
//           </div>

//           <div className="flex items-center mb-10">
//             <IoIosArrowBack className="w-6 h-6 text-gray-600 mr-4 cursor-pointer" />
//             <p className="text-2xl font-semibold text-gray-800">Welcome {tutorName}</p>
//             <FaCheckCircle className="w-6 h-6 text-green-500 ml-3" title="Verified Tutor" />
//           </div>

//           <div className="grid grid-cols-12 gap-8">
//             <div className="col-span-5 flex flex-col space-y-8">
//               <UploadMaterialCardWithProps />
//               <CalendarIntegrationSpace />
//             </div>

//             <div className="col-span-7 flex flex-col space-y-8">
//               <StudentRequestCard />
//               <InstructorInputCard tutorSubjects={tutorSubjects} tutorName={tutorName} />
//               <CreateQuizCard tutorSubjects={tutorSubjects} tutorName={tutorName} />
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default TutorDashboardPage;
