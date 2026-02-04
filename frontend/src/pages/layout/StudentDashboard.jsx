import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { IoIosArrowForward } from 'react-icons/io';
import { RiRobot2Fill } from 'react-icons/ri'; // For AI Assistance button
import { RiMessage2Line, RiSendPlaneFill } from 'react-icons/ri'; // For chatbox icons
import { FaUserCircle, FaPlus, FaEdit, FaCheckCircle, FaBell } from "react-icons/fa";
import { MdOutlineQuiz } from "react-icons/md"; // Quiz icon
import { BsCalendarCheck } from "react-icons/bs"; // Book Tutor icon
import { PiChartLineUpBold } from "react-icons/pi"; // View Progress icon
import { LuBookOpen } from "react-icons/lu"; // Materials icon
import { IoArrowUpSharp } from "react-icons/io5";
import { SiGooglegemini } from "react-icons/si";
import ParentsModule from "../ParentsModule";
import { sendMessageToBot } from "../../api/chatbot";
import Sidebar from "../Components/Sidebar";
import Navbar from "../Components/Navbar";

// --- Helper Components for Reusability ---

const TutorCard = ({ name, title, experience, onClick }) => (
  <div onClick={onClick} className="flex flex-col items-center bg-white p-4 rounded-xl shadow-md w-full max-w-[190px] transform transition duration-300 hover:scale-[1.03] cursor-pointer border border-gray-100 relative">
    <div className="absolute top-2 right-2 bg-green-500 rounded-full p-1">
      <FaCheckCircle className="w-4 h-4 text-white" />
    </div>
    <div className="w-16 h-16 rounded-full bg-blue-500 flex items-center justify-center mb-3">
      <span className="text-white text-xl font-bold">{name?.charAt(0) || 'T'}</span>
    </div>
    <p className="text-sm font-semibold text-gray-800 text-center">{name}</p>
    <p className="text-xs text-gray-500 text-center">{title}</p>
    <p className="text-xs text-[#0A7CFF] font-medium mb-3">{experience}</p>
    <div className="flex items-center text-[#0A7CFF] text-xs font-semibold hover:underline">
      View More
      <IoIosArrowForward className="w-3 h-3 ml-1" />
    </div>
  </div>
);

const QuickActionTile = ({ title, subtitle, icon: IconComponent, onClick }) => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div
      className="bg-white p-6 rounded-xl shadow-md w-full max-w-[350px] flex justify-between items-start cursor-pointer transition duration-300 hover:shadow-lg border border-gray-100"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={onClick}
    >
      <div className="flex items-center">
        {IconComponent && <IconComponent className="w-6 h-6 mr-3 text-[#49BBBD]" />}
        <div>
          <h3 className="text-lg font-bold text-gray-800 mb-1">{title}</h3>
          <p className="text-sm text-gray-500">{subtitle}</p>
        </div>
      </div>
      <div className="p-2 border border-gray-300 rounded-full text-gray-600 transition duration-300 hover:bg-gray-100">
        <IoArrowUpSharp className={`w-5 h-5 transition-transform duration-300 ${isHovered ? 'rotate-90' : ''}`} />
      </div>
    </div>
  );
};

const ProfileInfoField = ({ label, value, isEditing, onChange, name }) => (
    <div className="mb-3">
        <label className="text-xs text-white font-light opacity-80 block mb-1">{label}</label>
        {isEditing ? (
            <input
                type="text"
                name={name}
                value={value}
                onChange={onChange}
                className="bg-white rounded-2xl p-3 text-sm text-gray-800 font-medium w-full"
            />
        ) : (
            <div className="bg-[#5FBCC8] rounded-2xl p-3 text-sm text-white font-medium">
                {value}
            </div>
        )}
    </div>
);

// --- New AI Chat Box Component ---
const AIChatBox = () => {
    const [messages, setMessages] = useState([
        { id: 1, sender: "bot", text: "Hello! How can I assist you today?" }
    ]);
    const [input, setInput] = useState("");

    const sendMessage = async () => {
        if (!input.trim()) return;

        const userMsg = {
            id: messages.length + 1,
            sender: "user",
            text: input.trim(),
        };

        setMessages([...messages, userMsg]);
        const currentInput = input.trim();
        setInput("");

        try {
            const response = await sendMessageToBot(currentInput);
            const botReply = {
                id: messages.length + 2,
                sender: "bot",
                text: response.message || "Sorry, I couldn't process your request.",
            };
            setMessages((prev) => [...prev, botReply]);
        } catch (error) {
            const errorReply = {
                id: messages.length + 2,
                sender: "bot",
                text: "Sorry, I'm having trouble connecting. Please try again later.",
            };
            setMessages((prev) => [...prev, errorReply]);
        }
    };

    return (
        <div className="w-[300px] bg-white p-4 shadow-xl flex flex-col h-full">
            <h3 className="text-lg font-bold text-[#49BBBD] mb-4 text-center">AI Assistant</h3>
            <div className="flex-1 bg-gray-50 rounded-lg p-3 overflow-y-auto mb-4 border border-gray-200 max-h-64">
                {messages.map((msg) => (
                    <div key={msg.id} className={`mb-2 p-2 rounded text-xs ${
                        msg.sender === 'user' 
                            ? 'bg-blue-100 text-blue-800 ml-4' 
                            : 'bg-gray-100 text-gray-800 mr-4'
                    }`}>
                        {msg.text}
                    </div>
                ))}
            </div>
            <div className="flex">
                <input
                    type="text"
                    placeholder="Type your message..."
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                    className="flex-1 p-2 border border-gray-300 rounded-l-lg focus:outline-none focus:ring-2 focus:ring-[#49BBBD]"
                />
                <button 
                    onClick={sendMessage}
                    className="bg-[#49BBBD] text-white p-2 rounded-r-lg hover:bg-[#3AA8A9] transition duration-200"
                >
                    <RiSendPlaneFill className="w-5 h-5" />
                </button>
            </div>
        </div>
    );
};

const LinkParentModal = ({ open, onClose, onSubmit }) => {
  const [parentEmail, setParentEmail] = useState("");
  const [studentId, setStudentId] = useState("");

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
      <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md relative">
        <button
          className="absolute top-2 right-3 text-gray-400 hover:text-gray-700 text-2xl font-bold"
          onClick={onClose}
        >
          &times;
        </button>
        <h2 className="text-xl font-bold mb-4 text-[#49BBBD] text-center">Link Parent</h2>
        <form
          onSubmit={e => {
            e.preventDefault();
            onSubmit({ parentEmail, studentId });
          }}
          className="space-y-4"
        >
          <div>
            <label className="block mb-1 font-medium">Parent Email</label>
            <input
              type="email"
              className="w-full p-3 border rounded-xl focus:ring"
              placeholder="Enter parent's email"
              value={parentEmail}
              onChange={e => setParentEmail(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block mb-1 font-medium">Student ID</label>
            <input
              type="text"
              className="w-full p-3 border rounded-xl focus:ring"
              placeholder="Enter your student ID"
              value={studentId}
              onChange={e => setStudentId(e.target.value)}
              required
            />
          </div>
         
        </form>
      </div>
    </div>
  );
};

// --- Main Dashboard Component ---

const TutorDetailsModal = ({ open, tutor, onClose, onProceed }) => {
  if (!open || !tutor) return null;
  
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <button className="absolute top-4 right-4 text-gray-400 hover:text-gray-700 text-2xl" onClick={onClose}>×</button>
        
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-800">{tutor.first_name} {tutor.last_name}</h2>
          <p className="text-[#0A7CFF] font-semibold">{tutor.qualification || 'Qualified Tutor'}</p>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-gray-50 p-4 rounded-lg">
            <p className="text-gray-600 text-sm">Email</p>
            <p className="font-semibold text-gray-800">{tutor.email}</p>
          </div>
          <div className="bg-gray-50 p-4 rounded-lg">
            <p className="text-gray-600 text-sm">Phone</p>
            <p className="font-semibold text-gray-800">{tutor.phone_number || tutor.phone || 'Contact via Email'}</p>
          </div>
          <div className="bg-gray-50 p-4 rounded-lg">
            <p className="text-gray-600 text-sm">Experience</p>
            <p className="font-semibold text-gray-800">{tutor.experience || '3+ Years Experience'}</p>
          </div>
          <div className="bg-gray-50 p-4 rounded-lg">
            <p className="text-gray-600 text-sm">Status</p>
            <p className="font-semibold text-green-600">Approved</p>
          </div>
        </div>
        
        {tutor.subjects && (
          <div className="bg-gray-50 p-4 rounded-lg mb-6">
            <p className="text-gray-600 text-sm mb-2">Subjects</p>
            <p className="font-semibold text-gray-800">{tutor.subjects}</p>
          </div>
        )}

        <div className="flex gap-4">
          <button onClick={onClose} className="flex-1 px-6 py-3 bg-gray-300 text-gray-800 font-bold rounded-lg hover:bg-gray-400">Cancel</button>
          <button onClick={() => onProceed(tutor)} className="flex-1 px-6 py-3 bg-[#49BBBD] text-white font-bold rounded-lg hover:bg-[#3AA8A9]">Proceed to Book</button>
        </div>
      </div>
    </div>
  );
};

const StudentDashboard = () => {
  const navigate = useNavigate();
  const [showAIChat, setShowAIChat] = useState(false);
  const [showLinkParent, setShowLinkParent] = useState(false);
  const [showTutorModal, setShowTutorModal] = useState(false);
  const [selectedTutor, setSelectedTutor] = useState(null);
  const [token, setToken] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editedProfile, setEditedProfile] = useState({});
  const [profileImage, setProfileImage] = useState(null);
  const [tutors, setTutors] = useState([]);
  const [currentView, setCurrentView] = useState('dashboard');
  const [users, setUsers] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [hasAcceptedRequest, setHasAcceptedRequest] = useState(false);

  useEffect(() => {
    const storedToken = localStorage.getItem('access_token') || localStorage.getItem('token');
    setToken(storedToken);
    
    // Set initial profile data from localStorage immediately
    const initialProfile = {
      id: localStorage.getItem('user_id') || '',
      first_name: localStorage.getItem('first_name') || '',
      last_name: localStorage.getItem('last_name') || '',
      name: `${localStorage.getItem('first_name') || ''} ${localStorage.getItem('last_name') || ''}`.trim() || 'Student',
      email: localStorage.getItem('email') || '',
      phone: localStorage.getItem('phone_number') || '',
      role: localStorage.getItem('role') || 'student',
      username: localStorage.getItem('username') || '',
      student_id: localStorage.getItem('user_id') || '',
      date_joined: new Date().toLocaleDateString(),
      is_active: true
    };
    setUserProfile(initialProfile);
    setEditedProfile(initialProfile);
    
    // Then try to fetch updated profile from API
    fetchUserProfile();
    
    fetchVerifiedTutors();
    checkAcceptedRequests();
    const interval = setInterval(checkAcceptedRequests, 3000);
    return () => clearInterval(interval);
  }, []);

  const fetchVerifiedTutors = async () => {
    try {
     const response = await fetch('http://localhost:8000/api/users/all-tutors/');
      if (response.ok) {
        const data = await response.json();
        const approvedTutors = data.filter(t => t.tutor_approval_status === 'approved');
        setTutors(approvedTutors);
      }
    } catch (error) {
      console.error('Error fetching tutors:', error);
    }
  };

  const fetchUserProfile = async () => {
    try {
      const userId = localStorage.getItem('user_id');
      console.log('Fetching profile for user ID:', userId);
      
      if (userId) {
        const response = await fetch(`http://localhost:8000/api/users/profile/`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        console.log('Response status:', response.status);
        
        if (response.ok) {
          const data = await response.json();
          console.log('Profile data received:', data);
          
          const profileData = {
            id: data.id,
            first_name: data.first_name || '',
            last_name: data.last_name || '',
            name: `${data.first_name || ''} ${data.last_name || ''}`.trim() || 'Student',
            email: data.email || '',
            phone: data.phone_number || data.phone || '',
            role: data.role,
            student_id: data.id,
            date_joined: data.date_joined ? new Date(data.date_joined).toLocaleDateString() : '',
            is_active: data.is_active,
            grade_level: data.grade_level || 'Not specified',
            stream: data.stream || 'Not specified'
          };
          
          console.log('Setting profile data:', profileData);
          setUserProfile(profileData);
          setEditedProfile(profileData);
        } else {
          console.error('Failed to fetch profile, status:', response.status);
          setFallbackProfile();
        }
      } else {
        setFallbackProfile();
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
      setFallbackProfile();
    }
  };

  const setFallbackProfile = () => {
    const fallbackProfile = {
      id: localStorage.getItem('user_id') || '',
      first_name: localStorage.getItem('first_name') || '',
      last_name: localStorage.getItem('last_name') || '',
      name: `${localStorage.getItem('first_name') || ''} ${localStorage.getItem('last_name') || ''}`.trim() || 'Student',
      email: localStorage.getItem('email') || '',
      phone: localStorage.getItem('phone_number') || '',
      role: localStorage.getItem('role') || 'student',
      student_id: localStorage.getItem('user_id') || '',
      date_joined: new Date().toLocaleDateString(),
      is_active: true,
      grade_level: 'Not specified',
      stream: 'Not specified'
    };
    setUserProfile(fallbackProfile);
    setEditedProfile(fallbackProfile);
  };

  const handleProfileInputChange = (e) => {
    setEditedProfile({
      ...editedProfile,
      [e.target.name]: e.target.value
    });
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setProfileImage(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const saveProfile = async () => {
    try {
      const userId = localStorage.getItem('user_id');
      const response = await fetch(`http://localhost:8000/api/users/profile/`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          first_name: editedProfile.first_name,
          last_name: editedProfile.last_name,
          email: editedProfile.email,
          phone: editedProfile.phone
        })
      });
      if (response.ok) {
        const updatedData = await response.json();
        const updatedProfile = {
          ...editedProfile,
          name: `${updatedData.first_name || ''} ${updatedData.last_name || ''}`.trim() || 'Student'
        };
        setUserProfile(updatedProfile);
        setIsEditing(false);
        alert('Profile updated successfully!');
      } else {
        throw new Error('Failed to update profile');
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      alert('Error updating profile: ' + error.message);
    }
  };

  const displayTutors = tutors.length > 0 ? tutors : [];

const quickActions = [
  { title: "Online sessions", subtitle: "Your teacher's appointment", icon: MdOutlineQuiz, nav: "online" },
  { title: "Book Tutor", subtitle: "Make Appointment with Your Tutor", icon: BsCalendarCheck, nav: "book" },
  { title: "View Progress", subtitle: "Progress Dashboard", icon: PiChartLineUpBold, nav: "Studentprogress" },
  { title: "Resources", subtitle: "Access various materials", icon: LuBookOpen, nav: "materials" },
];


  const displayProfile = userProfile || {
    id: localStorage.getItem('user_id') || '',
    first_name: localStorage.getItem('first_name') || '',
    last_name: localStorage.getItem('last_name') || '',
    name: `${localStorage.getItem('first_name') || ''} ${localStorage.getItem('last_name') || ''}`.trim() || 'Student',
    email: localStorage.getItem('email') || '',
    phone: localStorage.getItem('phone_number') || localStorage.getItem('phone') || '',
    role: localStorage.getItem('role') || 'student',
    student_id: localStorage.getItem('user_id') || '',
    date_joined: new Date().toLocaleDateString(),
    is_active: true,
    grade_level: 'Not specified',
    stream: 'Not specified'
  };
  
  console.log('Current displayProfile:', displayProfile);

  const handleNavClick = (section) => {
    console.log('Navigation clicked:', section);
    if (section === 'user-management') {
      setCurrentView('user-management');
      fetchAllUsers();
    } else {
      setCurrentView('dashboard');
    }
  };

  const fetchAllUsers = async () => {
    try {
      const response = await fetch('http://localhost:8000/api/users/students/');
      if (response.ok) {
        const data = await response.json();
        setUsers(data);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const handleUserSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('http://localhost:8000/api/users/students/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (response.ok) {
        alert('User created successfully!');
        setShowCreateForm(false);
        setFormData({
          name: '',
          email: '',
          password: '',
          role: 'student',
          phone: '',
          grade_level: '',
          stream: '',
          qualification: ''
        });
        fetchAllUsers();
      }
    } catch (error) {
      alert('Error creating user: ' + error.message);
    }
  };

  const handleFormInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleTutorClick = (tutor) => {
    setSelectedTutor(tutor);
    setShowTutorModal(true);
  };

  const handleProceedToBook = (tutor) => {
    localStorage.setItem('selectedTutor', JSON.stringify(tutor));
    setShowTutorModal(false);
    navigate('/book-tutor');
  };

  const checkAcceptedRequests = () => {
    const acceptedRequests = JSON.parse(localStorage.getItem('acceptedRequests') || '[]');
    const userEmail = userProfile?.email;
    
    if (!userEmail) return;
    
    const userAccepted = acceptedRequests.some(req => req.studentEmail === userEmail);
    setHasAcceptedRequest(userAccepted);
    
    if (userAccepted) {
      const newNotifications = acceptedRequests
        .filter(req => req.studentEmail === userEmail && !req.notified)
        .map(req => ({
          id: req.id,
          message: `Your request has been accepted by ${req.tutorName}!`,
          time: new Date().toLocaleString()
        }));
      
      if (newNotifications.length > 0) {
        setNotifications(prev => [...prev, ...newNotifications]);
        acceptedRequests.forEach(req => {
          if (req.studentEmail === userEmail) req.notified = true;
        });
        localStorage.setItem('acceptedRequests', JSON.stringify(acceptedRequests));
      }
    }
  };

  const handleQuickActionClick = (nav) => {
    if (nav === 'book') {
      navigate('/book-tutor');
    } else if (nav === 'materials') {
      navigate('/materials');
    } else if (nav === 'online') {
      navigate('/online-sessions');
    } else if (nav === 'progress'){
      navigate('/progress');
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-gray-100">
      <Sidebar onNavClick={handleNavClick} />
      <div className="ml-[284px]">
        <Navbar userProfile={userProfile} notifications={notifications} />
        <div className="flex-1 ml-[18px] bg-white flex items-center rounded-xl shadow-lg overflow-hidden">
        

        <main className="flex-3  p-8 pt-6">
          
          <div className="mb-8 flex-1 rounded-xl">
            <p className="text-sm text-[#0A7CFF] mb-3 ml-[530px] mt-[-110px] ">Explore Available tutors</p>
            <h2 className="text-2xl font-bold text-[#0A7CFF] mb-1 ml-[500px] mt-[-110px] ">Students Dashboard</h2>
          </div>

          <div className="flex items-center mb-9">
            <FaUserCircle className="text-3xl text-[#49BBBD] mr-3" />
            <p className="text-xl font-semibold text-gray-800">Hey, {displayProfile.first_name && displayProfile.last_name ? `${displayProfile.first_name} ${displayProfile.last_name}` : displayProfile.name || 'Student'}! 👋</p>
          </div>
          <p className="text-base text-gray-600 mb-12">Let's get some studying done</p>
          
          {/* --- Tutor Cards Section --- */}
          <h3 className="text-lg font-bold text-gray-800 mb-11">Available verified Tutors</h3>
          <div className="grid grid-cols-4 gap-6 mb-12">
            {displayTutors.length > 0 ? displayTutors.map((tutor, index) => (
              <TutorCard 
                key={index} 
                name={`${tutor.first_name} ${tutor.last_name}`}
                title={tutor.qualifications || "Qualified Tutor"}
                experience={tutor.experience || "Experienced"}
                onClick={() => handleTutorClick(tutor)}
              />
            )) : (
              <p className="text-gray-500 col-span-4">No approved tutors available yet</p>
            )}
          </div>

          {/* --- Quick Actions Section --- */}
          <h3 className="text-lg font-bold text-gray-800 mb-4">Quick Actions</h3>
          <div className="grid grid-cols-2 gap-6">

            {quickActions.map((action, index) => (
              <QuickActionTile 
                key={index} 
                {...action} 
                onClick={() => handleQuickActionClick(action.nav)}
              />
            ))}
          </div>

        </main>

        {/* --- Right Sidebar (Profile or Chat) --- */}
        <aside className="w-[300px] bg-[#49BBBD] shadow-xl relative flex flex-col">
          {showAIChat ? (
            <AIChatBox />
          ) : (
            <div className="p-6 h-full flex flex-col justify-between">
              <div>
                {/* Profile Header and Image */}
                <div className="flex flex-col items-center mb-6 pt-10">
                  <div className="relative w-24 h-24 rounded-full overflow-hidden border-4 border-white shadow-lg mb-3 bg-blue-500 flex items-center justify-center">
                    {profileImage ? (
                      <img 
                        src={profileImage} 
                        alt="Student Profile" 
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-white text-2xl font-bold">
                        {userProfile?.name?.charAt(0) || 'S'}
                      </span>
                    )}
                    <label className="absolute bottom-2 right-3 bg-[#000000] rounded-full p-1.5 cursor-pointer shadow-lg hover:bg-[#3AA8A9] transition">
                      <FaPlus className="w-3 h-3 text-white" />
                      <input 
                        type="file" 
                        accept="image/*" 
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                  <p className="text-lg font-bold text-white mt-2">Student Profile</p>
                </div>

                {/* Profile Details */}
                <div className="space-y-3">
                  
                    <ProfileInfoField 
                      label="User ID" 
                      value={displayProfile.id || "Not available"}
                      isEditing={false}
                    />
                    <ProfileInfoField 
                      label="First Name" 
                      value={isEditing ? editedProfile.first_name : (displayProfile.first_name || "Not provided")}
                      isEditing={isEditing}
                      onChange={handleProfileInputChange}
                      name="first_name"
                    />
                    <ProfileInfoField 
                      label="Last Name" 
                      value={isEditing ? editedProfile.last_name : (displayProfile.last_name || "Not provided")}
                      isEditing={isEditing}
                      onChange={handleProfileInputChange}
                      name="last_name"
                    />
                    <ProfileInfoField 
                      label="Email" 
                      value={isEditing ? editedProfile.email : (displayProfile.email || "Not provided")}
                      isEditing={isEditing}
                      onChange={handleProfileInputChange}
                      name="email"
                    />
                    <ProfileInfoField 
                      label="Phone" 
                      value={isEditing ? editedProfile.phone : (displayProfile.phone || "Not provided")}
                      isEditing={isEditing}
                      onChange={handleProfileInputChange}
                      name="phone"
                    />
                    <ProfileInfoField 
                      label="Date Joined" 
                      value={displayProfile.date_joined}
                      isEditing={false}
                    />
                    <ProfileInfoField 
                      label="Account Status" 
                      value={displayProfile.is_active ? "Active" : "Inactive"}
                      isEditing={false}
                    />
                    <ProfileInfoField 
                      label="Role" 
                      value={displayProfile.role}
                      isEditing={false}
                    />
                </div>

                {isEditing ? (
                  <div className="flex space-x-2 mt-4">
                    <button 
                      onClick={saveProfile}
                      className="flex-1 py-2 bg-green-500 text-white font-bold rounded-lg shadow hover:bg-green-600 transition duration-200"
                    >
                      Save
                    </button>
                    <button 
                      onClick={() => {
                        setIsEditing(false);
                        setEditedProfile(userProfile || {});
                      }}
                      className="flex-1 py-2 bg-gray-500 text-white font-bold rounded-lg shadow hover:bg-gray-600 transition duration-200"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button 
                    onClick={() => setIsEditing(true)}
                    className="w-full py-2 mt-2 bg-[#A7F3D0] text-[#059669] font-bold rounded-lg shadow hover:bg-[#86EFAC] transition duration-200 flex items-center justify-center"
                  >
                    <FaEdit className="w-4 h-4 mr-2" />
                    Edit Profile
                  </button>
                )}
              </div>

              {/* AI Assistance Button at the bottom */}
              <div className="mt-10 flex justify-center">
                <button
                  className="flex items-center bg-white text-[#000000] font-semibold py-2 px-4 rounded-full shadow-lg hover:shadow-xl transition duration-300"
                  onClick={() => setShowAIChat(true)} // Toggle to show chat
                >
                  <SiGooglegemini className="w-5 h-5 mr-2" />
                  AI Assistance
                  <span className="text-xs font-normal ml-2 text-gray-500">need any help ??</span>
                </button>
              </div>
            </div>
          )}
          <LinkParentModal
            open={showLinkParent}
            onClose={() => setShowLinkParent(false)}
            onSubmit={({ parentEmail, studentId }) => {
              setShowLinkParent(false);
              window.location.href = `/parents_module?studentId=${encodeURIComponent(studentId)}`;
            }}
          />
          <TutorDetailsModal
            open={showTutorModal}
            tutor={selectedTutor}
            onClose={() => setShowTutorModal(false)}
            onProceed={handleProceedToBook}
          />
        </aside>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;