import React from "react";
import { FaRocket, FaUsers, FaLightbulb } from "react-icons/fa";

const AboutUs = () => {
  return (
    <div className="relative bg-gray-100 min-h-screen font-sans overflow-x-hidden">
      
      {/* Hero Section */}
      <section className="relative flex flex-col items-center justify-center text-center py-32 bg-gradient-to-br from-[#49BBBD] to-[#0e8388] text-white">
        <h1 className="text-5xl md:text-6xl font-extrabold mb-6 animate-fadeInDown">
          About Us
        </h1>
        <p className="max-w-2xl text-lg md:text-xl animate-fadeInUp delay-200">
          We are on a mission to create amazing experiences with cutting-edge technology and design.
        </p>

        {/* Animated floating dots */}
        <div className="absolute top-10 left-10 w-6 h-6 bg-white rounded-full opacity-50 animate-bounce-slow"></div>
        <div className="absolute bottom-20 right-20 w-4 h-4 bg-white rounded-full opacity-40 animate-bounce-slower"></div>
      </section>

      {/* 3D Cards Section */}
      <section className="py-20 px-4 md:px-20 bg-gray-100">
        <h2 className="text-4xl font-bold text-center text-[#49BBBD] mb-16 animate-fadeInUp">
          Our Values
        </h2>

        <div className="grid md:grid-cols-3 gap-12">
          {/* Card 1 */}
          <div className="bg-white p-8 rounded-3xl shadow-2xl transform transition-transform duration-500 hover:scale-105 hover:rotate-3 cursor-pointer">
            <div className="text-[#49BBBD] text-4xl mb-4">
              <FaRocket />
            </div>
            <h3 className="text-2xl font-semibold mb-2">Innovation</h3>
            <p className="text-gray-600">
              We are constantly pushing the boundaries to deliver modern solutions.
            </p>
          </div>

          {/* Card 2 */}
          <div className="bg-white p-8 rounded-3xl shadow-2xl transform transition-transform duration-500 hover:scale-105 hover:-rotate-3 cursor-pointer">
            <div className="text-[#49BBBD] text-4xl mb-4">
              <FaUsers />
            </div>
            <h3 className="text-2xl font-semibold mb-2">Collaboration</h3>
            <p className="text-gray-600">
              Teamwork is at the heart of everything we do to achieve excellence.
            </p>
          </div>

          {/* Card 3 */}
          <div className="bg-white p-8 rounded-3xl shadow-2xl transform transition-transform duration-500 hover:scale-105 hover:rotate-6 cursor-pointer">
            <div className="text-[#49BBBD] text-4xl mb-4">
              <FaLightbulb />
            </div>
            <h3 className="text-2xl font-semibold mb-2">Creativity</h3>
            <p className="text-gray-600">
              We bring imaginative ideas to life with stunning visuals and designs.
            </p>
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-20 px-4 md:px-20 bg-gradient-to-tr from-[#49BBBD]/20 to-gray-100">
        <h2 className="text-4xl font-bold text-center text-[#049BBBD] mb-16 animate-fadeInUp">
          Meet Our Team
        </h2>

        <div className="grid md:grid-cols-3 gap-12">
          <div className="bg-white rounded-3xl p-6 shadow-lg transform transition-transform duration-500 hover:scale-105 hover:-rotate-3 cursor-pointer text-center">
            <div className="w-32 h-32 mx-auto rounded-full bg-[#49BBBD] mb-4 shadow-inner"></div>
            <h3 className="text-xl font-semibold mb-1">Alice Johnson</h3>
            <p className="text-gray-500">CEO & Founder</p>
          </div>
          <div className="bg-white rounded-3xl p-6 shadow-lg transform transition-transform duration-500 hover:scale-105 hover:rotate-3 cursor-pointer text-center">
            <div className="w-32 h-32 mx-auto rounded-full bg-[#49BBBD] mb-4 shadow-inner"></div>
            <h3 className="text-xl font-semibold mb-1">Mark Smith</h3>
            <p className="text-gray-500">Lead Designer</p>
          </div>
          <div className="bg-white rounded-3xl p-6 shadow-lg transform transition-transform duration-500 hover:scale-105 hover:-rotate-2 cursor-pointer text-center">
            <div className="w-32 h-32 mx-auto rounded-full bg-[#49BBBD] mb-4 shadow-inner"></div>
            <h3 className="text-xl font-semibold mb-1">Linda Brown</h3>
            <p className="text-gray-500">Head of Development</p>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-20 bg-[#49BBBD] text-white text-center">
        <h2 className="text-4xl font-bold mb-4 animate-fadeInDown">Join Our Journey</h2>
        <p className="mb-8 max-w-xl mx-auto animate-fadeInUp">
          Become part of a team that innovates and creates remarkable digital experiences.
        </p>
        <button className="bg-white text-[#49BBBD] font-semibold px-8 py-3 rounded-full shadow-lg hover:scale-105 transition-transform">
          Get Started
        </button>
      </section>

    </div>
  );
};

export default AboutUs;
