import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { RiHomeLine } from "react-icons/ri";
import { IoIosArrowForward } from "react-icons/io";
import { RiGeminiFill } from "react-icons/ri";
import { FiLogOut } from "react-icons/fi";
import { FiSettings } from "react-icons/fi";
import logo from "../layout/HEUC.png";


const Sidebar = () => {
  const navigate = useNavigate();
  const [showMaterialsDropdown, setShowMaterialsDropdown] = useState(false);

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
            onClick={() => handleNavigation("/student")}
          >
            <RiHomeLine className="w-6 h-6 mr-4" />
            Dashboard
          </a>
        </li>

        <li className="my-7 py-8 rounded hover:shadow hover:bg-grey hover:text-white py-2 transition">
          <a 
            className="px-3 flex items-center cursor-pointer"
            onClick={() => handleNavigation("/progress")}
          >
            <IoIosArrowForward className="w-6 h-6 mr-3" />
            Progress
          </a>
        </li>

        <li className="my-7 py-8 rounded hover:shadow hover:bg-grey hover:text-white py-2 transition">
          <a 
            className="px-3 flex items-center justify-between cursor-pointer"
            onClick={() => setShowMaterialsDropdown(!showMaterialsDropdown)}
          >
            <div className="flex items-center">
              <IoIosArrowForward className="w-6 h-6 mr-3" />
              Materials
            </div>
            <IoIosArrowForward className={`w-4 h-4 transition-transform ${showMaterialsDropdown ? 'rotate-90' : ''}`} />
          </a>
          {showMaterialsDropdown && (
            <ul className="ml-8 mt-2">
              <li className="py-2">
                <a 
                  className="px-3 flex items-center cursor-pointer text-sm hover:text-gray-200"
                  onClick={() => handleNavigation('/materials')}
                >
                  Resources
                </a>
              </li>
              <li className="py-2">
                <a 
                  className="px-3 flex items-center cursor-pointer text-sm hover:text-gray-200"
                  onClick={() => handleNavigation('/quizes')}
                >
                  Quizes
                </a>
              </li>
            </ul>
          )}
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
            className="px-3 flex items-center cursor-pointer"
            onClick={() => handleNavigation("/settings")}
          >
            <FiSettings className="w-6 h-6 mr-3" />
            Setting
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

export default Sidebar;
