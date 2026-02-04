import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { IoIosArrowBack, IoIosSearch, IoIosArrowDown} from 'react-icons/io';
import { IoBook } from 'react-icons/io5';
import { FiFilter } from 'react-icons/fi';
import { RiRobot2Fill, RiSendPlaneFill, RiMessage2Line } from 'react-icons/ri';
import { FaFilePdf, FaVolumeUp, FaVideo, FaEdit, FaDownload, FaRegFileVideo, FaEye } from 'react-icons/fa';
import { PiFilePdfDuotone } from "react-icons/pi";
import { SiGooglegemini } from "react-icons/si";
import { sendMessageToBot } from '../../api/chatbot';
import Sidebar from '../Components/Sidebar';
import Navbar from '../Components/Navbar';

const MaterialCard = ({ title, subtitle, fileUrl }) => {
  const handleDownload = (e) => {
    e.stopPropagation();
    const link = document.createElement('a');
    link.href = fileUrl;
    link.download = title;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePreview = (e) => {
    e.stopPropagation();
    window.open(fileUrl, '_blank');
  };

  const getFileIcon = () => {
    const fileName = title.toLowerCase();
    const fileExtension = fileName.split('.').pop();
    
    // Video files
    if (['mp4', 'avi', 'mov', 'wmv', 'flv', 'webm', 'mkv'].includes(fileExtension) || fileName.includes('video')) {
      return { icon: FaRegFileVideo, color: 'text-red-500', bgColor: 'bg-red-100' };
    }
    // PDF files
    if (fileExtension === 'pdf' || fileName.includes('pdf')) {
      return { icon: PiFilePdfDuotone, color: 'text-red-600', bgColor: 'bg-red-100' };
    }
    // Notes, documents, books (default for text-based materials)
    return { icon: IoBook, color: 'text-blue-500', bgColor: 'bg-blue-100' };
  };

  const { icon: IconComponent, color, bgColor } = getFileIcon();

  return (
    <div className="flex flex-col items-center bg-white p-6 rounded-xl shadow-md w-full max-w-[200px] transition duration-300 hover:scale-[1.03] cursor-pointer border border-gray-100 relative group">
      <div 
        className="w-full h-full absolute inset-0 rounded-xl"
        onClick={handlePreview}
      />
      <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-10">
        <button
          onClick={handlePreview}
          className="p-2 bg-blue-500 text-white rounded-full hover:bg-blue-600"
          title="Preview file"
        >
          <FaEye className="w-3 h-3" />
        </button>
        <button
          onClick={handleDownload}
          className="p-2 bg-[#49BBBD] text-white rounded-full hover:bg-[#3AA8A9]"
          title="Download file"
        >
          <FaDownload className="w-3 h-3" />
        </button>
      </div>
      <div className={`w-16 h-16 rounded-lg flex items-center justify-center mb-3 ${bgColor}`}>
        <IconComponent className={`w-10 h-10 ${color}`} />
      </div>
      <p className="text-sm font-semibold text-gray-800 text-center mt-2">{title}</p>
      <p className="text-xs text-gray-500 text-center">{subtitle}</p>
    </div>
  );
};

const AIAssistanceSidebar = () => {
    const [messages, setMessages] = useState([
        { id: 1, sender: "bot", text: "Hello! How can I assist you today?" }
    ]);
    const [input, setInput] = useState("");

    const sendMessage = async () => {
        if (!input.trim()) return;

        const userMsg = {
            id: messages.length + 1,
            sender: "user",
            text: input.trim(),
        };

        setMessages([...messages, userMsg]);
        const currentInput = input.trim();
        setInput("");

        try {
            const response = await sendMessageToBot(currentInput);
            const botReply = {
                id: messages.length + 2,
                sender: "bot",
                text: response.message || "Sorry, I couldn't process your request.",
            };
            setMessages((prev) => [...prev, botReply]);
        } catch (error) {
            const errorReply = {
                id: messages.length + 2,
                sender: "bot",
                text: "Sorry, I'm having trouble connecting. Please try again later.",
            };
            setMessages((prev) => [...prev, errorReply]);
        }
    };

    return (
        <div className="w-[300px] bg-white p-4 shadow-xl rounded-2xl flex flex-col h-full border-l border-gray-200">
            <div className="flex flex-col items-center flex-grow">
                <div className="w-12 h-12 rounded-full border-2 border-[#000000] flex items-center justify-center mt-8 mb-6">
                    <SiGooglegemini className="w-6 h-6 text-[#000000]" />
                </div>
                
                <h3 className="text-lg font-bold text-gray-800 mb-2">AI Assistance</h3>
                <p className="text-xs text-[#0A7CFF] font-medium mb-4">need any help??</p>

                <div className="flex-1 w-full p-2 overflow-y-auto mb-3 max-h-64">
                    {messages.map((msg) => (
                        <div key={msg.id} className={`mb-2 p-2 rounded text-xs ${
                            msg.sender === 'user' 
                                ? 'bg-blue-100 text-blue-800 ml-4' 
                                : 'bg-gray-100 text-gray-800 mr-4'
                        }`}>
                            {msg.text}
                        </div>
                    ))}
                </div>
            </div>
            
            <div className="flex items-center mt-auto border-t pt-4">
                <input
                    type="text"
                    placeholder="send Message"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                    className="flex-1 p-2 border border-gray-300 rounded-l-full rounded-r-none focus:outline-none focus:ring-2 focus:ring-[#49BBBD] text-sm"
                />
                <button 
                    onClick={sendMessage}
                    className="bg-[#49BBBD] text-white p-3 rounded-r-full hover:bg-[#3AA8A9] transition duration-200"
                >
                    <RiSendPlaneFill className="w-5 h-5" />
                </button>
            </div>
        </div>
    );
};

const MaterialRepo = () => {
    const navigate = useNavigate();
    const [materials, setMaterials] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [showFilter, setShowFilter] = useState(false);
    const [selectedTopic, setSelectedTopic] = useState('');
    const [selectedGrade, setSelectedGrade] = useState('');
    const [studentProfile, setStudentProfile] = useState(null);

    React.useEffect(() => {
        const profile = localStorage.getItem('studentProfile');
        if (profile) {
            setStudentProfile(JSON.parse(profile));
        }
    }, []);

    const handleNavClick = (section) => {
        console.log('Navigation clicked:', section);
    };

    const handleBackClick = () => {
        navigate('/student');
    };

    const fetchResources = async () => {
        try {
            const response = await fetch('http://localhost:8000/api/accounts/resources/');
            if (!response.ok) throw new Error('Failed to fetch resources');
            const data = await response.json();
            setMaterials(data);
        } catch (error) {
            console.error('Error fetching resources', error);
        }
    };

    useEffect(() => {
        fetchResources();
        const interval = setInterval(fetchResources, 5000);
        return () => clearInterval(interval);
    }, []);

    const topics = ['Mathematics', 'Science', 'Physics', 'Chemistry', 'Biology', 'English', 'History'];
    const grades = ['Grade 9', 'Grade 10', 'Grade 11', 'Grade 12'];

    const filteredMaterials = materials.filter((resource) => {
        const query = searchQuery.toLowerCase();
        const matchesSearch = resource.title.toLowerCase().includes(query);
        const matchesTopic = !selectedTopic || resource.title.toLowerCase().includes(selectedTopic.toLowerCase());
        const matchesGrade = !selectedGrade || resource.title.toLowerCase().includes(selectedGrade.toLowerCase());
        return matchesSearch && matchesTopic && matchesGrade;
    });

    const FilterDropdown = () => (
        showFilter && (
            <div className="absolute top-10 right-0 bg-white shadow-xl rounded-lg z-10 min-w-[250px] p-4 border border-gray-100">
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Filter by Topic</label>
                        <select 
                            value={selectedTopic}
                            onChange={(e) => setSelectedTopic(e.target.value)}
                            className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#49BBBD]"
                        >
                            <option value="">All Topics</option>
                            {topics.map(topic => (
                                <option key={topic} value={topic}>{topic}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Filter by Grade Level</label>
                        <select 
                            value={selectedGrade}
                            onChange={(e) => setSelectedGrade(e.target.value)}
                            className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#49BBBD]"
                        >
                            <option value="">All Grades</option>
                            {grades.map(grade => (
                                <option key={grade} value={grade}>{grade}</option>
                            ))}
                        </select>
                    </div>
                    <div className="flex space-x-2">
                        <button 
                            onClick={() => {
                                setSelectedTopic('');
                                setSelectedGrade('');
                            }}
                            className="flex-1 py-2 px-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
                        >
                            Clear
                        </button>
                        <button 
                            onClick={() => setShowFilter(false)}
                            className="flex-1 py-2 px-3 bg-[#49BBBD] text-white rounded-lg hover:bg-[#3AA8A9] transition"
                        >
                            Apply
                        </button>
                    </div>
                </div>
            </div>
        )
    );

    return (
        <div className="flex flex-col min-h-screen bg-gray-100">
            <Sidebar onNavClick={handleNavClick} />
            <div className="ml-[284px]">
                <Navbar />
                <div className="flex-1 flex">
                
                <main className="flex-1 p-8 pt-6 bg-gray-50">
                    
                    <div className="flex items-center justify-between mb-8">
                        <div className="flex items-center">
                            <IoIosArrowBack 
                                className="w-6 h-6 text-gray-600 mr-4 cursor-pointer hover:text-gray-800 transition duration-150" 
                                onClick={handleBackClick}
                            />
                            <h2 className="text-2xl font-bold text-[#0A7CFF] ml-[530px] mt-[23px]">Material Repository</h2>
                        </div>
                    </div>

                    <div className="flex justify-between items-center mb-10">
                        <div className="flex items-center border border-gray-300 rounded-full p-2 pl-5 w-full max-w-2xl bg-white shadow-sm">
                            <input
                                type="text"
                                placeholder="search for materials"
                                className="flex-1 focus:outline-none text-sm text-gray-700"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                            <IoIosSearch className="w-5 h-5 text-gray-500 mr-3 cursor-pointer hover:text-[#49BBBD]" />
                        </div>
                        
                        <div className="relative">
                            <div 
                                className="flex items-center text-gray-600 cursor-pointer text-sm font-medium ml-4 p-2 rounded hover:bg-gray-100"
                                onClick={() => setShowFilter(!showFilter)}
                            >
                                <FiFilter className="w-4 h-4 mr-1" />
                                filter by
                                <IoIosArrowDown className={`w-4 h-4 ml-1 transition-transform ${showFilter ? 'rotate-180' : ''}`} />
                            </div>
                            <FilterDropdown />
                        </div>
                    </div>

                    <div className="grid grid-cols-5 gap-8">
                        {filteredMaterials.length > 0 ? (
                            filteredMaterials.map((resource) => (
                                <MaterialCard
                                    key={resource.id}
                                    title={resource.title}
                                    subtitle={new Date(resource.uploaded_at).toLocaleDateString()}
                                    fileUrl={`http://localhost:8000/media/resources/${resource.file.split('/').pop()}`}
                                />
                            ))
                        ) : (
                            <p className="text-gray-500 col-span-5 text-center py-8">No materials found</p>
                        )}
                    </div>

                </main>

                <aside className="w-[300px] h-screen sticky top-0">
                    <AIAssistanceSidebar />
                </aside>
                </div>
            </div>
        </div>
    );
};

export default MaterialRepo;