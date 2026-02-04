import React from "react";
import { useNavigate } from 'react-router-dom';
import { IoMdNotificationsOutline } from "react-icons/io";
import { FaUserCircle } from "react-icons/fa";
import { IoIosArrowDown } from "react-icons/io";
import { MdVideocam } from "react-icons/md";


const Navbar = () => {
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = React.useState(false);
  const [userProfile, setUserProfile] = React.useState(null);
  const [notifications, setNotifications] = React.useState([]);
  const [showNotifications, setShowNotifications] = React.useState(false);
  const [liveSessions, setLiveSessions] = React.useState([]);


  React.useEffect(() => {
    fetchUserProfile();
    fetchLiveSessions();
    const interval = setInterval(fetchLiveSessions, 10000); // Check every 10 seconds
    return () => clearInterval(interval);
  }, []);

  const fetchUserProfile = async () => {
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      if (!token) return;
      
      const response = await fetch('http://localhost:8000/api/accounts/profile/', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setUserProfile(data);
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    }
  };
{/*Notifcation for live session*/}
  const fetchLiveSessions = async () => {
    try {
      const response = await fetch('http://localhost:8000/api/live-sessions/');
      if (response.ok) {
        const data = await response.json();
        setLiveSessions(data);
        
        const newNotifications = data.map(session => ({
          id: session.id,
          title: 'Your Request is Accepted Here is the Live Session',
          message: `${session.title} - ${session.course}`,
          time: new Date(session.start_time).toLocaleString(),
          sessionData: session
        }));
        setNotifications(newNotifications);
      }
    } catch (error) {
      console.error('Error fetching live sessions:', error);
    }
  };

  
  const handleProfileClick = () => {
    setDropdownOpen((prev) => !prev);
  };

  return (
    <nav className="bg-white px-6 py-3 flex items-center justify-between shadow-xl rounded-2xl mx-4 my-2">
      <div className="flex items-center gap-3">
      </div> 
      <h1 className="text-[#0A7CFF] font-semibold text-xl tracking-wide hidden">
        Material Repository
      </h1>
      <div className="flex items-center gap-7">
        <div className="relative">
          <IoMdNotificationsOutline 
            className="w-6 h-6 text-gray-700 cursor-pointer hover:text-[#0A7CFF] transition duration-200" 
            onClick={() => setShowNotifications(!showNotifications)}
          />
          {notifications.length > 0 && (
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center animate-pulse border-2 border-white shadow-lg">
              {notifications.length}
            </span>
          )}
            {showNotifications && (
                        <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-gray-200 z-50">
                          <div className="p-4 border-b border-gray-100">
                            <h3 className="font-bold text-gray-800">Tutor Responses</h3>
                          </div>
                          <div className="max-h-64 overflow-y-auto">
                            {notifications.length > 0 ? notifications.map((notification) => (
                              <div key={notification.id} className="p-4 border-b border-gray-50 hover:bg-gray-50 cursor-pointer"
                                   onClick={() => {
                                     const acceptedRequests = JSON.parse(localStorage.getItem('acceptedRequests') || '[]');
                                     const request = acceptedRequests.find(req => req.id === notification.id);
                                     
                                     if (request && request.tutorType === 'physical' && request.googleMapLink) {
                                       window.open(request.googleMapLink, '_blank');
                                     } else {
                                       if (notification.sessionData) {
                                         localStorage.setItem('selectedSession', JSON.stringify(notification.sessionData));
                                       }
                                       navigate('/online-sessions');
                                     }
                                     setShowNotifications(false);
                                   }}>
                                <div className="flex items-start">
                                  <FaCheckCircle className="w-5 h-5 text-green-500 mr-3 mt-1" />
                                  <div className="flex-1">
                                    <p className="font-semibold text-sm text-gray-800">{notification.title}</p>
                                    <p className="text-xs text-gray-600 mt-1">{notification.message}</p>
                                    <p className="text-xs text-gray-400 mt-1">{notification.time}</p>
                                    {notification.meetingUrl && (
                                      <p className="text-xs text-blue-500 mt-1">Click to join session</p>
                                    )}
                                    {!notification.meetingUrl && (
                                      <p className="text-xs text-blue-500 mt-1">Click to view location</p>
                                    )}
                                  </div>
                                </div>
                              </div>
                            )) : (
                              <div className="p-4 text-center text-gray-500">
                                No responses yet
                              </div>
                            )}
                          </div>
                        </div>
                      )}
          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-gray-200 z-50">
              <div className="p-4 border-b border-gray-100">
                <h3 className="font-bold text-gray-800"> Notifications</h3>
              </div>
              <div className="max-h-64 overflow-y-auto">
                {notifications.length > 0 ? notifications.map((notification) => (
                  <div key={notification.id} className="p-4 border-b border-gray-50 hover:bg-gray-50 cursor-pointer"
                       onClick={() => {
                         localStorage.setItem('selectedSession', JSON.stringify(notification.sessionData));
                         navigate('/online-sessions');
                         setShowNotifications(false);
                       }}>
                    <div className="flex items-start">
                      <MdVideocam className="w-5 h-5 text-[#49BBBD] mr-3 mt-1" />
                      <div className="flex-1">
                        <p className="font-semibold text-sm text-gray-800">{notification.title}</p>
                        <p className="text-xs text-gray-600 mt-1">{notification.message}</p>
                        <p className="text-xs text-gray-400 mt-1">{notification.time}</p>
                      </div>
                    </div>
                  </div>
                )) : (
                  <div className="p-4 text-center text-gray-500">
                    No Notifications
                  </div>
                )}
              </div>
            </div>
          )}
        </div>


{/*each user profile in their role*/}
        <div className="flex items-center gap-5 cursor-pointer relative">
          <FaUserCircle
            className="w-7 h-7 text-gray-700"
            onClick={handleProfileClick}
          />
          {dropdownOpen && (
            <div className="absolute top-10 right-0 bg-white shadow-xl rounded-xl z-10 min-w-[280px] p-6 border border-gray-100">
              {userProfile ? (
                <div className="space-y-3">
                  <div className="text-center border-b pb-3">
                    <h3 className="font-bold text-gray-800">{userProfile.name || 'User'}</h3>
                    <p className="text-sm text-gray-500 capitalize">{userProfile.role}</p>
                  </div>
                  
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-500">Email:</span>
                      <span className="text-gray-800">{userProfile.email}</span>
                    </div>
                    
                    {userProfile.phone && (
                      <div className="flex justify-between">
                        <span className="text-gray-500">Phone:</span>
                        <span className="text-gray-800">{userProfile.phone}</span>
                      </div>
                    )}
                    
                    {userProfile.role === 'student' && (
                      <>
                        {userProfile.student_id && (
                          <div className="flex justify-between">
                            <span className="text-gray-500">Student ID:</span>
                            <span className="text-gray-800">{userProfile.student_id}</span>
                          </div>
                        )}
                        {userProfile.grade_level && (
                          <div className="flex justify-between">
                            <span className="text-gray-500">Grade:</span>
                            <span className="text-gray-800">{userProfile.grade_level}</span>
                          </div>
                        )}
                        {userProfile.stream && (
                          <div className="flex justify-between">
                            <span className="text-gray-500">Stream:</span>
                            <span className="text-gray-800">{userProfile.stream}</span>
                          </div>
                        )}
                      </>
                    )}
                    
                    {userProfile.role === 'tutor' && (
                      <>
                        {userProfile.qualification && (
                          <div className="flex justify-between">
                            <span className="text-gray-500">Qualification:</span>
                            <span className="text-gray-800">{userProfile.qualification}</span>
                          </div>
                        )}
                        {userProfile.verified !== undefined && (
                          <div className="flex justify-between">
                            <span className="text-gray-500">Status:</span>
                            <span className={`${userProfile.verified ? 'text-green-600' : 'text-orange-600'}`}>
                              {userProfile.verified ? 'Verified' : 'Pending'}
                            </span>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>
              ) : (
                <div className="text-gray-700 text-center">
                  Loading profile...
                </div>
              )}
            </div>
          )}
          <span className="text-gray-700 font-medium"></span>
          <IoIosArrowDown className="w-4 h-4 text-gray-600" />
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
