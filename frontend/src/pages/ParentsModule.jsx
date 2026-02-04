import React from "react";
import { FaRegClock, FaChartLine, FaCommentDots, FaBell, FaCreditCard } from "react-icons/fa";

const ParentsModule = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 flex flex-col items-center py-10 px-4">
      <h1 className="text-3xl font-bold text-[#49BBBD] mb-8">Parent Dashboard</h1>
      <div className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Monitoring & Study Hours */}
        <div className="bg-white rounded-2xl shadow-lg p-8 flex flex-col items-center">
          <FaRegClock className="text-4xl text-[#49BBBD] mb-3" />
          <h2 className="text-xl font-bold mb-2">Monitor Study Hours</h2>
          <p className="text-gray-600 text-center">Track your child's study sessions and time spent on learning activities.</p>
        </div>
        {/* View Progress */}
        <div className="bg-white rounded-2xl shadow-lg p-8 flex flex-col items-center">
          <FaChartLine className="text-4xl text-[#49BBBD] mb-3" />
          <h2 className="text-xl font-bold mb-2">View Progress</h2>
          <p className="text-gray-600 text-center">See detailed progress reports, grades, and completed assignments.</p>
        </div>
        {/* Submit Feedback */}
        <div className="bg-white rounded-2xl shadow-lg p-8 flex flex-col items-center">
          <FaCommentDots className="text-4xl text-[#49BBBD] mb-3" />
          <h2 className="text-xl font-bold mb-2">Submit Feedback</h2>
          <textarea className="w-full border rounded-xl p-3 mt-2 mb-2 focus:ring" rows={3} placeholder="Write your feedback here..." />
          <button className="bg-[#49BBBD] text-white px-6 py-2 rounded-xl font-semibold hover:bg-[#3AA8A9] transition">Submit</button>
        </div>
        {/* Alerts & Notifications */}
        <div className="bg-white rounded-2xl shadow-lg p-8 flex flex-col items-center">
          <FaBell className="text-4xl text-[#49BBBD] mb-3 animate-bounce" />
          <h2 className="text-xl font-bold mb-2">Alerts & Notifications</h2>
          <ul className="text-gray-600 text-center list-disc list-inside">
            <li>Session reminders</li>
            <li>Progress updates</li>
            <li>Payment alerts</li>
          </ul>
        </div>
      </div>
      {/* Payment Section */}
      <div className="w-full max-w-2xl mt-12 bg-white rounded-2xl shadow-lg p-8 flex flex-col items-center">
        <FaCreditCard className="text-4xl text-[#49BBBD] mb-3" />
        <h2 className="text-xl font-bold mb-2">Enter Payment Details</h2>
        <input type="text" className="w-full border rounded-xl p-3 mb-3 focus:ring" placeholder="Card Number" />
        <div className="flex w-full gap-3 mb-3">
          <input type="text" className="flex-1 border rounded-xl p-3 focus:ring" placeholder="MM/YY" />
          <input type="text" className="flex-1 border rounded-xl p-3 focus:ring" placeholder="CVC" />
        </div>
        <button className="bg-gradient-to-r from-pink-500 via-yellow-400 to-green-400 text-white font-bold py-2 px-8 rounded-xl text-lg hover:from-pink-600 hover:to-green-500 transition">Pay Now</button>
      </div>
    </div>
  );
};

export default ParentsModule;
