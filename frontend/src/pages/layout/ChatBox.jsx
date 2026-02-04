import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { RiGeminiFill } from "react-icons/ri";
import {
  FaPaperPlane,
  FaUserCircle,
  FaRobot,
  FaTimes,
  FaPlus,
  FaFilePdf,
  FaFileWord,
  FaFileAlt,
  FaCopy,
  FaEdit,
  FaCheck,
  FaTimesCircle,
  FaHistory,
  FaDownload,
  FaBars
} from "react-icons/fa";
import { sendMessageToBot } from "../../api/chatbot";
import Sidebar from "../Components/Sidebar";
import Navbar from "../Components/Navbar";

export default function ChatbotUI() {
  const navigate = useNavigate();
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: "bot",
      text: "Hello! I’m your learning assistant. How can I help you today?",
    },
  ]);

  const [input, setInput] = useState("");
  const [uploadedFile, setUploadedFile] = useState(null);
  const [studentProfile, setStudentProfile] = useState(null);
  const [editingMessageId, setEditingMessageId] = useState(null);
  const [editingText, setEditingText] = useState("");
  const [showChatHistory, setShowChatHistory] = useState(false);
  const [chatHistory, setChatHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  React.useEffect(() => {
    const profile = localStorage.getItem('studentProfile');
    if (profile) {
      setStudentProfile(JSON.parse(profile));
    }
  }, []);

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      setUploadedFile(file);
      console.log('File selected:', file.name);
    }
  };

  const getFileIcon = (fileName) => {
    const ext = fileName.split('.').pop().toLowerCase();
    if (ext === 'pdf') return <FaFilePdf className="w-4 h-4 text-red-500" />;
    if (ext === 'doc' || ext === 'docx') return <FaFileWord className="w-4 h-4 text-blue-500" />;
    return <FaFileAlt className="w-4 h-4 text-gray-500" />;
  };

  const removeFile = () => {
    setUploadedFile(null);
  };

  const handleBackToDashboard = () => {
    navigate('/student');
  };

  const copyMessage = (text) => {
    navigator.clipboard.writeText(text);
  };

  const startEditMessage = (messageId, currentText) => {
    setEditingMessageId(messageId);
    setEditingText(currentText);
  };

  const cancelEdit = () => {
    setEditingMessageId(null);
    setEditingText("");
  };

  const saveEditMessage = () => {
    setMessages(messages.map(msg => 
      msg.id === editingMessageId 
        ? { ...msg, text: editingText }
        : msg
    ));
    cancelEdit();
  };

  const toggleChatHistory = () => {
    alert('Chat history temporarily disabled');
  };

  const sendMessage = async () => {
    if (!input.trim() && !uploadedFile) return;

    const userMsg = {
      id: messages.length + 1,
      sender: "user",
      text: input.trim() || "Uploaded file",
      file: uploadedFile,
    };

    setMessages([...messages, userMsg]);
    const currentInput = input.trim();
    const currentFile = uploadedFile;
    setInput("");
    setUploadedFile(null);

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
    <div className="flex h-screen bg-gray-100">
      <Sidebar />
      
      <div className="flex-1 flex flex-col">
        <Navbar onBackClick={handleBackToDashboard} />
        <div className="flex-1 flex flex-col items-center justify-center bg-[#f4f4f7] p-4">
          <div className="w-full max-w-3xl h-[90vh] rounded-2xl shadow-xl bg-white flex flex-col border border-gray-200 overflow-hidden">

        {/* --- HEADER --- */}
        <div className="p-4 bg-white shadow-sm flex items-center justify-between border-b">
          <div className="flex items-center gap-3">
            {/* Mobile Hamburger Menu */}
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 text-gray-600 hover:text-gray-800 transition"
            >
              <FaBars className="w-5 h-5" />
            </button>
            
            <RiGeminiFill className="text-black w-7 h-7" />
            <h2 className="text-lg font-semibold text-gray-800 hidden sm:block">Tutor Chat Assistant</h2>
            <h2 className="text-sm font-semibold text-gray-800 sm:hidden">Chat Assistant</h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={toggleChatHistory}
              className="hidden sm:flex items-center gap-2 px-3 py-1.5 text-xs sm:text-sm bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors shadow-md"
            >
              <FaHistory className="w-3 h-3 sm:w-4 sm:h-4" />
              <span className="hidden sm:inline">Chat History</span>
              <span className="sm:hidden">History</span>
            </button>
            <button className="text-gray-600 hover:text-red-500 transition">
              <FaTimes className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* --- CHAT HISTORY SIDEBAR --- */}
        {showChatHistory && (
          <div className="absolute top-0 right-0 h-full w-80 bg-white border-l border-gray-200 shadow-lg z-10 flex flex-col">
            <div className="p-4 border-b border-gray-200 flex items-center justify-between">
              <h3 className="font-semibold text-gray-800">Chat History</h3>
              <button
                onClick={() => setShowChatHistory(false)}
                className="text-gray-500 hover:text-gray-700 transition"
              >
                <FaTimes className="w-4 h-4" />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4">
              {loadingHistory ? (
                <div className="flex items-center justify-center h-32">
                  <div className="text-sm text-gray-500">Loading...</div>
                </div>
              ) : chatHistory.length === 0 ? (
                <div className="text-center text-gray-500 text-sm">
                  No chat history found
                </div>
              ) : (
                <div className="space-y-3">
                  {chatHistory.map((interaction, index) => (
                    <div key={index} className="p-3 bg-gray-50 rounded-lg border border-gray-200 relative group">
                      <button
                        onClick={() => deleteChatHistoryItem(interaction.interaction_id)}
                        className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity p-1 bg-red-500 hover:bg-red-600 text-white rounded-full"
                        title="Delete"
                      >
                        <FaTrash className="w-3 h-3" />
                      </button>
                      
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs text-gray-500">
                          {new Date(interaction.created_at).toLocaleString()}
                        </span>
                        <span className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded">
                          {interaction.interaction_type}
                        </span>
                      </div>
                      
                      <div className="space-y-2">
                        <div className="text-sm">
                          <span className="font-medium text-blue-600">You:</span>
                          <p className="text-gray-700 mt-1">{interaction.input_query}</p>
                        </div>
                        
                        <div className="text-sm">
                          <span className="font-medium text-green-600">Bot:</span>
                          <p className="text-gray-700 mt-1">{interaction.response_summary}</p>
                        </div>
                      </div>
                      
                      {interaction.session_id && (
                        <div className="text-xs text-gray-400 mt-2">
                          Session: {interaction.session_id}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
            
            <div className="p-4 border-t border-gray-200">
              <button
                onClick={() => {
                  const historyText = chatHistory.map((interaction, index) => 
                    `--- ${new Date(interaction.created_at).toLocaleString()} (${interaction.interaction_type}) ---\n` +
                    `You: ${interaction.input_query}\n` +
                    `Bot: ${interaction.response_summary}\n\n`
                  ).join('');
                  
                  const blob = new Blob([historyText], { type: 'text/plain' });
                  const url = window.URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `chat-history-${new Date().toISOString().split('T')[0]}.txt`;
                  a.click();
                  window.URL.revokeObjectURL(url);
                }}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
              >
                <FaDownload className="w-4 h-4" />
                <span className="text-sm">Download History</span>
              </button>
            </div>
          </div>
        )}

        {/* --- MESSAGES AREA --- */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-gray-50">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex w-full ${
                msg.sender === "user" ? "justify-end" : "justify-start"
              }`}
            >
              <div className="flex gap-3 max-w-[80%] group">
                {msg.sender === "bot" && (
                  <RiGeminiFill className="w-8 h-8 text-black mt-1" />
                )}

                <div className="relative">
                  <div
                    className={`p-3 rounded-2xl text-sm shadow-md ${
                      msg.sender === "user"
                        ? "bg-blue-600 text-white rounded-br-none"
                        : "bg-white text-gray-800 border border-gray-200 rounded-bl-none"
                    }`}
                  >
                    {msg.file && (
                      <div className="flex items-center gap-2 mb-2 p-2 bg-white/20 rounded">
                        {getFileIcon(msg.file.name)}
                        <span className="text-xs">{msg.file.name}</span>
                      </div>
                    )}
                    {editingMessageId === msg.id ? (
                      <div className="flex flex-col gap-2">
                        <textarea
                          value={editingText}
                          onChange={(e) => setEditingText(e.target.value)}
                          className="w-full p-2 border rounded text-sm resize-none"
                          rows="3"
                          autoFocus
                        />
                        <div className="flex gap-2 justify-end">
                          <button
                            onClick={cancelEdit}
                            className="p-1 hover:bg-gray-200 rounded transition"
                            title="Cancel"
                          >
                            <FaTimesCircle className="w-4 h-4 text-gray-600" />
                          </button>
                          <button
                            onClick={saveEditMessage}
                            className="p-1 hover:bg-green-200 rounded transition"
                            title="Save"
                          >
                            <FaCheck className="w-4 h-4 text-green-600" />
                          </button>
                        </div>
                      </div>
                    ) : (
                      msg.text
                    )}
                  </div>
                  
                  {/* Copy and Edit buttons */}
                  {editingMessageId !== msg.id && (
                    <div className="absolute top-0 right-0 transform translate-x-full ml-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex gap-1">
                      <button
                        onClick={() => copyMessage(msg.text)}
                        className="p-2 bg-white hover:bg-gray-100 border border-gray-300 rounded-full transition-all duration-200 shadow-md hover:shadow-lg"
                        title="Copy message"
                      >
                        <FaCopy className="w-3 h-3 text-gray-700" />
                      </button>
                      {msg.sender === "user" && (
                        <button
                          onClick={() => startEditMessage(msg.id, msg.text)}
                          className="p-2 bg-white hover:bg-gray-100 border border-gray-300 rounded-full transition-all duration-200 shadow-md hover:shadow-lg"
                          title="Edit message"
                        >
                          <FaEdit className="w-3 h-3 text-gray-700" />
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {msg.sender === "user" && (
                  <FaUserCircle className="w-8 h-8 text-blue-600 mt-1" />
                )}
              </div>
            </div>
          ))}
        </div>

        {/* --- INPUT BAR --- */}
        <div className="p-4 bg-white border-t">
          {uploadedFile && (
            <div className="mb-2 flex items-center gap-2 p-2 bg-blue-50 rounded-lg border">
              {getFileIcon(uploadedFile.name)}
              <span className="text-sm text-gray-700 flex-1">{uploadedFile.name}</span>
              <button onClick={removeFile} className="text-gray-500 hover:text-red-500">
                <FaTimes className="w-3 h-3" />
              </button>
            </div>
          )}
          <div className="flex items-center bg-gray-100 rounded-xl p-2 shadow-inner">
            <label className="cursor-pointer p-2 text-gray-600 hover:text-gray-800 transition">
              <FaPlus className="w-4 h-4" />
              <input
                type="file"
                className="hidden"
                onChange={handleFileUpload}
                accept=".pdf,.doc,.docx,.txt"
              />
            </label>
            <input
              type="text"
              placeholder="Message Chat Assistant..."
              className="flex-1 bg-transparent p-2 text-sm focus:outline-none"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            />

            <button
              onClick={sendMessage}
              className="p-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition shadow-md"
            >
              <FaPaperPlane className="w-4 h-4" />
            </button>
          </div>
        </div>

          </div>
        </div>
      </div>
    </div>
  );
}
