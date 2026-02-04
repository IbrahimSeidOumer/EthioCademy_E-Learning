import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { MdQuiz, MdFeedback } from "react-icons/md";
import { RiGeminiFill } from "react-icons/ri";
import { FiLogOut } from "react-icons/fi";
import logo from "../layout/HEUC.png";


const InstructorSidebar = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('access_token');
    navigate('/home');
  };

  const handleNavigation = (route) => {
    navigate(route);
  };

  return (
    <div className="w-[284px] bg-[#49BBBD] fixed h-full shadow-md px-4 py-7">
      {/* Header */}
      <div className="bg-[#49BBBD]">
        <span className="w-10 h-10 mx-auto mb-2 cursor-pointer" onClick={() => handleNavigation("/home")}>
        <img src={logo} alt="HEUC Logo" />
        </span>
      </div>

      <hr className="border-gray-200" />

      {/* Menu */}
      <ul className="mt-3 text-white font-medium">
        <li className="my-7 py-8 rounded hover:shadow hover:bg-grey hover:text-white py-2 transition">
          <a 
            className="px-3 flex items-center cursor-pointer"
            onClick={() => handleNavigation("/assess-quizzes")}
          >
            <MdQuiz className="w-6 h-6 mr-4" />
            Assess Quizzes
          </a>
        </li>

        <li className="my-7 py-8 rounded hover:shadow hover:bg-grey hover:text-white py-2 transition">
          <a 
            className="px-3 flex items-center cursor-pointer"
            onClick={() => handleNavigation("/check-feedbacks")}
          >
            <MdFeedback className="w-6 h-6 mr-3" />
            Check Feedbacks
          </a>
        </li>

        <li className="my-7 py-8 rounded hover:shadow hover:bg-grey hover:text-white py-2 transition">
          <a 
            className="px-3 flex items-center cursor-pointer"
            onClick={() => handleNavigation("/chat")}
          >
            <RiGeminiFill className="w-6 h-6 mr-3" />
            AI chat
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

export default InstructorSidebar;