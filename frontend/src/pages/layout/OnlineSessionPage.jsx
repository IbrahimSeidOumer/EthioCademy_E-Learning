import React, { useRef, useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { IoIosArrowBack, IoIosSearch } from 'react-icons/io';
import { FaCalendarAlt, FaLock, FaVolumeUp } from 'react-icons/fa'; // Icons for calendar and lock
import { LuFileText } from 'react-icons/lu'; // Icon for lessons/documents
import { MdVideocam, MdMic, MdScreenShare, MdChat, MdCallEnd } from 'react-icons/md'; // Video call icons
import Sidebar from '../Components/Sidebar';
import Navbar from '../Components/Navbar';

// --- Helper Components ---

const ParticipantAvatar = ({ imageSrc, name }) => (
  <div className="flex flex-col items-center mb-4 transition duration-200 hover:scale-105 cursor-pointer">
    <div className="w-12 h-12 rounded-full overflow-hidden mb-1 border-2 border-white shadow-md">
      <img src={imageSrc} alt={name} className="w-full h-full object-cover" />
    </div>
  </div>
);

const SessionListItem = ({ title, subtitle, duration, lessons, isCompleted }) => (
  <div className={`p-4 rounded-xl mb-4 border transition duration-200 ${
    isCompleted ? 'bg-gray-100 border-gray-200 opacity-80' : 'bg-white border-gray-300 hover:shadow-md'
  }`}>
    <div className="flex justify-between items-center mb-1">
      <h4 className={`text-md font-bold ${isCompleted ? 'text-gray-500 line-through' : 'text-gray-800'}`}>{title}</h4>
      <span className="text-xs text-gray-500 flex items-center">
        <LuFileText className="w-3 h-3 mr-1" /> {lessons} Lessons
      </span>
    </div>
    <p className={`text-xs mb-2 ${isCompleted ? 'text-gray-400' : 'text-gray-600'}`}>{subtitle}</p>

    <div className="space-y-1 mt-3">
      {/* Sub-lessons/Topics */}
      {Array(2).fill(null).map((_, index) => (
        <div key={index} className="flex justify-between items-center text-sm text-gray-700 ml-2">
          <p className={`${isCompleted ? 'text-gray-400' : 'text-gray-700'}`}>{index + 1}. Lorem ipsum dolor sit amet</p>
          <span className={`text-xs ${isCompleted ? 'text-gray-400' : 'text-gray-500'}`}>{index % 2 === 0 ? '15:00' : <FaLock className="w-3 h-3" />}</span>
        </div>
      ))}
    </div>
    <div className="flex justify-between items-center text-xs mt-3 pt-2 border-t border-dashed border-gray-200">
        <span className="font-semibold text-[#49BBBD]">{duration}</span>
        <FaCalendarAlt className="w-3 h-3 text-gray-500" />
    </div>
  </div>
);


// --- Main Component ---

const OnlineSessionsPage = () => {
  const navigate = useNavigate();
  const [currentSession, setCurrentSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // WebRTC related state
  const [isConnected, setIsConnected] = useState(false);
  const [localStream, setLocalStream] = useState(null);
  const [remoteStreams, setRemoteStreams] = useState(new Map());
  const [isMicEnabled, setIsMicEnabled] = useState(true);
  const [isVideoEnabled, setIsVideoEnabled] = useState(true);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [meetingParticipants, setMeetingParticipants] = useState([]);

  // Refs
  const localVideoRef = useRef(null);
  const peerConnectionsRef = useRef(new Map());
  const websocketRef = useRef(null);
  const roomIdRef = useRef(null);

  const fetchLiveSessions = useCallback(async () => {
  setLoading(true);
  setError(null);

  try {
    const token = localStorage.getItem('access');
    if (!token) {
      setError('Please log in to view live sessions.');
      setLoading(false);
      return;
    }

    const response = await fetch('http://localhost:8000/api/live-sessions/list/', {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error('Failed to fetch live sessions');
    }

    const sessions = await response.json();
    console.log('Fetched live sessions:', sessions);

    if (sessions.length === 0) {
      setError('No upcoming or active sessions found.');
      setCurrentSession(null);
      setLoading(false);
      return;
    }

    const now = new Date();

    // Find currently active session (within start ± duration)
    let activeSession = sessions.find(session => {
      const start = new Date(session.start_time);
      const end = new Date(start.getTime() + session.duration * 60000);
      return start <= now && now <= end;
    });

    // If no active, fall back to the soonest upcoming one
    if (!activeSession && sessions.length > 0) {
      activeSession = sessions.reduce((soonest, current) => {
        const soonestTime = new Date(soonest.start_time);
        const currentTime = new Date(current.start_time);
        return currentTime > now && (!soonest || currentTime < soonestTime)
          ? current
          : soonest;
      }, null);
    }

    if (activeSession) {
      setCurrentSession(activeSession);

      // Critical: Set the WebRTC room ID for video call connection
      if (activeSession.platform === 'webrtc' && activeSession.webrtc_room_id) {
        roomIdRef.current = activeSession.webrtc_room_id;
        console.log('Joining WebRTC room:', roomIdRef.current);
      } else if (activeSession.platform === 'meet' && activeSession.join_url) {
        console.log('Google Meet session - redirecting to:', activeSession.join_url);
        // Optionally auto-redirect or show button
      }
    } else {
      setError('No active or upcoming sessions at this time.');
      setCurrentSession(null);
    }

    // Fallback: Check localStorage (useful after page refresh)
    if (!activeSession) {
      const saved = localStorage.getItem('currentSession');
      if (saved) {
        const parsed = JSON.parse(saved);
        setCurrentSession(parsed);
        if (parsed.webrtc_room_id) {
          roomIdRef.current = parsed.webrtc_room_id;
        }
      }
    }
  } catch (err) {
    console.error('Error fetching sessions:', err);
    setError('Failed to load live sessions. Please try again.');
    
    // Final fallback to localStorage
    const fallback = localStorage.getItem('currentSession');
    if (fallback) {
      const parsed = JSON.parse(fallback);
      setCurrentSession(parsed);
      if (parsed.webrtc_room_id) roomIdRef.current = parsed.webrtc_room_id;
    }
  } finally {
    setLoading(false);
  }
  }, []);

  // Call on component mount
  useEffect(() => {
    fetchLiveSessions();
  }, [fetchLiveSessions]);

  // Set up polling for real-time updates every 30 seconds
  useEffect(() => {
    const interval = setInterval(fetchLiveSessions, 30000);
    return () => clearInterval(interval);
  }, [fetchLiveSessions]);
  
  const handleNavClick = (section) => {
    console.log('Navigation clicked:', section);
  };

  const handleBackClick = () => {
    navigate('/student');
  };
  
  const handleJoinWebRTC = () => {
    // For WebRTC sessions, start the video call
    if (currentSession?.webrtc_room_id) {
      startVideoCall();
    } else {
      alert('No WebRTC room available for this session');
    }
  };

  // WebRTC Configuration
  const rtcConfiguration = {
    iceServers: [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:stun1.l.google.com:19302' },
      { urls: 'stun:stun2.l.google.com:19302' },
      {
        urls: 'turn:turn.anyfirewall.com:443?transport=tcp',
        credential: 'webrtc',
        username: 'webrtc'
      }
    ]
  };

  // Initialize WebRTC connection
  const initializeWebRTC = useCallback(async () => {
    try {
      // Get user media
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 1280, height: 720 },
        audio: true
      });

      setLocalStream(stream);
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }

      // Use room ID from current session
      if (currentSession && currentSession.webrtc_room_id) {
        roomIdRef.current = currentSession.webrtc_room_id;
        connectWebSocket();
      } else {
        setError('No WebRTC room ID available for this session');
      }

    } catch (error) {
      console.error('Error initializing WebRTC:', error);
      if (error.name === 'NotAllowedError') {
        setError('Camera/microphone access denied. Please allow access and try again.');
      } else if (error.name === 'NotFoundError') {
        setError('No camera/microphone found. Please connect a device and try again.');
      } else {
        setError('Failed to access camera/microphone: ' + error.message);
      }
    }
  }, [currentSession]);

  // WebSocket connection
  const connectWebSocket = () => {
    if (!roomIdRef.current) {
      console.error('No room ID available for WebSocket connection');
      return;
    }

    const wsUrl = `ws://localhost:8000/ws/room/${roomIdRef.current}/`;
    console.log('Connecting to WebSocket:', wsUrl);

    websocketRef.current = new WebSocket(wsUrl);

    websocketRef.current.onopen = () => {
      console.log('WebSocket connected');
      setIsConnected(true);

      // Send join message to announce presence in the room
      const userId = localStorage.getItem('user_id') || `user_${Date.now()}`;
      websocketRef.current.send(JSON.stringify({
        type: 'join',
        room_id: roomIdRef.current,
        user_id: userId
      }));
    };

    websocketRef.current.onmessage = async (event) => {
      try {
        const data = JSON.parse(event.data);
        console.log('WebSocket message received:', data);

        switch (data.type) {
          case 'user-joined':
            await handleUserJoined(data);
            break;
          case 'offer':
            await handleOffer(data);
            break;
          case 'answer':
            await handleAnswer(data);
            break;
          case 'ice-candidate':
            await handleIceCandidate(data);
            break;
          default:
            console.log('Unknown message type:', data.type);
        }
      } catch (error) {
        console.error('Error parsing WebSocket message:', error);
      }
    };

    websocketRef.current.onclose = () => {
      console.log('WebSocket disconnected');
      setIsConnected(false);
    };

    websocketRef.current.onerror = (error) => {
      console.error('WebSocket error:', error);
      setError('WebSocket connection failed');
      setIsConnected(false);
    };
  };

  // Handle user joined
  const handleUserJoined = async (data) => {
    console.log('User joined the room:', data.user_id);
    const currentUserId = localStorage.getItem('user_id') || `user_${Date.now()}`;

    // Don't create connection to ourselves
    if (data.user_id === currentUserId) {
      return;
    }

    // Create peer connection for new user and send offer
    const peerConnection = createPeerConnection(data.user_id);
    try {
      const offer = await peerConnection.createOffer();
      await peerConnection.setLocalDescription(offer);

      websocketRef.current.send(JSON.stringify({
        type: 'offer',
        offer: offer,
        to: data.user_id,
        from: currentUserId
      }));
    } catch (error) {
      console.error('Error creating offer:', error);
    }
  };

  // Handle WebRTC offer
  const handleOffer = async (data) => {
    console.log('Handling offer from:', data.from);
    const currentUserId = localStorage.getItem('user_id') || `user_${Date.now()}`;

    try {
      const peerConnection = createPeerConnection(data.from);
      await peerConnection.setRemoteDescription(new RTCSessionDescription(data.offer));

      const answer = await peerConnection.createAnswer();
      await peerConnection.setLocalDescription(answer);

      websocketRef.current.send(JSON.stringify({
        type: 'answer',
        answer: answer,
        to: data.from,
        from: currentUserId
      }));
    } catch (error) {
      console.error('Error handling offer:', error);
    }
  };

  // Handle WebRTC answer
  const handleAnswer = async (data) => {
    console.log('Handling answer from:', data.from);
    const peerConnection = peerConnectionsRef.current.get(data.from);
    if (peerConnection) {
      try {
        await peerConnection.setRemoteDescription(new RTCSessionDescription(data.answer));
      } catch (error) {
        console.error('Error setting remote description:', error);
      }
    }
  };

  // Handle ICE candidate
  const handleIceCandidate = async (data) => {
    console.log('Handling ICE candidate from:', data.from);
    const peerConnection = peerConnectionsRef.current.get(data.from);
    if (peerConnection && data.candidate) {
      try {
        await peerConnection.addIceCandidate(new RTCIceCandidate(data.candidate));
      } catch (error) {
        console.error('Error adding ICE candidate:', error);
      }
    }
  };

  // Create peer connection
  const createPeerConnection = (peerId) => {
    console.log('Creating peer connection for:', peerId);
    const peerConnection = new RTCPeerConnection(rtcConfiguration);

    // Add local stream tracks
    if (localStream) {
      localStream.getTracks().forEach(track => {
        peerConnection.addTrack(track, localStream);
      });
    }

    // Handle ICE candidates
    peerConnection.onicecandidate = (event) => {
      if (event.candidate && websocketRef.current && websocketRef.current.readyState === WebSocket.OPEN) {
        const currentUserId = localStorage.getItem('user_id') || `user_${Date.now()}`;
        websocketRef.current.send(JSON.stringify({
          type: 'ice-candidate',
          candidate: event.candidate,
          to: peerId,
          from: currentUserId
        }));
      }
    };

    // Handle connection state changes
    peerConnection.onconnectionstatechange = () => {
      console.log('Peer connection state for', peerId, ':', peerConnection.connectionState);
      if (peerConnection.connectionState === 'connected') {
        console.log('Peer connection established with:', peerId);
      }
    };

    // Handle remote stream
    peerConnection.ontrack = (event) => {
      console.log('Received remote stream from:', peerId);
      const remoteStream = event.streams[0];
      setRemoteStreams(prev => new Map(prev.set(peerId, remoteStream)));

      // Add participant to list
      setMeetingParticipants(prev => {
        const existing = prev.find(p => p.id === peerId);
        if (!existing) {
          return [...prev, {
            id: peerId,
            name: `Participant ${prev.length + 1}`,
            imageSrc: "",
            stream: remoteStream
          }];
        }
        return prev;
      });
    };

    peerConnectionsRef.current.set(peerId, peerConnection);
    return peerConnection;
  };

  // Start video call
  const startVideoCall = async () => {
    if (!currentSession || !currentSession.webrtc_room_id) {
      alert('No WebRTC session available');
      return;
    }

    try {
      setError(null);
      await initializeWebRTC();
    } catch (error) {
      console.error('Failed to start video call:', error);
      setError('Failed to start video call. Please try again.');
    }
  };

  // Toggle microphone
  const toggleMic = () => {
    if (localStream) {
      const audioTrack = localStream.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsMicEnabled(audioTrack.enabled);
      }
    }
  };

  // Toggle video
  const toggleVideo = () => {
    if (localStream) {
      const videoTrack = localStream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        setIsVideoEnabled(videoTrack.enabled);
      }
    }
  };

  // Toggle screen sharing
  const toggleScreenShare = async () => {
    try {
      if (isScreenSharing) {
        // Stop screen sharing and go back to camera
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: 1280, height: 720 },
          audio: true
        });

        // Replace video track in all peer connections
        const videoTrack = stream.getVideoTracks()[0];
        peerConnectionsRef.current.forEach(pc => {
          const sender = pc.getSenders().find(s => s.track && s.track.kind === 'video');
          if (sender) {
            sender.replaceTrack(videoTrack);
          }
        });

        // Update local video
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
        }

        // Stop old stream
        if (localStream) {
          localStream.getTracks().forEach(track => track.stop());
        }

        setLocalStream(stream);
        setIsScreenSharing(false);
      } else {
        // Start screen sharing
        const stream = await navigator.mediaDevices.getDisplayMedia({
          video: { mediaSource: 'screen' },
          audio: true
        });

        // Replace video track in all peer connections
        const videoTrack = stream.getVideoTracks()[0];
        peerConnectionsRef.current.forEach(pc => {
          const sender = pc.getSenders().find(s => s.track && s.track.kind === 'video');
          if (sender) {
            sender.replaceTrack(videoTrack);
          }
        });

        // Update local video
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
        }

        // Stop old stream but keep audio
        if (localStream) {
          localStream.getVideoTracks().forEach(track => track.stop());
        }

        // Create new stream with screen video and original audio
        const audioTrack = localStream?.getAudioTracks()[0];
        const screenStream = new MediaStream([videoTrack, audioTrack].filter(Boolean));
        setLocalStream(screenStream);
        setIsScreenSharing(true);

        // Stop screen sharing when track ends
        videoTrack.onended = () => {
          toggleScreenShare();
        };
      }
    } catch (error) {
      console.error('Error toggling screen share:', error);
      alert('Failed to share screen. Please try again.');
    }
  };

  // End call
  const endCall = () => {
    // Close all peer connections
    peerConnectionsRef.current.forEach(pc => {
      pc.close();
    });
    peerConnectionsRef.current.clear();

    // Stop local stream
    if (localStream) {
      localStream.getTracks().forEach(track => track.stop());
      setLocalStream(null);
    }

    // Close WebSocket
    if (websocketRef.current) {
      websocketRef.current.close();
      websocketRef.current = null;
    }

    // Reset state
    setIsConnected(false);
    setRemoteStreams(new Map());
    setMeetingParticipants([]);
    setIsMicEnabled(true);
    setIsVideoEnabled(true);
    setIsScreenSharing(false);
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      endCall();
    };
  }, []);
  
    // Participants will be dynamically updated via WebRTC connections

    const liveSessions = [
        { 
            title: "Mathmatics", 
            subtitle: "2 Hour", 
            duration: "2 Hours", 
            lessons: 3, 
            isCompleted: false 
        },
       
    ];


  return (
    <div className="flex flex-col min-h-screen bg-gray-100">
      <Sidebar onNavClick={handleNavClick} />
      <div className="ml-[284px]">
        <Navbar />
        <div className="flex-1 bg-gray-50 p-8 pt-6">
        
        {/* Main Header */}
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-2xl font-bold text-[#0A7CFF] ml-[530px] mt-[10px]">Online Sessions</h2>
        </div>
        
        {loading && (
          <div className="flex justify-center items-center h-64">
            <div className="text-lg text-gray-600">Loading session...</div>
          </div>
        )}
        
        {error && (
          <div className="flex justify-center items-center h-64">
            <div className="text-lg text-red-600">{error}</div>
          </div>
        )}
        
        {!loading && !error && (
          <>
            {/* Search Bar */}
            <IoIosArrowBack
              className="w-6 h-6 text-gray-600 mr-4 cursor-pointer hover:text-gray-800 transition duration-150"
              onClick={handleBackClick}
            />

            {/* --- Session Content Grid --- */}
            <div className="grid grid-cols-12 gap-6 h-[calc(100vh-200px)]">
          
          {/* Left Column (Video/Main Content) - col-span-8 */}
          <div className="col-span-8 flex flex-col">
            
            {/* Live Video Placeholder */}
            <div className="relative bg-white p-4 rounded-xl shadow-lg border border-gray-100 flex-grow mb-4 overflow-hidden">
                {/* Session Info Header */}
                {currentSession && (
                  <div className="absolute top-4 left-4 bg-black bg-opacity-75 text-white p-4 rounded-lg z-10 max-w-sm">
                    <h3 className="font-bold text-lg">{currentSession.title}</h3>
                    <p className="text-sm text-gray-200">{currentSession.course}</p>
                    <p className="text-xs text-gray-300">{currentSession.duration} minutes</p>
                    <div className="mt-2 pt-2 border-t border-gray-400">
                      <p className="text-xs text-gray-300">Meeting ID: {currentSession.meeting_id || currentSession.meetingId || 'N/A'}</p>
                      {currentSession.webrtc_room_id && (
                        <p className="text-xs text-gray-300 mt-1">
                          WebRTC Room: {currentSession.webrtc_room_id.substring(0, 8)}...
                        </p>
                      )}
                    </div>
                  </div>
                )}
                
                {/* Video Conference Area */}
                <div className="w-full h-full bg-gray-900 rounded-lg relative overflow-hidden">
                  {currentSession ? (
                    <>
                      {/* Main video area */}
                      <div className="w-full h-full relative">
                        {localStream ? (
                          <video
                            ref={localVideoRef}
                            autoPlay
                            muted
                            playsInline
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full bg-gray-800 flex items-center justify-center">
                            <div className="text-center">
                              <div className="w-32 h-32 mx-auto mb-4 bg-green-100 rounded-full flex items-center justify-center">
                                <MdVideocam className="w-16 h-16 text-green-600" />
                              </div>
                              <h2 className="text-2xl font-bold text-white mb-2">Session Ready</h2>
                              <p className="text-gray-300 mb-4">Click "Start Video Call" to begin</p>
                            </div>
                          </div>
                        )}

                        {/* Remote video streams */}
                        {Array.from(remoteStreams.entries()).map(([peerId, stream]) => (
                          <video
                            key={peerId}
                            ref={(video) => {
                              if (video && video.srcObject !== stream) {
                                video.srcObject = stream;
                              }
                            }}
                            autoPlay
                            playsInline
                            muted
                            className="absolute top-4 right-4 w-48 h-36 object-cover rounded-lg border-2 border-white shadow-lg"
                            style={{ zIndex: 10 }}
                          />
                        ))}
                      </div>

                      {/* Session info overlay */}
                      <div className="absolute top-4 left-4 bg-black bg-opacity-75 text-white p-4 rounded-lg">
                        <h3 className="font-bold text-lg">{currentSession.title}</h3>
                        <p className="text-sm text-gray-200">{currentSession.course}</p>
                        <p className="text-xs text-gray-300">{currentSession.duration} minutes</p>
                        {isConnected && (
                          <div className="flex items-center mt-2">
                            <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                            <span className="text-xs text-green-400">Connected</span>
                          </div>
                        )}
                      </div>

                      {/* Video call controls */}
                      {localStream && (
                        <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 flex space-x-4 bg-black bg-opacity-75 p-3 rounded-full">
                          <button
                            onClick={toggleMic}
                            className={`p-3 rounded-full ${isMicEnabled ? 'bg-gray-600 text-white' : 'bg-red-500 text-white'} hover:bg-opacity-80 transition duration-200`}
                          >
                            <MdMic className="w-6 h-6" />
                          </button>
                          <button
                            onClick={toggleVideo}
                            className={`p-3 rounded-full ${isVideoEnabled ? 'bg-gray-600 text-white' : 'bg-red-500 text-white'} hover:bg-opacity-80 transition duration-200`}
                          >
                            <MdVideocam className="w-6 h-6" />
                          </button>
                          <button className="p-3 rounded-full bg-gray-600 text-white hover:bg-opacity-80 transition duration-200">
                            <MdScreenShare className="w-6 h-6" />
                          </button>
                          <button className="p-3 rounded-full bg-gray-600 text-white hover:bg-opacity-80 transition duration-200">
                            <MdChat className="w-6 h-6" />
                          </button>
                          <button
                            onClick={endCall}
                            className="p-3 rounded-full bg-red-500 text-white hover:bg-red-600 transition duration-200"
                          >
                            <MdCallEnd className="w-6 h-6" />
                          </button>
                        </div>
                      )}

                      {/* Start call button */}
                      {!localStream && (
                        <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2">
                          <button
                            onClick={startVideoCall}
                            className="px-8 py-4 bg-[#49BBBD] text-white font-bold rounded-lg shadow-md hover:bg-[#3AA8A9] transition duration-200 flex items-center"
                          >
                            <MdVideocam className="w-5 h-5 mr-2" />
                            Start Video Call
                          </button>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="w-full h-full bg-gray-800 flex items-center justify-center">
                      <div className="text-center">
                        <div className="mb-6">
                          <div className="w-32 h-32 mx-auto mb-4 bg-blue-100 rounded-full flex items-center justify-center">
                            <FaCalendarAlt className="w-16 h-16 text-blue-600" />
                          </div>
                          <h2 className="text-2xl font-bold text-white mb-2">No Active Session</h2>
                          <p className="text-gray-300 mb-4">You don't have any active sessions at the moment</p>
                        </div>
                        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
                          <div className="flex items-center mb-2">
                            <div className="w-6 h-6 bg-yellow-400 rounded-full flex items-center justify-center mr-2">
                              <span className="text-white text-sm font-bold">!</span>
                            </div>
                            <h3 className="font-semibold text-yellow-800">Recommendation</h3>
                          </div>
                          <p className="text-yellow-700 text-sm mb-3">
                            It would be better for you to book a session with a tutor first to get the most out of your learning experience.
                          </p>
                          <button
                            onClick={() => navigate('/book-tutor')}
                            className="px-6 py-2 bg-yellow-500 text-white font-medium rounded-lg hover:bg-yellow-600 transition duration-200"
                          >
                            Book a Session Now
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* WebRTC Controls (Bottom Center Overlay) */}
                {currentSession && (
                  <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 flex space-x-4 bg-white p-3 rounded-full shadow-2xl border border-gray-200">
                      <button
                        onClick={handleJoinWebRTC}
                        className="p-2 rounded-full bg-green-500 text-white hover:bg-green-600 transition duration-200"
                      >
                          <MdVideocam className="w-6 h-6" />
                      </button>
                      <button className="p-2 rounded-full bg-gray-100 text-gray-700 hover:bg-gray-200 transition duration-200">
                          <MdMic className="w-6 h-6" />
                      </button>
                      <button className="p-2 rounded-full bg-gray-100 text-gray-700 hover:bg-gray-200 transition duration-200">
                          <MdScreenShare className="w-6 h-6" />
                      </button>
                      <button className="p-2 rounded-full bg-gray-100 text-gray-700 hover:bg-gray-200 transition duration-200">
                          <MdChat className="w-6 h-6" />
                      </button>
                      <button className="p-2 rounded-full bg-red-500 text-white hover:bg-red-600 transition duration-200">
                          <MdCallEnd className="w-6 h-6" />
                      </button>
                  </div>
                )}
            </div>

          </div>

          {/* Right Column (Participants & Live Sessions List) - col-span-4 */}
          <div className="col-span-4 flex flex-col">
            
            {/* Participants/Tutors List */}
            <div className="bg-white p-4 rounded-xl shadow-lg border border-gray-100 mb-6 flex flex-wrap justify-center">
                {meetingParticipants.length > 0 ? meetingParticipants.map((p, index) => (
                    <ParticipantAvatar key={index} imageSrc={p.imageSrc || ""} name={p.name || "Participant"} />
                )) : (
                    <div className="text-center text-gray-500 py-4">
                        <p className="text-sm">No participants yet</p>
                        <p className="text-xs">Participants will appear when they join the call</p>
                    </div>
                )}
            </div>

            {/* Live Sessions Header */}
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-gray-800">Live sessions</h3>
                <span className="text-sm font-semibold text-[#49BBBD] flex items-center">
                    {currentSession ? 'ACTIVE SESSION' : '2/5 COMPLETED'}
                    <FaCalendarAlt className="w-4 h-4 ml-2 text-gray-600" />
                </span>
            </div>

            {/* Upcoming Sessions List */}
            <div className="flex-1 overflow-y-auto space-y-4 pr-2">
                {/* Current Session or Get Started section */}
                {currentSession ? (
                  <div className="bg-gradient-to-r from-[#E6F8F8] to-[#F0FDFA] p-4 rounded-xl border-2 border-[#49BBBD] shadow-lg">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="text-md font-bold text-[#0A7CFF]">{currentSession.title}</h4>
                        <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-semibold rounded-full">
                          LIVE
                        </span>
                      </div>
                      <p className="text-xs text-gray-600 mb-1">{currentSession.course}</p>
                      <p className="text-xs text-gray-500 mb-2">{currentSession.duration} minutes</p>
                      {currentSession.meeting_id && (
                        <p className="text-xs text-gray-500 mb-2">ID: {currentSession.meeting_id}</p>
                      )}
                      <div className="flex justify-between items-center text-sm mt-3 pt-2 border-t border-dashed border-gray-300">
                          <button
                            onClick={handleJoinWebRTC}
                            className="font-semibold text-[#0A7CFF] hover:underline flex items-center"
                          >
                            <MdVideocam className="w-4 h-4 mr-1" />
                            JOIN WebRTC
                          </button>
                          <span className="text-xs text-gray-500 flex items-center">
                            <span className="w-2 h-2 bg-green-500 rounded-full mr-1 animate-pulse"></span>
                            Video Call
                          </span>
                      </div>
                  </div>
                ) : (
                  <div className="bg-[#E6F8F8] p-4 rounded-xl border border-[#A7F3D0] shadow-md">
                      <h4 className="text-md font-bold text-[#0A7CFF] mb-1">Get Started</h4>
                      <p className="text-xs text-gray-600 mb-2">1 Hour</p>
                      <div className="flex justify-between items-center text-sm mt-3 pt-2 border-t border-dashed border-gray-300">
                          <span className="font-semibold text-[#0A7CFF]">START NOW</span>
                          <span className="text-xs text-gray-500 flex items-center">
                              <LuFileText className="w-3 h-3 mr-1" /> 5 Lessons
                          </span>
                      </div>
                  </div>
                )}

                {/* Other sessions */}
                {liveSessions.map((session, index) => (
                    <SessionListItem key={index} {...session} />
                ))}
            </div>

          </div>
        </div>
        </>
        )}
        </div>
      </div>
    </div>
  );
};

export default OnlineSessionsPage;