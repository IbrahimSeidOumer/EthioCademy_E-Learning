import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Layout from "./pages/Components/layout";
import ParentsModule from "./pages/layout/ParentsModule";
import Instructors from "./pages/layout/Instructors";
import StudentDashboard from "./pages/layout/StudentDashboard";
import BookTutor from "./pages/layout/BookTutor";
import OnlineSessionPage from "./pages/layout/OnlineSessionPage";
import StudentProgress from "./pages/layout/Studentprogress";
import Settings from "./pages/layout/Settings";
import Homepage from "./pages/HomePage";
import Register from "./pages/Register";
import Login from "./pages/Login";
import ChatBox from "./pages/layout/ChatBox";
import TakeQuiz from "./pages/layout/TakeQuiz";
import MaterialRepo from "./pages/layout/MaterialRepo";
import AdminDashboard from "./pages/layout/AdminDashboard";
import TestWebRTC from "./pages/TestWebRTC";
import Forgot from "./pages/Forgot"
import AdminLogin from "./pages/AdminLogin";
import { useState } from "react";

function App() {
  const [linkedStudentId, setLinkedStudentId] = useState("");
  return (
    <Router>
      <Routes>

        <Route path="/instruct" element={<Instructors />} />
         <Route path="/student" element={<StudentDashboard />} />
         <Route path="/book-tutor" element={<BookTutor />} />
         <Route path="/online-sessions" element={<OnlineSessionPage />} />
         <Route path="/progress" element={<StudentProgress />} />
         <Route path="/materials" element={<MaterialRepo />} />
         <Route path="/quizes" element={<TakeQuiz />} />
         <Route path="/chat" element={<ChatBox />} />
         <Route path="/settings" element={<Settings />} />
        <Route path="/home" element={<Homepage/>} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<Forgot/>} />
        <Route path="/admin-login" element={<AdminLogin />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/test-webrtc" element={<TestWebRTC />} />
        <Route path="/parents_module" element={<ParentsModule />} />
      </Routes>
    </Router>
  );
}

export default App;
