import React from 'react';
import { useNavigate } from 'react-router-dom';
import { IoIosArrowBack } from 'react-icons/io';
import Sidebar from '../Components/Sidebar';
import Navbar from '../Components/Navbar';

const Settings = () => {
  const navigate = useNavigate();

  const handleNavClick = (section) => {
    console.log('Navigation clicked:', section);
  };

  const handleBackClick = () => {
    navigate('/student');
  };

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Navbar onBackClick={handleBackClick} />
        <div className="flex-1 p-8 bg-gray-100">
          <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-lg p-8">
            <h1 className="text-3xl font-bold text-gray-800 mb-6">Settings</h1>
            <p className="text-gray-600">Settings page - Coming soon...</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;