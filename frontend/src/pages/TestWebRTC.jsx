import React, { useState, useEffect, useRef } from 'react';

const TestWebRTC = () => {
  const [status, setStatus] = useState('Initializing...');
  const [isConnected, setIsConnected] = useState(false);
  const [localStream, setLocalStream] = useState(null);
  const [remoteStreams, setRemoteStreams] = useState(new Map());
  const [testResults, setTestResults] = useState([]);

  const localVideoRef = useRef(null);
  const websocketRef = useRef(null);

  const addTestResult = (test, success, details = '') => {
    setTestResults(prev => [...prev, {
      test,
      success,
      details,
      timestamp: new Date().toLocaleTimeString()
    }]);
  };

  // Test 1: Check if getUserMedia is supported
  const testUserMedia = async () => {
    setStatus('Testing camera/microphone access...');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true
      });
      setLocalStream(stream);
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }
      addTestResult('Camera/Microphone Access', true, 'Stream obtained successfully');
      return true;
    } catch (error) {
      addTestResult('Camera/Microphone Access', false, error.message);
      return false;
    }
  };

  // Test 2: Check WebRTC support
  const testWebRTCSupport = () => {
    setStatus('Testing WebRTC support...');
    const tests = [
      { name: 'RTCPeerConnection', test: window.RTCPeerConnection },
      { name: 'RTCDataChannel', test: window.RTCDataChannel },
      { name: 'RTCSessionDescription', test: window.RTCSessionDescription },
      { name: 'RTCIceCandidate', test: window.RTCIceCandidate },
    ];

    let allPassed = true;
    tests.forEach(({ name, test }) => {
      if (test) {
        addTestResult(`${name} Support`, true);
      } else {
        addTestResult(`${name} Support`, false, 'Not supported');
        allPassed = false;
      }
    });

    return allPassed;
  };

  // Test 3: Check WebSocket connection
  const testWebSocket = () => {
    setStatus('Testing WebSocket connection...');
    return new Promise((resolve) => {
      try {
        const ws = new WebSocket('ws://localhost:8000/ws/room/test-connection/');

        ws.onopen = () => {
          addTestResult('WebSocket Connection', true, 'Connected to signaling server');
          ws.close();
          resolve(true);
        };

        ws.onerror = (error) => {
          addTestResult('WebSocket Connection', false, 'Failed to connect to ws://localhost:8000/ws/room/test-connection/');
          resolve(false);
        };

        ws.onclose = () => {
          // Connection test complete
        };

        // Timeout after 5 seconds
        setTimeout(() => {
          if (ws.readyState === WebSocket.CONNECTING) {
            ws.close();
            addTestResult('WebSocket Connection', false, 'Connection timeout');
            resolve(false);
          }
        }, 5000);

      } catch (error) {
        addTestResult('WebSocket Connection', false, error.message);
        resolve(false);
      }
    });
  };

  // Test 4: Check API connectivity
  const testAPI = async () => {
    setStatus('Testing API connectivity...');
    try {
      const response = await fetch('http://localhost:8000/api/live-sessions/list/');
      if (response.status === 401) {
        addTestResult('API Connectivity', true, 'Server responding (auth required)');
        return true;
      } else if (response.status === 200) {
        addTestResult('API Connectivity', true, 'Server responding');
        return true;
      } else {
        addTestResult('API Connectivity', false, `HTTP ${response.status}`);
        return false;
      }
    } catch (error) {
      addTestResult('API Connectivity', false, error.message);
      return false;
    }
  };

  // Test 5: Create RTCPeerConnection
  const testPeerConnection = () => {
    setStatus('Testing peer connection creation...');
    try {
      const pc = new RTCPeerConnection({
        iceServers: [
          { urls: 'stun:stun.l.google.com:19302' }
        ]
      });

      addTestResult('RTCPeerConnection Creation', true, 'Peer connection created successfully');

      // Clean up
      pc.close();
      return true;
    } catch (error) {
      addTestResult('RTCPeerConnection Creation', false, error.message);
      return false;
    }
  };

  // Run all tests
  const runAllTests = async () => {
    setTestResults([]);
    setStatus('Starting WebRTC tests...');

    // Test WebRTC support first
    const webrtcSupported = testWebRTCSupport();
    if (!webrtcSupported) {
      setStatus('WebRTC not supported in this browser');
      return;
    }

    // Test API connectivity
    await testAPI();

    // Test WebSocket
    await testWebSocket();

    // Test user media
    await testUserMedia();

    // Test peer connection
    testPeerConnection();

    setStatus('All tests completed! Check results below.');
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (localStream) {
        localStream.getTracks().forEach(track => track.stop());
      }
    };
  }, [localStream]);

  const passedTests = testResults.filter(r => r.success).length;
  const totalTests = testResults.length;

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-center mb-8 text-blue-600">
          WebRTC System Test Suite
        </h1>

        {/* Status */}
        <div className="bg-white p-6 rounded-lg shadow-md mb-6">
          <h2 className="text-xl font-semibold mb-4">Test Status</h2>
          <div className="flex items-center space-x-4">
            <div className={`w-4 h-4 rounded-full ${
              status.includes('completed') ? 'bg-green-500' :
              status.includes('error') || status.includes('not supported') ? 'bg-red-500' :
              'bg-blue-500 animate-pulse'
            }`}></div>
            <span className="text-lg">{status}</span>
          </div>
        </div>

        {/* Test Results Summary */}
        {totalTests > 0 && (
          <div className="bg-white p-6 rounded-lg shadow-md mb-6">
            <h2 className="text-xl font-semibold mb-4">Test Results Summary</h2>
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center">
                <div className="text-3xl font-bold text-green-500">{passedTests}</div>
                <div className="text-sm text-gray-600">Passed</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-red-500">{totalTests - passedTests}</div>
                <div className="text-sm text-gray-600">Failed</div>
              </div>
            </div>
            <div className="mt-4">
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-green-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${totalTests > 0 ? (passedTests / totalTests) * 100 : 0}%` }}
                ></div>
              </div>
            </div>
          </div>
        )}

        {/* Run Tests Button */}
        <div className="bg-white p-6 rounded-lg shadow-md mb-6">
          <button
            onClick={runAllTests}
            className="w-full bg-blue-500 text-white py-3 px-6 rounded-lg hover:bg-blue-600 transition duration-200 text-lg font-semibold"
          >
            Run WebRTC Tests
          </button>
        </div>

        {/* Local Video Test */}
        <div className="bg-white p-6 rounded-lg shadow-md mb-6">
          <h2 className="text-xl font-semibold mb-4">Camera Test</h2>
          <div className="aspect-video bg-gray-200 rounded-lg overflow-hidden">
            <video
              ref={localVideoRef}
              autoPlay
              muted
              playsInline
              className="w-full h-full object-cover"
            />
          </div>
          {!localStream && (
            <p className="text-gray-500 text-center mt-4">
              Click "Run WebRTC Tests" to test camera access
            </p>
          )}
        </div>

        {/* Detailed Test Results */}
        {testResults.length > 0 && (
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold mb-4">Detailed Test Results</h2>
            <div className="space-y-3">
              {testResults.map((result, index) => (
                <div
                  key={index}
                  className={`flex items-center justify-between p-4 rounded-lg ${
                    result.success ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <div className={`w-3 h-3 rounded-full ${
                      result.success ? 'bg-green-500' : 'bg-red-500'
                    }`}></div>
                    <div>
                      <div className="font-medium">{result.test}</div>
                      {result.details && (
                        <div className="text-sm text-gray-600">{result.details}</div>
                      )}
                    </div>
                  </div>
                  <div className="text-xs text-gray-500">{result.timestamp}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Instructions */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mt-6">
          <h3 className="text-lg font-semibold text-blue-800 mb-2">How to Use This Test Suite</h3>
          <ol className="list-decimal list-inside space-y-1 text-blue-700">
            <li>Ensure your Django server is running on port 8000</li>
            <li>Ensure Redis is running on port 6379</li>
            <li>Click "Run WebRTC Tests" to start all tests</li>
            <li>Allow camera/microphone access when prompted</li>
            <li>Review the results to identify any issues</li>
            <li>All tests should pass for WebRTC to work properly</li>
          </ol>
        </div>

        {/* Troubleshooting */}
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mt-6">
          <h3 className="text-lg font-semibold text-yellow-800 mb-2">Common Issues & Fixes</h3>
          <ul className="space-y-2 text-yellow-700">
            <li><strong>Camera/Microphone Access Failed:</strong> Allow permissions in browser</li>
            <li><strong>WebSocket Connection Failed:</strong> Check if Django server is running with Daphne</li>
            <li><strong>API Connectivity Failed:</strong> Ensure Django server is accessible on port 8000</li>
            <li><strong>WebRTC Not Supported:</strong> Try a modern browser like Chrome or Firefox</li>
            <li><strong>Peer Connection Failed:</strong> Check network connectivity and firewall settings</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default TestWebRTC;
