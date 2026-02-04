import React, { useState } from 'react';
import Sidebar from './Sidebar';
import Navbar from './Navbar';

import MaterialRepo from '../layout/MaterialRepo';
import ChatBox from '../layout/ChatBox';

import StudentProgress from '../layout/Studentprogress'; 
import TakeQuiz from "../layout/TakeQuiz";
import { useNavigate } from 'react-router-dom';
import StudentDashboard from '../layout/StudentDashboard';
import OnlineSessionsPage from '../layout/OnlineSessionPage';
import  instructors from "../layout/Instructors"

const Layout = () => {

  const [page, setPage] = useState('studentDashboard', 'Instructors');

  const navigate = useNavigate();

  const handleNavClick = (nav) => {
    console.log("NAV CLICK:", nav);

    if (nav === 'logout') {
      
      navigate('/homepage'); 
    } else {
      
      setPage(nav);
    }
  };

  let content;

  switch (page) {
    case 'studentDashboard':
      content = <StudentDashboard />;
      break;
      
    case 'progress':
      content = <StudentProgress />;
      break;
    case 'instructors':
      content = <Instructors />;
      break;
    case 'take-quiz':
      content = <TakeQuiz />;
  
      break; 
    case 'materials':
      content = <MaterialRepo />;
      break;
      case 'online-sesion':
        content = <OnlineSessionsPage/>;
        break;
    case 'chat':
      content = <ChatBox />;
      break;
    default:
      
      content = <StudentDashboard />;
  }

  return (
    <div className="flex min-h-screen bg-gray-100">
    
      <Sidebar onNavClick={handleNavClick} />

      <div className="flex-1 flex flex-col">
       
        <Navbar onNavClick={handleNavClick} />
        <main className="flex-1 p-6 overflow-auto">
         
          {content}
        </main>
      </div>
    </div>
  );
};

export default Layout;