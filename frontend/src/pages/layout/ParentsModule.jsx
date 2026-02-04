import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { FaUserGraduate, FaChartLine, FaCalendarAlt, FaBookOpen, FaComments, FaBell, FaMoon, FaSun } from 'react-icons/fa';
import { MdDashboard, MdAssignment, MdSchedule, MdMessage } from 'react-icons/md';
import { IoArrowUpSharp } from "react-icons/io5";
import { IoIosArrowForward } from "react-icons/io";
import { FiLogOut } from "react-icons/fi";
import logo from "./HEUC.png";
import Navbar from '../Components/Navbar';

const ParentSidebar = ({ activeSection, onSectionChange, darkMode, toggleDarkMode }) => {
  const navigate = useNavigate();
  const menuItems = [
    { id: 'overview', label: 'Overview', icon: MdDashboard },
    { id: 'progress', label: 'Student Progress', icon: FaChartLine },
    { id: 'schedule', label: 'Schedule', icon: FaCalendarAlt },
    { id: 'assignments', label: 'Assignments', icon: MdAssignment },
    { id: 'communication', label: 'Communication', icon: FaComments },
    { id: 'notifications', label: 'Notifications', icon: FaBell }
  ];

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('access_token');
    navigate('/home');
  };

  return (
    <div className={`w-[284px] ${darkMode ? 'bg-gray-800' : 'bg-[#49BBBD]'} fixed h-full shadow-md px-4 py-7`}>
      <div className={`${darkMode ? 'bg-gray-800' : 'bg-[#49BBBD]'}`}>
        <span className="w-10 h-10 mx-auto mb-2 cursor-pointer" onClick={() => navigate("/home")}>
          <img src={logo} alt="HEUC Logo" />
        </span>
      </div>
      
      <hr className={`${darkMode ? 'border-gray-600' : 'border-gray-200'}`} />
      
      <ul className="mt-3 text-white font-medium">
        {menuItems.map((item) => {
          const IconComponent = item.icon;
          return (
            <li key={item.id} className="my-7 py-8 rounded hover:shadow hover:bg-grey hover:text-white py-2 transition">
              <a 
                className={`px-3 flex items-center cursor-pointer ${
                  activeSection === item.id ? 'bg-white/20 rounded' : ''
                }`}
                onClick={() => onSectionChange(item.id)}
              >
                <IconComponent className="w-6 h-6 mr-4" />
                {item.label}
              </a>
            </li>
          );
        })}
        
        <li className="my-7 py-8 rounded hover:shadow hover:bg-grey hover:text-white py-2 transition">
          <a 
            className="px-3 flex items-center cursor-pointer"
            onClick={toggleDarkMode}
          >
            {darkMode ? <FaSun className="w-6 h-6 mr-4" /> : <FaMoon className="w-6 h-6 mr-4" />}
            {darkMode ? 'Light Mode' : 'Dark Mode'}
          </a>
        </li>
        
        <li className="my-7 py-8 rounded hover:shadow hover:bg-grey hover:text-white py-2 transition">
          <a 
            onClick={handleLogout}
            className="px-3 flex items-center cursor-pointer"
          >
            <FiLogOut className="w-6 h-6 mr-3" />
            Logout
          </a>
        </li>
      </ul>
    </div>
  );
};

const QuickActionCard = ({ title, subtitle, icon: IconComponent, onClick, color = 'blue', darkMode }) => {
  const [isHovered, setIsHovered] = useState(false);
  
  const colorClasses = {
    blue: 'text-blue-500',
    green: 'text-green-500',
    purple: 'text-purple-500',
    orange: 'text-orange-500'
  };

  return (
    <div
      className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'} p-6 rounded-xl shadow-md cursor-pointer transition duration-300 hover:shadow-lg border`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={onClick}
    >
      <div className="flex justify-between items-start">
        <div className="flex items-center">
          <IconComponent className={`w-6 h-6 mr-3 ${colorClasses[color]}`} />
          <div>
            <h3 className={`text-lg font-bold mb-1 ${darkMode ? 'text-white' : 'text-gray-800'}`}>{title}</h3>
            <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{subtitle}</p>
          </div>
        </div>
        <div className={`p-2 border rounded-full transition duration-300 ${darkMode ? 'border-gray-600 text-gray-400 hover:bg-gray-700' : 'border-gray-300 text-gray-600 hover:bg-gray-100'}`}>
          <IoArrowUpSharp className={`w-5 h-5 transition-transform duration-300 ${isHovered ? 'rotate-90' : ''}`} />
        </div>
      </div>
    </div>
  );
};

const OverviewSection = ({ studentData, darkMode }) => (
  <div className="space-y-6">
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <QuickActionCard
        title="Academic Progress"
        subtitle="View grades and performance"
        icon={FaChartLine}
        color="blue"
        darkMode={darkMode}
        onClick={() => console.log('Academic Progress clicked')}
      />
      <QuickActionCard
        title="Attendance"
        subtitle="Track class attendance"
        icon={FaCalendarAlt}
        color="green"
        darkMode={darkMode}
        onClick={() => console.log('Attendance clicked')}
      />
      <QuickActionCard
        title="Assignments"
        subtitle="Monitor homework status"
        icon={MdAssignment}
        color="purple"
        darkMode={darkMode}
        onClick={() => console.log('Assignments clicked')}
      />
      <QuickActionCard
        title="Messages"
        subtitle="Communicate with teachers"
        icon={FaComments}
        color="orange"
        darkMode={darkMode}
        onClick={() => console.log('Messages clicked')}
      />
    </div>
    
    <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} p-6 rounded-xl shadow-md`}>
      <h3 className={`text-xl font-bold mb-4 ${darkMode ? 'text-white' : 'text-gray-800'}`}>Student Information</h3>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <p className="text-sm text-gray-500">Student Name</p>
          <p className="font-semibold">{studentData?.name || 'Loading...'}</p>
        </div>
        <div>
          <p className="text-sm text-gray-500">Grade Level</p>
          <p className="font-semibold">{studentData?.grade_level || 'Loading...'}</p>
        </div>
        <div>
          <p className="text-sm text-gray-500">Stream</p>
          <p className="font-semibold">{studentData?.stream || 'Loading...'}</p>
        </div>
        <div>
          <p className="text-sm text-gray-500">Student ID</p>
          <p className="font-semibold">{studentData?.student_id || 'Loading...'}</p>
        </div>
      </div>
    </div>
  </div>
);

const ProgressSection = () => (
  <div className="bg-white p-6 rounded-xl shadow-md">
    <h3 className="text-xl font-bold text-gray-800 mb-4">Academic Progress</h3>
    <div className="space-y-4">
      <div className="flex justify-between items-center p-4 bg-gray-50 rounded-lg">
        <span className="font-medium">Mathematics</span>
        <span className="text-green-600 font-bold">85%</span>
      </div>
      <div className="flex justify-between items-center p-4 bg-gray-50 rounded-lg">
        <span className="font-medium">Physics</span>
        <span className="text-blue-600 font-bold">78%</span>
      </div>
      <div className="flex justify-between items-center p-4 bg-gray-50 rounded-lg">
        <span className="font-medium">Chemistry</span>
        <span className="text-purple-600 font-bold">92%</span>
      </div>
    </div>
  </div>
);

const ScheduleSection = () => (
  <div className="bg-white p-6 rounded-xl shadow-md">
    <h3 className="text-xl font-bold text-gray-800 mb-4">Weekly Schedule</h3>
    <div className="space-y-3">
      <div className="flex justify-between items-center p-3 border-l-4 border-blue-500 bg-blue-50">
        <div>
          <p className="font-medium">Mathematics</p>
          <p className="text-sm text-gray-600">Monday, 9:00 AM</p>
        </div>
        <span className="text-blue-600 text-sm">Online</span>
      </div>
      <div className="flex justify-between items-center p-3 border-l-4 border-green-500 bg-green-50">
        <div>
          <p className="font-medium">Physics</p>
          <p className="text-sm text-gray-600">Wednesday, 2:00 PM</p>
        </div>
        <span className="text-green-600 text-sm">In-person</span>
      </div>
    </div>
  </div>
);

const AssignmentsSection = () => (
  <div className="bg-white p-6 rounded-xl shadow-md">
    <h3 className="text-xl font-bold text-gray-800 mb-4">Recent Assignments</h3>
    <div className="space-y-3">
      <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
        <div>
          <p className="font-medium">Algebra Quiz</p>
          <p className="text-sm text-gray-600">Due: Tomorrow</p>
        </div>
        <span className="text-orange-600 text-sm font-medium">Pending</span>
      </div>
      <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
        <div>
          <p className="font-medium">Physics Lab Report</p>
          <p className="text-sm text-gray-600">Submitted</p>
        </div>
        <span className="text-green-600 text-sm font-medium">Completed</span>
      </div>
    </div>
  </div>
);

const CommunicationSection = () => (
  <div className="bg-white p-6 rounded-xl shadow-md">
    <h3 className="text-xl font-bold text-gray-800 mb-4">Messages</h3>
    <div className="space-y-3">
      <div className="p-3 border border-gray-200 rounded-lg">
        <div className="flex justify-between items-start mb-2">
          <p className="font-medium">Math Teacher</p>
          <span className="text-xs text-gray-500">2 hours ago</span>
        </div>
        <p className="text-sm text-gray-600">Your child is doing excellent work in algebra.</p>
      </div>
      <div className="p-3 border border-gray-200 rounded-lg">
        <div className="flex justify-between items-start mb-2">
          <p className="font-medium">Physics Teacher</p>
          <span className="text-xs text-gray-500">1 day ago</span>
        </div>
        <p className="text-sm text-gray-600">Please review the lab safety guidelines with your child.</p>
      </div>
    </div>
  </div>
);

const NotificationsSection = () => (
  <div className="bg-white p-6 rounded-xl shadow-md">
    <h3 className="text-xl font-bold text-gray-800 mb-4">Notifications</h3>
    <div className="space-y-3">
      <div className="flex items-center p-3 bg-blue-50 border-l-4 border-blue-500 rounded">
        <FaBell className="w-4 h-4 text-blue-500 mr-3" />
        <div>
          <p className="font-medium text-sm">New assignment posted</p>
          <p className="text-xs text-gray-600">Mathematics - Algebra Quiz</p>
        </div>
      </div>
      <div className="flex items-center p-3 bg-green-50 border-l-4 border-green-500 rounded">
        <FaBell className="w-4 h-4 text-green-500 mr-3" />
        <div>
          <p className="font-medium text-sm">Grade updated</p>
          <p className="text-xs text-gray-600">Physics Lab Report - 92%</p>
        </div>
      </div>
    </div>
  </div>
);

const ParentsModule = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [activeSection, setActiveSection] = useState('overview');
  const [studentData, setStudentData] = useState(null);
  const [darkMode, setDarkMode] = useState(false);

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
    localStorage.setItem('parentDarkMode', !darkMode);
  };

  useEffect(() => {
    const urlParams = new URLSearchParams(location.search);
    const studentId = urlParams.get('studentId');
    const savedDarkMode = localStorage.getItem('parentDarkMode') === 'true';
    setDarkMode(savedDarkMode);
    
    if (studentId) {
      const mockStudentData = {
        name: 'John Doe',
        grade_level: 'Grade 10',
        stream: 'Science',
        student_id: studentId
      };
      setStudentData(mockStudentData);
    }
  }, [location]);

  const renderContent = () => {
    switch (activeSection) {
      case 'overview':
        return <OverviewSection studentData={studentData} />;
      case 'progress':
        return <ProgressSection />;
      case 'schedule':
        return <ScheduleSection />;
      case 'assignments':
        return <AssignmentsSection />;
      case 'communication':
        return <CommunicationSection />;
      case 'notifications':
        return <NotificationsSection />;
      default:
        return <OverviewSection studentData={studentData} />;
    }
  };

  return (
    <div className={`flex flex-col min-h-screen ${darkMode ? 'bg-gray-900' : 'bg-gray-100'}`}>
      <div className="ml-[284px]">
        <Navbar />
        <div className={`flex-1 p-8 ${darkMode ? 'bg-gray-900 text-white' : 'bg-gray-50'}`}>
          <div className="mb-8">
            <h1 className={`text-3xl font-bold mb-2 ${darkMode ? 'text-white' : 'text-gray-800'}`}>Parent Dashboard</h1>
            <p className={`${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>Monitor your child's academic progress and activities</p>
          </div>
          {renderContent()}
        </div>
      </div>
      <ParentSidebar 
        activeSection={activeSection} 
        onSectionChange={setActiveSection}
        darkMode={darkMode}
        toggleDarkMode={toggleDarkMode}
      />
    </div>
  );
};

export default ParentsModule;