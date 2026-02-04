// Frontend chatbot API functions
const BASE_URL = 'http://localhost:8000';

export const sendMessageToBot = async (message) => {
  try {
    const response = await fetch(`${BASE_URL}/api/chatbot/chat/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message: message
      })
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error sending message to chatbot:', error);
    throw error;
  }
};