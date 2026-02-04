import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FaEdit, FaTrash, FaPlus, FaUsers, FaChalkboardTeacher,
  FaFileAlt, FaBell, FaMoon, FaSun, FaCheck, FaTimes,
  FaUpload, FaDownload, FaEye, FaUserCheck, FaHome,
  FaCog, FaSignOutAlt, FaChartBar, FaUserGraduate
} from 'react-icons/fa';
import AddUserModal from './AddUserModal';

// Load AmCharts from CDN
const loadAmCharts = async () => {
  if (window.am5) return window.am5;

  return new Promise((resolve, reject) => {
    // Load AmCharts scripts
    const scripts = [
      'https://cdn.amcharts.com/lib/5/index.js',
      'https://cdn.amcharts.com/lib/5/percent.js',
      'https://cdn.amcharts.com/lib/5/xy.js',
      'https://cdn.amcharts.com/lib/5/themes/Animated.js'
    ];

    let loadedCount = 0;

    scripts.forEach(url => {
      const script = document.createElement('script');
      script.src = url;
      script.onload = () => {
        loadedCount++;
        if (loadedCount === scripts.length) {
          resolve(window.am5);
        }
      };
      script.onerror = reject;
      document.head.appendChild(script);
    });
  });
};


const NotificationForm = ({ darkMode, textClass }) => {
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [targetRole, setTargetRole] = useState('all');
  const [priority, setPriority] = useState('normal');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) {
      alert('Please fill in all fields');
      return;
    }

    setLoading(true);
    try {
      const adminToken = localStorage.getItem('adminToken');
      const response = await fetch('http://localhost:8000/api/admin/notifications/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify({
          title: title.trim(),
          message: message.trim(),
          target_role: targetRole,
          priority
        })
      });

      if (response.ok) {
        alert('Notification sent successfully!');
        setTitle('');
        setMessage('');
        setTargetRole('all');
        setPriority('normal');
        // Refresh notifications
        fetchData();
      } else {
        const error = await response.json();
        alert('Error sending notification: ' + (error.error || 'Unknown error'));
      }
    } catch (error) {
      alert('Error sending notification: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className={`block text-sm font-medium ${textClass} mb-2`}>Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'}`}
            placeholder="Notification title"
            required
          />
        </div>
        <div>
          <label className={`block text-sm font-medium ${textClass} mb-2`}>Target Role</label>
          <select
            value={targetRole}
            onChange={(e) => setTargetRole(e.target.value)}
            className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'}`}
          >
            <option value="all">All Users</option>
            <option value="student">Students Only</option>
            <option value="tutor">Tutors Only</option>
          </select>
        </div>
      </div>
      <div>
        <label className={`block text-sm font-medium ${textClass} mb-2`}>Priority</label>
        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
          className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'}`}
        >
          <option value="normal">Normal</option>
          <option value="high">High</option>
          <option value="urgent">Urgent</option>
        </select>
      </div>
      <div>
        <label className={`block text-sm font-medium ${textClass} mb-2`}>Message</label>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={4}
          className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'}`}
          placeholder="Enter your notification message..."
          required
        />
      </div>
      <button
        type="submit"
        disabled={loading}
        className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition duration-200 flex items-center justify-center"
      >
        <FaBell className="mr-2" />
        {loading ? 'Sending...' : 'Send Notification'}
      </button>
    </form>
  );
};

const LiveChart = ({ data, color, title }) => {
  const maxValue = Math.max(...data);
  const points = data.map((value, index) => {
    const x = (index / (data.length - 1)) * 280;
    const y = 100 - (value / maxValue) * 80;
    return `${x},${y}`;
  }).join(' ');

  return (
    <div className="bg-white p-4 rounded-lg shadow">
      <h4 className="text-sm font-medium mb-3">{title}</h4>
      <svg width="280" height="100" className="w-full">
        <polyline
          fill="none"
          stroke={color}
          strokeWidth="2"
          points={points}
        />
        {data.map((value, index) => {
          const x = (index / (data.length - 1)) * 280;
          const y = 100 - (value / maxValue) * 80;
          return (
            <circle
              key={index}
              cx={x}
              cy={y}
              r="3"
              fill={color}
            />
          );
        })}
      </svg>
      <div className="text-xs text-gray-500 mt-2">
        Current: {data[data.length - 1]} | Peak: {maxValue}
      </div>
    </div>
  );
};

const PieChart = ({ data, title }) => {
  const chartRef = useRef(null);
  const rootRef = useRef(null);

  useEffect(() => {
    if (!chartRef.current) return;

    // Create root element
    const root = am5.Root.new(chartRef.current);

    // Set themes
    root.setThemes([
      am5themes_Animated.new(root)
    ]);

    // Create chart
    const chart = root.container.children.push(am5percent.PieChart.new(root, {
      layout: root.verticalLayout
    }));

    // Create series
    const series = chart.series.push(am5percent.PieSeries.new(root, {
      valueField: "value",
      categoryField: "label",
      legendLabelText: "{category}: {valuePercentTotal.formatNumber('0.0')}%",
      legendValueText: "{value}"
    }));

    // Set colors
    series.get("colors").set("colors", data.map(item => am5.color(item.color)));

    // Create legend
    const legend = chart.children.push(am5.Legend.new(root, {
      centerX: am5.percent(50),
      x: am5.percent(50),
      marginTop: 15,
      marginBottom: 15,
    }));

    // Set data
    series.data.setAll(data);
    legend.data.setAll(series.dataItems);

    // Store root reference
    rootRef.current = root;

    return () => {
      if (rootRef.current) {
        rootRef.current.dispose();
      }
    };
  }, [data]);

  return (
    <div className="bg-white p-4 rounded-lg shadow">
      <h4 className="text-sm font-medium mb-3">{title}</h4>
      <div ref={chartRef} style={{ width: "100%", height: "200px" }}></div>
    </div>
  );
};

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [darkMode, setDarkMode] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [tutors, setTutors] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [resources, setResources] = useState([]);
  const [users, setUsers] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [selectedQuiz, setSelectedQuiz] = useState(null);
  const [showQuizModal, setShowQuizModal] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [expandedTutor, setExpandedTutor] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const fileInputRef = useRef(null);
  const [liveData, setLiveData] = useState({
    userActivity: [12, 19, 15, 25, 22, 30],
    quizActivity: [8, 12, 18, 14, 20, 16]
  });
  const [showAddUserModal, setShowAddUserModal] = useState(false);


  const stats = {
    pendingTutors: tutors.filter(t => t.tutor_approval_status === 'pending').length,
    approvedTutors: tutors.filter(t => t.tutor_approval_status === 'approved').length,
    totalTutors: tutors.length,
    totalUsers: users.length,
    totalQuizzes: quizzes.length,
    totalResources: resources.length,
    activeNotifications: notifications.filter(n => n.active).length
  };

  // Prepare chart data
  const userRoleData = [
    { label: "Students", value: users.filter(u => u.role === 'student').length, color: "#3B82F6" },
    { label: "Tutors", value: stats.totalTutors, color: "#10B981" },
    { label: "Parents", value: users.filter(u => u.role === 'parent').length, color: "#F59E0B" },
    { label: "Admins", value: users.filter(u => u.role === 'admin').length, color: "#EF4444" }
  ];

  const tutorStatusData = [
    { label: "Approved", value: stats.approvedTutors, color: "#10B981" },
    { label: "Pending", value: stats.pendingTutors, color: "#F59E0B" },
    { label: "Rejected", value: tutors.filter(t => t.tutor_approval_status === 'rejected').length, color: "#EF4444" }
  ];

  const fetchData = useCallback(async () => {
    try {
      const adminToken = localStorage.getItem('adminToken');
      console.log('AdminToken from localStorage:', adminToken ? 'Present' : 'Missing');
      
      if (!adminToken) {
        console.error('No admin token found');
        alert('Please login as admin first');
        navigate('/admin-login');
        return;
      }
      
      const headers = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${adminToken}`
      };

      console.log('Fetching tutors with headers:', headers);
      const tutorsRes = await fetch('http://localhost:8000/api/admin/tutors/', { headers });
      console.log('Tutors response status:', tutorsRes.status);
      
      if (tutorsRes.ok) {
        const tutorData = await tutorsRes.json();
        console.log('Tutors data received:', tutorData.length);
        setTutors(tutorData);
      } else {
        const errorText = await tutorsRes.text();
        console.error('Tutors API error:', errorText);
        alert('Error fetching tutor data. Please check the backend logs.');
      }
      
      const usersRes = await fetch('http://localhost:8000/api/admin/users/', { headers });
      if (usersRes.ok) {
        const userData = await usersRes.json();
        setUsers(userData);
      } else {
        console.error('Users API error:', await usersRes.text());
      }

      const notificationsRes = await fetch('http://localhost:8000/api/admin/notifications/', { headers });
      if (notificationsRes.ok) {
        const notificationData = await notificationsRes.json();
        setNotifications(notificationData);
      } else {
        console.error('Notifications API error:', await notificationsRes.text());
        setNotifications([]);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      alert('Network error while fetching data. Please check your connection.');
    }
  }, [navigate]);

  useEffect(() => {
    const adminToken = localStorage.getItem('adminToken');
    if (!adminToken) {
      navigate('/admin-login');
    } else {
      fetchData();
      const interval = setInterval(fetchData, 2000);
      return () => clearInterval(interval);
    }
  }, [navigate, fetchData]);

  useEffect(() => {
    if (activeTab === 'resources') {
      fetchResources();
      fetchQuizzes();
    }
  }, [activeTab, darkMode]);

  useEffect(() => {
    if (activeTab === 'overview') {
      const interval = setInterval(() => {
        setLiveData(prev => ({
          userActivity: [...prev.userActivity.slice(1), Math.floor(Math.random() * 40) + 10],
          quizActivity: [...prev.quizActivity.slice(1), Math.floor(Math.random() * 25) + 5]
        }));
      }, 2000);
      return () => clearInterval(interval);
    }
  }, [activeTab]);



  const handleTutorVerification = async (tutorId, approved) => {
    try {
      const adminToken = localStorage.getItem('adminToken');
      const endpoint = `http://localhost:8000/api/admin/tutors/verify/${tutorId}/`;
      
      const response = await fetch(endpoint, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify({ action: approved ? 'approve' : 'reject' })
      });
      
      if (response.ok) {
        alert(approved ? 'Tutor approved successfully!' : 'Tutor rejected.');
        fetchData();
      }
    } catch (error) {
      alert('Error: ' + error.message);
    }
  };

  const handleEditUser = async (userId, updatedData) => {
    try {
      const adminToken = localStorage.getItem('adminToken');
      const response = await fetch(`http://localhost:8000/api/admin/users/${userId}/`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify(updatedData)
      });
      if (response.ok) {
        alert('User updated successfully!');
        fetchData();
      }
    } catch (error) {
      alert('Error updating user: ' + error.message);
    }
  };

  const handleDeleteUser = async (userId) => {
  if (!window.confirm("Are you sure you want to delete this user?")) return;

  const adminToken = localStorage.getItem("adminToken");

  if (!adminToken) {
    alert("Admin authentication required.");
    return;
  }

  try {
    const response = await fetch(
      `http://localhost:8000/api/admin/users/${userId}/`,
      {
        method: "DELETE",
        headers: {
          "Authorization": `Bearer ${adminToken}`,
          "Content-Type": "application/json",
        },
      }
    );

    if (response.ok) {
      const data = await response.json();
      alert(data.message || "User deleted successfully!");
      fetchData(); // refresh users list
      return;
    }

    // Handle permission & auth errors
    if (response.status === 401 || response.status === 403) {
      alert("You do not have permission to delete this user.");
      return;
    }

    // Try to read backend error
    let errorMsg = "Delete failed.";
    try {
      const error = await response.json();
      errorMsg = error.error || error.detail || errorMsg;
    } catch {}

    alert(errorMsg);

  } catch (error) {
    console.error("Delete error:", error);
    alert("Network error while deleting user.");
  }
};


  const handleAddUserModal = async (formData) => {
    try {
      const adminToken = localStorage.getItem('adminToken');
      const response = await fetch('http://localhost:8000/api/admin/users/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify(formData)
      });
      if (response.ok) {
        alert('User added successfully!');
        fetchData();
        setShowAddUserModal(false);
      } else {
        const errorText = await response.text();
        alert('Error adding user: ' + errorText);
      }
    } catch (error) {
      alert('Error adding user: ' + error.message);
    }
  };

  const handleFileUpload = async () => {
    if (!selectedFile) return;
    const formData = new FormData();
    formData.append('file', selectedFile);
    formData.append('title', selectedFile.name);

    try {
      const adminToken = localStorage.getItem('adminToken');
      const response = await fetch('http://localhost:8000/api/admin/resources/', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${adminToken}`
        },
        body: formData
      });
      
      if (response.ok) {
        alert('File uploaded successfully!');
        setSelectedFile(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
        fetchResources();
      } else {
        const error = await response.json();
        alert('Upload failed: ' + (error.error || 'Unknown error'));
      }
    } catch (error) {
      alert('Upload error: ' + error.message);
    }
  };

  const handleDeleteResource = async (resourceId) => {
    try {
      const adminToken = localStorage.getItem('adminToken');
      const response = await fetch(`http://localhost:8000/api/admin/resources/${resourceId}/`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${adminToken}`
        }
      });
      if (response.ok) {
        alert('Resource deleted!');
        fetchResources();
      }
    } catch (error) {
      alert('Delete error: ' + error.message);
    }
  };

  const handleDeleteQuiz = async (quizId) => {
    if (!window.confirm('Are you sure you want to delete this quiz?')) return;
    try {
      const response = await fetch(`http://localhost:8000/api/quiz/delete/${quizId}/`, {
        method: 'DELETE'
      });
      if (response.ok) {
        alert('Quiz deleted!');
        fetchQuizzes();
      } else {
        alert('Delete failed: Server error (status ' + response.status + ')');
      }
    } catch (error) {
      console.error('Delete error:', error);
      alert('Error deleting quiz: ' + error.message);
    }
  };

  const handleEditQuestion = async (questionId, updatedData) => {
    try {
      const response = await fetch(`http://localhost:8000/api/quiz/question/${questionId}/`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedData)
      });
      if (response.ok) {
        alert('Question updated!');
        fetchQuizzes();
        setEditingQuestion(null);
      }
    } catch (error) {
      alert('Update error: ' + error.message);
    }
  };

  const fetchResources = async () => {
    try {
      const adminToken = localStorage.getItem('adminToken');
      const response = await fetch('http://localhost:8000/api/admin/resources/', {
        headers: {
          'Authorization': `Bearer ${adminToken}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        setResources(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      console.error('Error fetching resources:', error);
      setResources([]);
    }
  };

  const fetchQuizzes = async () => {
    try {
      const response = await fetch('http://localhost:8000/api/quiz/list/');
      if (response.ok) {
        const data = await response.json();
        setQuizzes(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      console.error('Error fetching quizzes:', error);
      setQuizzes([]);
    }
  };

  const bgClass = darkMode ? 'bg-gray-900' : 'bg-gray-50';
  const cardClass = darkMode ? 'bg-gray-800 text-white' : 'bg-white text-gray-900';
  const textClass = darkMode ? 'text-gray-300' : 'text-gray-600';

  const adminSidebarItems = [
    { id: 'overview', label: 'Overview', icon: FaHome },
    { id: 'users', label: 'User Management', icon: FaUsers },
    { id: 'tutors', label: 'Tutor Verification', icon: FaUserCheck },
    { id: 'resources', label: 'Resources', icon: FaFileAlt },
    { id: 'notifications', label: 'Notifications', icon: FaBell }
  ];

  const getStatusBadge = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      approved: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className={`flex flex-col min-h-screen ${bgClass} transition-colors duration-300`}>
      <div className={`fixed left-0 top-0 h-full w-[284px] shadow-xl z-40 ${darkMode ? 'bg-gray-800' : 'bg-[#3CBBC7]'}`}>
        <div className="p-6">
          <h2 className={`text-2xl font-bold mb-8 ${darkMode ? 'text-gray-100' : 'text-white'}`}>Admin Panel</h2>
          <nav className="space-y-2">
            {adminSidebarItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition ${
                  activeTab === item.id
                    ? `${darkMode ? 'bg-gray-700 text-gray-100' : 'bg-white text-[#3CBBC7]'} font-semibold`
                    : `${darkMode ? 'text-gray-300 hover:bg-gray-700' : 'text-white hover:bg-white hover:bg-opacity-20'}`
                }`}
              >
                <item.icon className="w-5 h-5" />
                {item.label}
              </button>
            ))}
          </nav>
        </div>
        
        <div className="absolute bottom-6 left-6 right-6">
          <button
            onClick={() => {
              localStorage.removeItem('adminToken');
              navigate('/admin-login');
            }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition ${
              darkMode ? 'text-gray-300 hover:bg-gray-700' : 'text-white hover:bg-white hover:bg-opacity-20'
            }`}
          >
            <FaSignOutAlt className="w-5 h-5" />
            Logout
          </button>
        </div>
      </div>

      <div className={`ml-[284px] ${darkMode ? 'bg-gray-900' : 'bg-white'}`}>
        <main className="p-8">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className={`text-3xl font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>Admin Dashboard</h1>
              <p className={`${textClass} mt-2`}>Manage your e-learning platform</p>
            </div>
            <button
              onClick={() => setDarkMode(!darkMode)}
              className={`p-2 rounded-lg ${cardClass} border ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}
            >
              {darkMode ? <FaSun className="text-yellow-500" /> : <FaMoon className="text-gray-600" />}
            </button>
          </div>

          {activeTab === 'overview' && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                <div className={`${cardClass} p-6 rounded-xl shadow-lg border ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className={`${textClass} text-sm font-medium`}>Total Users</p>
                      <p className="text-3xl font-bold mt-2">{stats.totalUsers}</p>
                    </div>
                    <FaUsers className="text-4xl text-blue-500 opacity-20" />
                  </div>
                </div>
                <div className={`${cardClass} p-6 rounded-xl shadow-lg border ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className={`${textClass} text-sm font-medium`}>Total Tutors</p>
                      <p className="text-3xl font-bold mt-2">{stats.totalTutors}</p>
                    </div>
                    <FaChalkboardTeacher className="text-4xl text-green-500 opacity-20" />
                  </div>
                </div>
                <div className={`${cardClass} p-6 rounded-xl shadow-lg border ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className={`${textClass} text-sm font-medium`}>Total Quizzes</p>
                      <p className="text-3xl font-bold mt-2">{stats.totalQuizzes}</p>
                    </div>
                    <FaFileAlt className="text-4xl text-purple-500 opacity-20" />
                  </div>
                </div>
                <div className={`${cardClass} p-6 rounded-xl shadow-lg border ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className={`${textClass} text-sm font-medium`}>Resources</p>
                      <p className="text-3xl font-bold mt-2">{stats.totalResources}</p>
                    </div>
                    <FaUpload className="text-4xl text-orange-500 opacity-20" />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className={`${cardClass} p-6 rounded-xl shadow-lg border ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                  <h3 className="text-lg font-bold mb-6">Tutor Approval Progress</h3>
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between mb-2">
                        <span className="text-sm font-medium">Approved Tutors</span>
                        <span className="text-sm">{tutors.filter(t => t.tutor_approval_status === 'approved').length}/{stats.totalTutors}</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div className="bg-green-500 h-2 rounded-full" style={{width: `${stats.totalTutors > 0 ? (tutors.filter(t => t.tutor_approval_status === 'approved').length / stats.totalTutors) * 100 : 0}%`}}></div>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between mb-2">
                        <span className="text-sm font-medium">Pending Approval</span>
                        <span className="text-sm">{stats.pendingTutors}/{stats.totalTutors}</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div className="bg-yellow-500 h-2 rounded-full" style={{width: `${stats.totalTutors > 0 ? (stats.pendingTutors / stats.totalTutors) * 100 : 0}%`}}></div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className={`${cardClass} p-6 rounded-xl shadow-lg border ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                  <h3 className="text-lg font-bold mb-6">Live Activity Charts</h3>
                  <div className="space-y-4">
                    <LiveChart 
                      data={liveData.userActivity} 
                      color="#3B82F6" 
                      title="User Activity (Live)"
                    />
                    <LiveChart 
                      data={liveData.quizActivity} 
                      color="#10B981" 
                      title="Quiz Activity (Live)"
                    />
                  </div>
                </div>
              </div>
            </>
          )}

          {activeTab === 'users' && (
            <div className={`${cardClass} p-6 rounded-xl shadow-lg border ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold">User Management (FR-071)</h2>
                <button
                  onClick={() => setShowAddUserModal(true)}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2"
                >
                  <FaPlus className="w-4 h-4" />
                  Add User
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className={`${darkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium uppercase">Name</th>
                      <th className="px-6 py-3 text-left text-xs font-medium uppercase">Email</th>
                      <th className="px-6 py-3 text-left text-xs font-medium uppercase">Role</th>
                      <th className="px-6 py-3 text-left text-xs font-medium uppercase">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {users.map((user) => (
                      <tr key={user.id}>
                        <td className="px-6 py-4 font-medium">{user.first_name} {user.last_name}</td>
                        <td className="px-6 py-4">{user.email}</td>
                        <td className="px-6 py-4">{user.role || 'User'}</td>
                        <td className="px-6 py-4 flex gap-3">
                          <button onClick={() => handleEditUser(user.id, { first_name: prompt('First name:', user.first_name) || user.first_name })} className="text-blue-600 hover:text-blue-900"><FaEdit /></button>
                          <button onClick={() => handleDeleteUser(user.id)} className="text-red-600 hover:text-red-900"><FaTrash /></button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <AddUserModal
                isOpen={showAddUserModal}
                onClose={() => setShowAddUserModal(false)}
                onAdd={handleAddUserModal}
                darkMode={darkMode}
              />
            </div>
          )}

          {activeTab === 'tutors' && (
            <div className={`${cardClass} p-6 rounded-xl shadow-lg border ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
              <h2 className="text-xl font-bold mb-4">Tutor Verification</h2>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className={`${darkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium uppercase">Name</th>
                      <th className="px-6 py-3 text-left text-xs font-medium uppercase">Email</th>
                      <th className="px-6 py-3 text-left text-xs font-medium uppercase">Experience</th>
                      <th className="px-6 py-3 text-left text-xs font-medium uppercase">Status</th>
                      <th className="px-6 py-3 text-left text-xs font-medium uppercase">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {tutors.map((tutor) => (
                      <React.Fragment key={tutor.id}>
                        <tr>
                          <td className="px-6 py-4 font-medium">{tutor.first_name} {tutor.last_name}</td>
                          <td className="px-6 py-4">{tutor.email}</td>
                          <td className="px-6 py-4">{tutor.experience || tutor.teaching_experience || 'N/A'}</td>
                          <td className="px-6 py-4">
                            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusBadge(tutor.tutor_approval_status)}`}>
                              {tutor.tutor_approval_status}
                            </span>
                            {tutor.tutor_approval_status === 'pending' && (
                              <div className="flex flex-row gap-2 mt-2">
                                <div className="w-4 h-4 rounded-full bg-[#49BBBD] animate-bounce [animation-delay:.7s]"></div>
                                <div className="w-4 h-4 rounded-full bg-[#49BBBD] animate-bounce [animation-delay:.3s]"></div>
                                <div className="w-4 h-4 rounded-full bg-[#49BBBD] animate-bounce [animation-delay:.7s]"></div>
                              </div>
                            )}
                          </td>
                          <td className="px-6 py-4 flex gap-2">
                            <button 
                              onClick={() => setExpandedTutor(expandedTutor === tutor.id ? null : tutor.id)}
                              className="text-blue-600 hover:text-blue-900"
                            >
                              <FaEye />
                            </button>
                            {tutor.tutor_approval_status === 'pending' && (
                              <>
                                <button onClick={() => handleTutorVerification(tutor.id, true)} className="text-green-600 mr-2"><FaCheck /></button>
                                <button onClick={() => handleTutorVerification(tutor.id, false)} className="text-red-600"><FaTimes /></button>
                              </>
                            )}
                          </td>
                        </tr>
                        {expandedTutor === tutor.id && (
                          <tr>
                            <td colSpan="5" className="px-6 py-4 bg-gray-50">
                              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                <div>
                                  <h4 className="font-semibold text-gray-800 mb-3">Personal Information</h4>
                                  <div className="space-y-2 text-sm">
                                    <p><span className="font-medium">Phone:</span> {tutor.phone_number || tutor.phone || 'Not provided'}</p>
                                    <p><span className="font-medium">Subjects:</span> {tutor.subjects || 'Not specified'}</p>
                                  </div>
                                </div>
                                <div>
                                  <h4 className="font-semibold text-gray-800 mb-3">Professional Information</h4>
                                  <div className="space-y-2 text-sm">
                                    <p><span className="font-medium">Qualification:</span> {tutor.qualification || tutor.educational_background || tutor.qualifications || 'Not provided'}</p>
                                  </div>
                                </div>
                              </div>
                              {tutor.resume_file && (
                                <div className="mt-4">
                                  <h4 className="font-semibold text-gray-800 mb-2">Resume</h4>
                                  <div className="flex gap-2">
                                    <button 
                                      onClick={() => {
                                        try {
                                          window.open(`http://localhost:8000${tutor.resume_file}`, '_blank');
                                        } catch (error) {
                                          console.error('Error opening resume:', error);
                                          alert('Error opening resume. Please try downloading instead.');
                                        }
                                      }}
                                      className="bg-blue-500 text-white px-3 py-1 rounded text-sm hover:bg-blue-600 transition"
                                    >
                                      <FaEye className="inline mr-1" /> Preview
                                    </button>
                                    <a 
                                      href={`http://localhost:8000${tutor.resume_file}`}
                                      download
                                      className="bg-green-500 text-white px-3 py-1 rounded text-sm hover:bg-green-600 transition inline-block"
                                      onClick={(e) => {
                                        if (!tutor.resume_file) {
                                          e.preventDefault();
                                          alert('Resume file not available');
                                        }
                                      }}
                                    >
                                      <FaDownload className="inline mr-1" /> Download
                                    </a>
                                  </div>
                                  <p className="text-xs text-gray-500 mt-2">
                                    File: {tutor.resume_file.split('/').pop() || 'Resume document'}
                                  </p>
                                </div>
                              )}
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}



          {activeTab === 'resources' && (
            <div className="space-y-6">
              <div className={`${cardClass} p-6 rounded-xl shadow-lg border ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                <h2 className="text-xl font-bold mb-4">Resource Repository (FR-073)</h2>
                <div className="mb-6 p-4 border-2 border-dashed rounded-lg">
                  <input 
                    ref={fileInputRef}
                    type="file" 
                    onChange={(e) => setSelectedFile(e.target.files[0])} 
                    className="mb-2" 
                    accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.jpg,.png" 
                  />
                  <button 
                    onClick={handleFileUpload} 
                    disabled={!selectedFile} 
                    className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
                  >
                    <FaUpload className="inline mr-2" /> Upload Material
                  </button>
                  {selectedFile && <p className="text-sm text-gray-600 mt-2">Selected: {selectedFile.name}</p>}
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className={`${darkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium uppercase">File Name</th>
                        <th className="px-6 py-3 text-left text-xs font-medium uppercase">Uploaded By</th>
                        <th className="px-6 py-3 text-left text-xs font-medium uppercase">Date</th>
                        <th className="px-6 py-3 text-left text-xs font-medium uppercase">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {resources.length > 0 ? resources.map((resource) => (
                        <tr key={resource.id}>
                          <td className="px-6 py-4 font-medium">{resource.title}</td>
                          <td className="px-6 py-4">{resource.uploaded_by_first_name || 'Admin'}</td>
                          <td className="px-6 py-4">{new Date(resource.uploaded_at).toLocaleDateString()}</td>
                          <td className="px-6 py-4">
                            <a href={resource.file} target="_blank" rel="noopener noreferrer" className="text-blue-600 mr-4"><FaDownload /></a>
                            <button onClick={() => handleDeleteResource(resource.id)} className="text-red-600"><FaTrash /></button>
                          </td>
                        </tr>
                      )) : (
                        <tr><td colSpan="4" className="px-6 py-4 text-center text-gray-500">No resources uploaded</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
              
              <div className={`${cardClass} p-6 rounded-xl shadow-lg border ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                <h2 className="text-xl font-bold mb-4">Recent Quizzes</h2>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className={`${darkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium uppercase">Subject</th>
                        <th className="px-6 py-3 text-left text-xs font-medium uppercase">Creator</th>
                        <th className="px-6 py-3 text-left text-xs font-medium uppercase">Questions</th>
                        <th className="px-6 py-3 text-left text-xs font-medium uppercase">Timer</th>
                        <th className="px-6 py-3 text-left text-xs font-medium uppercase">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {quizzes.length > 0 ? quizzes.map((quiz) => (
                        <tr key={quiz.quiz_id}>
                          <td className="px-6 py-4 font-medium">{quiz.subject}</td>
                          <td className="px-6 py-4">{quiz.creator_name}</td>
                          <td className="px-6 py-4">{quiz.questions?.length || 0}</td>
                          <td className="px-6 py-4">{quiz.timer_minutes} mins</td>
                          <td className="px-6 py-4">
                            <div className="flex gap-2">
                              <button onClick={() => { setSelectedQuiz(quiz); setShowQuizModal(true); }} className="text-blue-600 hover:text-blue-900" title="View/Edit Quiz">
                                <FaEye />
                              </button>
                              <button onClick={() => handleDeleteQuiz(quiz.quiz_id)} className="text-red-600 hover:text-red-900" title="Delete Quiz">
                                <FaTrash />
                              </button>
                            </div>
                          </td>
                        </tr>
                      )) : (
                        <tr><td colSpan="5" className="px-6 py-4 text-center text-gray-500">No quizzes found</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="space-y-6">
              {/* Create Notification Form */}
              <div className={`${cardClass} p-6 rounded-xl shadow-lg border ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                <h2 className="text-xl font-bold mb-4">Create Notification</h2>
                <NotificationForm darkMode={darkMode} textClass={textClass} />
              </div>
              
              {/* Existing Notifications */}
              <div className={`${cardClass} p-6 rounded-xl shadow-lg border ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                <h2 className="text-xl font-bold mb-4">Recent Notifications</h2>
                <div className="space-y-4">
                  {notifications.map((notification) => (
                    <div key={notification.id} className={`p-4 rounded-lg border ${darkMode ? 'border-gray-700 bg-gray-700' : 'border-gray-200 bg-gray-50'}`}>
                      <p className="font-medium">{notification.message}</p>
                      <p className={`text-sm ${textClass} mt-1`}>{notification.date}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Quiz Preview/Edit Modal */}
          {showQuizModal && selectedQuiz && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
              <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold text-gray-800">Quiz: {selectedQuiz.subject}</h2>
                  <button onClick={() => setShowQuizModal(false)} className="text-gray-400 hover:text-gray-700 text-2xl">×</button>
                </div>
                
                <div className="mb-6">
                  <p className="text-gray-600">Creator: {selectedQuiz.creator_name}</p>
                  <p className="text-gray-600">Timer: {selectedQuiz.timer_minutes} minutes</p>
                  <p className="text-gray-600">Questions: {selectedQuiz.questions?.length || 0}</p>
                </div>

                <div className="space-y-6">
                  {selectedQuiz.questions?.map((question, index) => (
                    <div key={question.question_id} className="border rounded-lg p-4">
                      <div className="flex justify-between items-start mb-3">
                        <h4 className="font-semibold text-lg">Question {index + 1}</h4>
                        <button onClick={() => setEditingQuestion(editingQuestion === question.question_id ? null : question.question_id)} className="text-blue-600"><FaEdit /></button>
                      </div>
                      
                      {editingQuestion === question.question_id ? (
                        <div className="space-y-3">
                          <textarea
                            defaultValue={question.question_text}
                            className="w-full p-2 border rounded"
                            rows={3}
                            id={`question-${question.question_id}`}
                          />
                          <div className="space-y-2">
                            {question.answers?.map((answer, ansIndex) => (
                              <input
                                key={ansIndex}
                                defaultValue={answer}
                                className="w-full p-2 border rounded"
                                placeholder={`Answer ${ansIndex + 1}`}
                                id={`answer-${question.question_id}-${ansIndex}`}
                              />
                            ))}
                          </div>
                          <div className="flex gap-2">
                            <button
                              onClick={() => {
                                const questionText = document.getElementById(`question-${question.question_id}`).value;
                                const answers = question.answers?.map((_, i) => 
                                  document.getElementById(`answer-${question.question_id}-${i}`).value
                                );
                                handleEditQuestion(question.question_id, {
                                  question_text: questionText,
                                  answers: answers
                                });
                              }}
                              className="bg-green-500 text-white px-4 py-2 rounded"
                            >
                              Save
                            </button>
                            <button onClick={() => setEditingQuestion(null)} className="bg-gray-500 text-white px-4 py-2 rounded">Cancel</button>
                          </div>
                        </div>
                      ) : (
                        <div>
                          <p className="text-gray-800 mb-3">{question.question_text}</p>
                          <div className="space-y-1">
                            {question.answers?.map((answer, ansIndex) => (
                              <p key={ansIndex} className="text-gray-600 ml-4">• {answer}</p>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                <div className="flex justify-end mt-6">
                  <button onClick={() => setShowQuizModal(false)} className="bg-gray-500 text-white px-6 py-2 rounded">Close</button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;

