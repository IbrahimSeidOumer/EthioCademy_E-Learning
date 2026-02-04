import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ArrowLeft } from 'lucide-react';
import { IoIosArrowDown } from 'react-icons/io';
import { FaUserGraduate, FaChalkboardTeacher } from 'react-icons/fa';
import { login } from "../api/auth";

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginSuccess, setLoginSuccess] = useState(false);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showRolePopup, setShowRolePopup] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setLoginSuccess(false);

    try {
      const data = await login(email, password);

      if (data.user.role === 'tutor') {
        const status = data.user.tutor_approval_status || 'pending';
        if (status === 'rejected') {
          setError('Your tutor account has been rejected. Please contact the admin.');
          setLoading(false);
          return;
        }
        // Allow pending tutors to login but they'll see pending status in dashboard
        localStorage.setItem('tutor_approval_status', status);
      }

      localStorage.setItem('access', data.access);
      localStorage.setItem('refresh', data.refresh);
      localStorage.setItem('user_role', data.user.role || 'student');
      localStorage.setItem('role', data.user.role || 'student');
      localStorage.setItem('user_id', data.user.id);
      
      if (data.first_name) localStorage.setItem('first_name', data.first_name);
      if (data.last_name) localStorage.setItem('last_name', data.last_name);
      if (data.email) localStorage.setItem('email', data.email);
      if (data.phone_number) localStorage.setItem('phone_number', data.phone_number);
      if (data.username) localStorage.setItem('username', data.username);

      setLoginSuccess(true);
      setTimeout(() => {
        const userRole = data.user.role || 'student';
        navigate(userRole === 'tutor' ? '/instruct' : '/student');
      }, 1000);
    } catch (err) {
      setError(err.message || "Login failed");
    }
    finally {
      setLoading(false);
    }
  };

  const inputBase = "w-full py-3 px-4 rounded-full border border-gray-300 placeholder-gray-400 text-gray-800 focus:outline-none focus:ring-1 focus:ring-blue-300 focus:border-transparent";

  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center py-10 px-4 relative">
      <button
        onClick={() => navigate('/home')}
        className="absolute top-8 left-8 flex items-center gap-2 text-gray-600 hover:text-gray-800 transition"
      >
        <ArrowLeft size={20} />
        <span>Back to Homepage</span>
      </button>

      <div className="absolute top-20 left-1/2 -translate-x-1/2 flex items-center bg-teal-100 rounded-full p-1 shadow-sm">
  <button
    onClick={() => navigate('/login')}
    className="px-4 sm:px-6 py-2 rounded-full text-white bg-[#49BBBD] hover:opacity-90 transition text-sm sm:text-base"
  >
    Login
  </button>

  <button
    onClick={() => setShowRolePopup(true)}
    className="px-4 sm:px-6 py-2 rounded-full text-gray-700 hover:bg-gray-200 transition text-sm sm:text-base"
  >
    Register
  </button>
</div>


      {showRolePopup && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-8 shadow-xl max-w-md w-full mx-4">
            <h3 className="text-xl font-bold text-center mb-6">Choose Your Role</h3>
            <div className="space-y-4">
              <button
                onClick={() => navigate('/register?role=student')}
                className="w-full flex items-center gap-4 p-4 border-2 border-[#49BBBD] rounded-xl hover:bg-[#49BBBD] hover:text-white transition group"
              >
                <FaUserGraduate className="text-2xl text-[#49BBBD] group-hover:text-white" />
                <div className="text-left">
                  <h4 className="font-semibold">Student</h4>
                  <p className="text-sm text-gray-600 group-hover:text-gray-200">Join as a student to learn</p>
                </div>
              </button>
              <button
                onClick={() => navigate('/register?role=tutor')}
                className="w-full flex items-center gap-4 p-4 border-2 border-[#49BBBD] rounded-xl hover:bg-[#49BBBD] hover:text-white transition group"
              >
                <FaChalkboardTeacher className="text-2xl text-[#49BBBD] group-hover:text-white" />
                <div className="text-left">
                  <h4 className="font-semibold">Tutor</h4>
                  <p className="text-sm text-gray-600 group-hover:text-gray-200">Join as a tutor to teach</p>
                </div>
              </button>
            </div>
            <button
              onClick={() => setShowRolePopup(false)}
              className="w-full mt-4 py-2 text-gray-600 hover:text-gray-800 transition"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="w-full max-w-6xl bg-white rounded-xl shadow-lg overflow-hidden grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-0">
        <div className="hidden md:flex items-center justify-center p-8 bg-white">
          <img
            src="/src/images/login image.jpg"
            alt="Students studying illustration"
            className="max-w-full h-auto rounded-lg shadow-md"
          />
        </div>

        <div className="p-8 flex flex-col justify-center items-center relative bg-white">
          <div className="w-full max-w-sm mt-20 text-center">
            <p className="text-sm text-gray-600 mb-2">Welcome to Our platform</p>
            <h2 className="text-xl font-bold text-gray-800 mb-6">Make Your Studying Journey Easy</h2>

            {loginSuccess && (
              <div className="text-green-600 mb-4">Login successful! Redirecting...</div>
            )}
            {error && (
              <div className="text-red-600 mb-4">{error}</div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label htmlFor="email" className="sr-only">Email</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your Email"
                  className={inputBase}
                  required
                />
              </div>

              <div>
                <label htmlFor="password" className="sr-only">Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    id="password"
                    name="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your Password"
                    className={inputBase + " pr-12"}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-3 text-gray-600"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div className="text-right text-sm">
                <Link to="/forgot-password" className="text-blue-500 hover:underline">Forgot Password ?</Link>
              </div>

              <div>
                <button
                  type="submit"
                  className="w-full bg-[#49BBBD] hover:bg-[#3AA8A9] text-white font-bold py-3 px-6 rounded-full focus:outline-none focus:shadow-outline transition duration-200 disabled:opacity-50"
                  disabled={loading}
                >
                  {loading ? 'Logging in...' : 'Login'}
                </button>
              </div>

              <p className="text-center text-sm text-gray-500 mt-3">
                Don't have account <Link to="/register" className="text-blue-500 hover:underline">Register Here</Link>
              </p>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
