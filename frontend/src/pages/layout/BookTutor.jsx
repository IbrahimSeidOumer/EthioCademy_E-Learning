import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  IoIosArrowBack,
  IoIosSearch,
  IoMdNotificationsOutline
} from 'react-icons/io';
import {
  FaRegStar,
  FaStar,
  FaCheckCircle,
  FaCalendarAlt
} from 'react-icons/fa';

import Sidebar from '../Components/Sidebar';
import Navbar from '../Components/Navbar';

/* -------------------- Reusable Components -------------------- */

const FormInput = ({ label, name, value, onChange, placeholder }) => (
  <div className="flex flex-col mb-4">
    <label className="text-sm font-medium text-gray-700 mb-1">{label}</label>
    <input
      type="text"
      name={name}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      className="p-3 border rounded-lg focus:ring-2 focus:ring-[#49BBBD]"
    />
  </div>
);

const TutorDetailRow = ({ label, value }) => (
  <div className="flex justify-between text-sm mb-2">
    <span className="text-gray-500">{label}</span>
    <span className="font-medium">{value}</span>
  </div>
);

/* -------------------- Main Component -------------------- */

const BookTutorPage = () => {
  const navigate = useNavigate();

  const [studentProfile, setStudentProfile] = useState(null);
  const [selectedTutor, setSelectedTutor] = useState(null);
  const [availableTutors, setAvailableTutors] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [tutorType, setTutorType] = useState('physical');
  const [userRole, setUserRole] = useState(null);

  const [formData, setFormData] = useState({
    startDate: '',
    startTime: '',
    duration: '',
    googleMapLink: ''
  });

  /* -------------------- Load Student & Tutor -------------------- */

  useEffect(() => {
    const tutor = localStorage.getItem('selectedTutor');
    const role = localStorage.getItem('role');

    console.log('BookTutor - Current user role from localStorage:', role);
    setUserRole(role);

    // Check if user is a student - if not, redirect to appropriate page
    if (role && role !== 'student') {
      alert(`You are logged in as ${role}. Only students can book tutors. Redirecting to appropriate page.`);
      if (role === 'tutor') {
        navigate('/instruct');
      } else {
        navigate('/login');
      }
      return;
    }

    // Also check if user is not logged in at all
    if (!role) {
      alert('Please login to book tutors.');
      navigate('/login');
      return;
    }

    if (tutor) setSelectedTutor(JSON.parse(tutor));

    fetchStudentProfile();
    fetchTutors();
  }, [navigate]);

  const fetchStudentProfile = async () => {
    try {
      const token = localStorage.getItem('access');
      const storedRole = localStorage.getItem('role');

      console.log('Fetching profile - Token exists:', !!token, 'Stored role:', storedRole);

      if (!token) return;

      const response = await fetch('http://localhost:8000/api/users/profile/', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      console.log('Profile response status:', response.status);

      if (response.ok) {
        const data = await response.json();
        console.log('Profile data received:', data);

        const profileData = {
          id: data.id,
          first_name: data.first_name || '',
          last_name: data.last_name || '',
          email: data.email || '',
          grade_level: data.student_profile?.grade || data.grade_level || 'Not specified',
          role: data.role
        };

        console.log('Setting profile data:', profileData);
        setStudentProfile(profileData);
        // Store in localStorage for persistence
        localStorage.setItem('studentProfile', JSON.stringify(profileData));
      } else {
        console.error('Profile fetch failed:', response.status);
      }
    } catch (error) {
      console.error('Error fetching student profile:', error);
      // Fallback to localStorage if available
      const profile = localStorage.getItem('studentProfile');
      if (profile) setStudentProfile(JSON.parse(profile));
    }
  };

  const fetchTutors = async () => {
    try {
      const res = await fetch('http://localhost:8000/api/users/all-tutors/');
      if (res.ok) {
        const data = await res.json();
        setAvailableTutors(data.filter(t => t.tutor_approval_status === 'approved'));
      } else {
        console.error('Failed to fetch tutors:', res.status);
      }
    } catch (err) {
      console.error('Error fetching tutors:', err);
    }
  };

  /* -------------------- Handlers -------------------- */

  const handleInputChange = e => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleTutorSelect = tutor => {
    setSelectedTutor(tutor);
    localStorage.setItem('selectedTutor', JSON.stringify(tutor));
    setShowSearchResults(false);
    setSearchQuery('');
  };

  const handleSubmit = async () => {
    if (!formData.startDate || !formData.startTime || !formData.duration) {
      alert('Please complete all booking details (date, time, and duration)');
      return;
    }

    try {
      const token = localStorage.getItem('access');
      const userRole = localStorage.getItem('role');

      console.log('Booking attempt - Token:', !!token, 'Role:', userRole);

      if (!token) {
        alert('Please login first');
        return;
      }

      if (!selectedTutor || !selectedTutor.id) {
        alert('Please select a tutor first');
        return;
      }

      if (selectedTutor.tutor_approval_status !== 'approved') {
        alert('This tutor is not approved yet. Please select an approved tutor.');
        return;
      }

      if (userRole !== 'student') {
        alert(`You are logged in as ${userRole}. Only students can book tutors. Please login as a student to book sessions.`);
        navigate('/login');
        return;
      }

      // Combine date and time into proper datetime format
      const dateTimeString = `${formData.startDate}T${formData.startTime}`;
      const startDateTime = new Date(dateTimeString);
      if (isNaN(startDateTime.getTime())) {
        alert('Please enter a valid date and time');
        return;
      }

      // Validate that the date is not in the past
      const now = new Date();
      if (startDateTime <= now) {
        alert('Please select a future date and time for the session');
        return;
      }

      console.log('Booking request data:', {
        tutor: selectedTutor.id,
        subject: subject,
        grade_level: studentProfile.grade_level,
        session_type: tutorType,
        start_date: startDateTime.toISOString(),
        duration: formData.duration,
        location: tutorType === 'physical' ? formData.googleMapLink : null
      });

    // Use the subject from the tutor profile or default to general tutoring
    let subject = 'General Tutoring';
    if (selectedTutor.subjects) {
      subject = selectedTutor.subjects;
    } else if (selectedTutor.qualifications) {
      subject = selectedTutor.qualifications;
    } else if (selectedTutor.qualification) {
      subject = selectedTutor.qualification;
    }

    const bookingPayload = {
      tutor: selectedTutor.id,
      subject: subject,
      grade_level: studentProfile.grade_level,
      session_type: tutorType,
      start_date: startDateTime.toISOString(),
      duration: formData.duration,
      location: tutorType === 'physical' ? formData.googleMapLink : null
    };

      console.log('Sending booking request to:', 'http://localhost:8000/api/users/booking-requests/');
      console.log('Request payload:', bookingPayload);
      console.log('Auth token present:', !!token);

      const response = await fetch('http://localhost:8000/api/users/booking-requests/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(bookingPayload)
      });

      console.log('Response status:', response.status);
      console.log('Response headers:', Object.fromEntries(response.headers.entries()));

      if (response.ok) {
        const result = await response.json();
        console.log('Booking request successful:', result);
        alert('Booking request sent successfully! The tutor will review your request.');
        setFormData({ startDate: '', startTime: '', duration: '', googleMapLink: '' });
      } else {
        let errorMessage = 'Unknown error';
        try {
          const errorText = await response.text();
          console.error('Raw error response:', errorText);
          const error = JSON.parse(errorText);
          errorMessage = error.error || JSON.stringify(error);
        } catch (e) {
          errorMessage = `HTTP ${response.status}: ${response.statusText}`;
        }
        console.error('Booking request failed:', response.status, errorMessage);
        alert('Error sending booking request: ' + errorMessage);
      }
    } catch (error) {
      console.error('Network error details:', {
        name: error.name,
        message: error.message,
        stack: error.stack
      });

      // Try to test basic connectivity
      try {
        const testResponse = await fetch('http://localhost:8000/api/users/profile/', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (testResponse.ok) {
          alert('Backend is reachable, but booking request failed. Check console for details.');
        } else {
          alert('Backend connection issue. Please ensure backend server is running.');
        }
      } catch (connectError) {
        alert('Cannot connect to backend server. Please ensure Django server is running on port 8000.');
      }
    }
  };

  const filteredTutors = availableTutors.filter(t =>
    `${t.first_name} ${t.last_name}`.toLowerCase().includes(searchQuery.toLowerCase())
  );

  /* -------------------- Tutor Data -------------------- */

  const tutorData = selectedTutor ? {
    name: `${selectedTutor.first_name} ${selectedTutor.last_name}`,
    experience: selectedTutor.experience || 'Experienced',
    qualification: selectedTutor.qualification || selectedTutor.qualifications || 'Qualified Tutor',
    rating: selectedTutor.rating || 4.5,
    subjects: selectedTutor.subjects || selectedTutor.qualifications || 'General Tutoring'
  } : null;

  const renderStars = rating =>
    [...Array(5)].map((_, i) =>
      i < rating ? (
        <FaStar key={i} className="text-yellow-400" />
      ) : (
        <FaRegStar key={i} className="text-gray-300" />
      )
    );

  /* -------------------- UI -------------------- */

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar />
      <div className="ml-[284px] w-full">
        <Navbar />

        <div className="p-8">
          {/* Header */}
          <div className="flex justify-between mb-6">
            <h2 className="text-2xl font-bold text-[#0A7CFF]">
              Book Tutor Session
            </h2>
            <IoMdNotificationsOutline className="w-6 h-6 text-gray-700" />
          </div>

          {/* Search */}
          <div className="flex items-center mb-6">
            <IoIosArrowBack
              onClick={() => navigate('/student')}
              className="cursor-pointer mr-4"
            />
            <div className="relative w-full max-w-lg">
              <input
                value={searchQuery}
                onChange={e => {
                  setSearchQuery(e.target.value);
                  setShowSearchResults(true);
                }}
                placeholder="Search tutor"
                className="w-full p-3 border rounded-full"
              />

              {showSearchResults && (
                <div className="absolute bg-white w-full shadow rounded mt-1">
                  {filteredTutors.map(tutor => (
                    <div
                      key={tutor.id}
                      onClick={() => handleTutorSelect(tutor)}
                      className="p-3 hover:bg-gray-100 cursor-pointer"
                    >
                      {tutor.first_name} {tutor.last_name}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Student Info */}
          <div className="bg-white p-6 rounded-lg shadow mb-6">
            <h4 className="font-semibold mb-4">Student Information</h4>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-500">Name</p>
                <p className="font-medium">
                  {studentProfile?.first_name} {studentProfile?.last_name}
                </p>
              </div>
              <div>
                <p className="text-gray-500">Email</p>
                <p className="font-medium">{studentProfile?.email}</p>
              </div>
              <div>
                <p className="text-gray-500">Grade Level</p>
                <p className="font-medium">{studentProfile?.grade_level}</p>
              </div>
              <div>
                <p className="text-gray-500">Requested Subject</p>
                <p className="font-medium">{tutorData?.subjects}</p>
              </div>
            </div>
          </div>

          {/* Booking Form */}
          <div className="grid grid-cols-12 gap-6">
            <div className="col-span-8 bg-white p-6 rounded-lg shadow">
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Start Date *</label>
                  <input
                    type="date"
                    name="startDate"
                    value={formData.startDate}
                    onChange={handleInputChange}
                    className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-[#49BBBD]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Start Time *</label>
                  <input
                    type="time"
                    name="startTime"
                    value={formData.startTime}
                    onChange={handleInputChange}
                    className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-[#49BBBD]"
                    required
                  />
                </div>
              </div>

              <FormInput
                label="Duration"
                name="duration"
                value={formData.duration}
                onChange={handleInputChange}
                placeholder="e.g. 2 hours"
              />

              <div className="mb-4">
                <label className="font-medium">Session Type</label>
                <div className="flex space-x-6 mt-2">
                  {['physical', 'online'].map(type => (
                    <label key={type} className="flex items-center">
                      <input
                        type="radio"
                        value={type}
                        checked={tutorType === type}
                        onChange={e => setTutorType(e.target.value)}
                        className="mr-2"
                      />
                      {type}
                    </label>
                  ))}
                </div>
              </div>

              {tutorType === 'physical' && (
                <FormInput
                  label="Meeting Location (Google Maps)"
                  name="googleMapLink"
                  value={formData.googleMapLink}
                  onChange={handleInputChange}
                />
              )}

              <button
                onClick={handleSubmit}
                className="mt-6 bg-[#49BBBD] text-white px-6 py-3 rounded-lg"
              >
                Submit Booking
              </button>
            </div>

            {/* Tutor Profile */}
            <div className="col-span-4 bg-white p-6 rounded-lg shadow">
              <h4 className="font-bold mb-4">Selected Tutor</h4>
              {tutorData && (
                <>
                  <p className="font-semibold flex items-center">
                    {tutorData.name}
                    <FaCheckCircle className="ml-2 text-[#49BBBD]" />
                  </p>
                  <div className="mt-4">
                    <TutorDetailRow label="Experience" value={tutorData.experience} />
                    <TutorDetailRow label="Qualification" value={tutorData.qualification} />
                  </div>
                  <div className="flex mt-4">{renderStars(tutorData.rating)}</div>
                </>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default BookTutorPage;
