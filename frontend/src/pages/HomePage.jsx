import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaCalendarAlt, FaEnvelope, FaCheckCircle, FaBook, FaUserGraduate, FaChalkboardTeacher } from "react-icons/fa";
import { HiOutlineUser } from "react-icons/hi";
import { IoIosArrowDown } from "react-icons/io";
import heroImage from "../images/hero-section.png";
import aboutInstructor from "../images/instructors.jpg";
import aboutStudent from "../images/hero-section.png";
import classroomImage from "../images/croom.jpg";
import chemistryCourse from "../images/chemistry g9.png";
import ictCourse from "../images/78164.jpg";
import englishCourse from "../images/Tipstricks.png";
import logo from "../images/HEUC-removebg-preview.png";

import AboutUs from "./About";

const HomePage = () => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userRole, setUserRole] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('access_token') || localStorage.getItem('token');
    const role = localStorage.getItem('user_role');
    setIsLoggedIn(!!token);
    setUserRole(role || '');
  }, []);

  const toggleDropdown = () => {
    setIsDropdownOpen(!isDropdownOpen);
  };

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('token');
    localStorage.removeItem('user_role');
    setIsLoggedIn(false);
    setUserRole('');
    navigate('/home');
  };

  const handleProfileClick = () => {
    if (userRole === 'tutor') {
      navigate('/instruct');
    } else {
      navigate('/student');
    }
  };

  return (
    <div className="font-sans overflow-x-hidden">
      {/* ===== NAVBAR ===== */}
 <nav className="flex items-center justify-between px-6 py-3 bg-[#3CBBC7]">
  <div className=" w-35 h-35 flex items-center justify-between py-0.5 px-1">
    <img
      src={logo}
      alt="HEUC Logo"
      className="object-contain cursor-pointer"
      onClick={() => handleNavigation("/")}
    />
  </div>

  {/* Logo */}

  {/* Links */}
  <div className="hidden md:flex space-x-12 text-white font-medium">
    <Link to="/" className="hover:text-gray-200">Home</Link>
    <Link to="/login" className="hover:text-gray-200">Access Materials</Link>
    <a href="#contact" className="hover:text-gray-200">Contact Us</a>
    <Link to="/about" className="hover:text-gray-200">About Us</Link>
  </div>

  {/* Right Side Buttons */}
  <div className="flex items-center space-x-6">

    {isLoggedIn ? (
      <div className="relative">
        <button
          onClick={toggleDropdown}
          className="bg-white text-[#3CBBC7] font-semibold px-4 py-2 rounded-full hover:bg-gray-100 transition flex items-center gap-2"
        >
          {userRole === "tutor" ? (
            <FaChalkboardTeacher className="w-5 h-5" />
          ) : (
            <FaUserGraduate className="w-5 h-5" />
          )}

          <span>{userRole === "tutor" ? "Tutor" : "Student"}</span>
          <IoIosArrowDown className="w-4 h-4" />
        </button>

        {isDropdownOpen && (
          <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-20">
            <button
              onClick={() => {
                handleProfileClick();
                setIsDropdownOpen(false);
              }}
              className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
            >
              Go to Dashboard
            </button>
            <button
              onClick={() => {
                handleLogout();
                setIsDropdownOpen(false);
              }}
              className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100"
            >
              Logout
            </button>
          </div>
        )}
      </div>
    ) : (
      <>
        <Link
          to="/login"
          className="bg-white text-[#3CBBC7] font-semibold px-5 py-2 rounded-full hover:bg-gray-100 transition"
        >
          Login
        </Link>

        <div className="relative">
          <button
            onClick={toggleDropdown}
            className="bg-white/70 text-[#3CBBC7] font-semibold px-4 py-2 rounded-full hover:bg-white transition flex items-center gap-1"
          >
            Register as
            <IoIosArrowDown className="w-4 h-4" />
          </button>

          {isDropdownOpen && (
            <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-20">
              <Link
                to="/register?role=student"
                className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                onClick={() => setIsDropdownOpen(false)}
              >
                Student
              </Link>

              <Link
                to="/register?role=tutor"
                className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                onClick={() => setIsDropdownOpen(false)}
              >
                Tutor
              </Link>
            </div>
          )}
        </div>
      </>
    )}

  </div>
</nav>

           {/* ===== HERO SECTION ===== */}
      <section
        className="relative bg-[#3CBBC7] pb-24 pt-10 px-2 md:px-50 flex flex-col md:flex-row items-center justify-between"
        style={{
          borderBottomLeftRadius: "60px",
          borderBottomRightRadius: "60px",
        }}
      >
        {/* LEFT SIDE */}
        <div className="max-w-lg text-white space-y-5">
          <h1 className="text-5xl font-bold leading-tight">
            <span className="text-orange-400">Studying</span> Online is now <br />
            <span className="text-white font-semibold">much easier</span>
          </h1>

          <p className="text-base font-light">
            HEUC Hybrid E-learning and tutor app will make you succeed all your exams
          </p>

          <Link
            to="/register"
            className="inline-block bg-white text-[#3CBBC7] px-6 py-3 rounded-full font-semibold shadow hover:bg-gray-100"
          >
            Join for free
          </Link>
        </div>

        {/* RIGHT SIDE */}
        <div className="relative mt-10 md:mt-0 md:px-50">
          <img
            src={heroImage}
            alt="Student"
            className="w-[380px] md:w-[420px] lg:w-[460px] drop-shadow-xl rounded-lg"
          />

          {/* Overlay: Assisted Students */}
          <div className="absolute top-[10%] -left-[-18%] bg-white rounded-xl shadow-lg px-4 py-2 flex items-center space-x-3">
            <FaCalendarAlt className="text-[#3CBBC7] text-xl" />
            <p className="text-gray-700 font-medium text-sm">
              <span className="block font-bold text-base text-[#3CBBC7]">250k+</span>
              Assisted Student
            </p>
          </div>

          {/* Overlay: Congratulations */}
          <div className="absolute top-[25%] right-[13%] bg-white rounded-xl shadow-lg px-4 py-2 flex items-center space-x-5">
            <FaEnvelope className="text-orange-500 text-xl" />
            <div>
              <p className="text-gray-700 font-semibold text-sm">Congratulations!</p>
              <p className="text-gray-500 text-xs">Your admission completed</p>
            </div>
            <FaCheckCircle className="text-green-500 text-lg" />
          </div>

          {/* Overlay: Tutor Start */}
          <div className="absolute bottom-[10%] -left-[-3%] bg-white rounded-xl shadow-lg px-4 py-3 flex items-center space-x-3">
            <div className="bg-[#3CBBC7] rounded-full p-2 text-white">
              <HiOutlineUser className="w-5 h-5" />
            </div>
            <div>
              <p className="text-gray-800 font-semibold text-sm">Tutor Start</p>
              
              <p className="text-gray-500 text-xs">Today at 12.00 P</p>
              
            </div>
            <button className="bg-pink-500 text-white px-3 py-1 rounded-full text-xs font-semibold hover:bg-pink-600">
              Join Now
            </button>
          </div>
        </div>
      </section>

      {/* ===== HOW IT WORKS SECTION ===== */}
      <section className="bg-white py-20 text-center">
        <h2 className="text-3xl font-bold text-gray-800 mb-4">
          How <span className="text-[#3CBBC7]">it works</span>
        </h2>
        <p className="text-gray-600 max-w-2xl mx-auto mb-8">
          Our platform powerful online software suite that combines all the tools needed to run a successful school or office.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-7xl mx-auto px-10">
          <FeatureCard
            icon="📘"
            title="Accessible Materials"
            text="You can find whatever suits you in our material repo."
          />
          <FeatureCard
            icon="📅"
            title="Easy Scheduling & Attendance Tracking"
            text="Schedule tutors with your tests, preferences, and subjects."
          />
          <FeatureCard
            icon="🤖"
            title="AI Assistance"
            text="Automate your study progress with integrated AI chat bot."
          />
        </div>
      </section>

   {/* ABOUT US */}
      <section id="about" className="bg-[#F9FAFB] py-20 text-center">
        <h2 className="text-3xl font-bold text-[#3CBBC7] mb-2">About US?</h2>
        <p className="text-gray-600 max-w-2xl mx-auto mb-12">
          Our platform offers adaptive learning to create effective classes whether they run online like meetings, hybrid or physical; providing all needed solutions in one place.
        </p>
        <div className="flex flex-col md:flex-row items-center justify-center gap-8 px-8">
          
          <Link to="/register" className="hover:text-gray-200">
          <AboutCard image={aboutInstructor} title="FOR INSTRUCTORS" btn="Start Teaching" /></Link>
            <Link to="/register" className="hover:text-gray-200">

          <AboutCard image={aboutStudent} title="FOR STUDENTS" btn="Start Learning" />
            </Link>
        </div>
      </section>      

 {/* EVERYTHING SECTION */}
      <section className="bg-white py-20 flex flex-col md:flex-row items-center justify-between max-w-6xl mx-auto px-8 gap-10">
        <div className="max-w-md">
          <h2 className="text-3xl font-bold mb-4">
            Everything you can do in a physical classroom,<br />
            <span className="text-[#3CBBC7]">you can do with HEUC tutoring platform</span>
          </h2>
          <p className="text-gray-600 mb-4">
            E-learning management software helps instructors manage scheduling, attendance, payments and assignments. Students can access performance reports and communicate seamlessly.
          </p>
          <Link to="#" className="text-[#3CBBC7] font-semibold hover:underline">
            Learn More
          </Link>
        </div>
        <img src={classroomImage} alt="Classroom" className="rounded-xl shadow-lg w-full md:w-[450px]" />
      </section>

 {/* COURSES */}
      <section className="bg-white py-20 text-center">
        <h2 className="text-3xl font-bold mb-8">
          Explore Our free courses
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto px-8">
          <CourseCard image={chemistryCourse} title="Chemistry" students="125 Students" completedLessons={100} totalLessons={150} />
          <CourseCard image={ictCourse} title="ICT Essentials" students="110 Students" completedLessons={80} totalLessons={100} />
          <CourseCard image={englishCourse} title="English for Beginners" students="98 Students" completedLessons={70} totalLessons={100} />
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-[#1B1D3B] text-white py-12 px-8 text-center md:text-left">
        <div className="max-w-6xl mx-auto grid md:grid-cols-3 gap-10">
          <div>
            
            <p>Making learning enjoyable and accessible to everyone.</p>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Subscribe to get our Newsletter</h3>
            <div className="flex justify-center md:justify-start gap-2">
              <input
                type="email"
                placeholder="Enter your email"
                className="px-4 py-2 rounded-full text-gray-800 outline-none w-48"
              />
              <button className="bg-[#3CBBC7] px-5 py-2 rounded-full font-semibold hover:bg-[#35a8b5]">
                Subscribe
              </button>
            </div>
          </div>

          <div id="contact">
            <h3 className="font-semibold mb-2">Contact Us</h3>
            <p>+251 987 654 987</p>
          </div>
        </div>

        <hr className="border-gray-600 my-6" />
        <div className="text-sm text-gray-400 flex flex-col md:flex-row justify-between items-center max-w-6xl mx-auto">
          <p>© 2025 HEUC E-learning. All rights reserved.</p>
          <div className="flex space-x-3">
            <Link to="#">Privacy Policy</Link>
            <span>|</span>
            <Link to="#">Terms & Conditions</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

const FeatureCard = ({ icon, title, text }) => (
  <div className="bg-white rounded-2xl shadow-md p-10 hover:shadow-lg transition">
    <div className="flex justify-center mb-4 text-4xl">{icon}</div>
    <h3 className="text-xl font-semibold text-gray-800 mb-2">{title}</h3>
    <p className="text-gray-600 text-sm">{text}</p>
  </div>
 
);
const AboutCard = ({ image, title, btn }) => (
  <div className="relative rounded-xl overflow-hidden shadow-lg w-full md:w-[380px]">
    <img src={image} alt={title} className="object-cover w-full h-[250px]" />
    <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center text-white">
      <h3 className="text-xl font-semibold mb-3">{title}</h3>
      <button className="bg-[#3CBBC7] px-5 py-2 rounded-full font-semibold hover:bg-[#35a8b5]">
        {btn}
      </button>
    </div>
  </div>
);
const CourseCard = ({ image, title, students, completedLessons, totalLessons }) => (
  <div className="bg-white rounded-2xl shadow-md overflow-hidden hover:shadow-lg transition">
    <img src={image} alt={title} className="w-full h-[180px] object-cover" />
    <div className="p-4 text-left">
      <h3 className="font-semibold text-lg mb-1 flex items-center">
        <FaBook className="text-[#3CBBC7] mr-2" /> {title}
      </h3>
      <p className="text-gray-500 text-sm mb-2">{students}</p>
      <div className="w-full bg-gray-200 rounded-full h-2.5">
        <div
          className="bg-[#3CBBC7] h-2.5 rounded-full"
          style={{ width: `${(completedLessons / totalLessons) * 100}%` }}
        ></div>
      </div>
      <p className="text-gray-600 text-xs mt-1">
        {completedLessons}/{totalLessons} Lessons Completed
      </p>
    </div>
  </div>
);

export default HomePage;