// Chatbot utility functions
const API_KEY = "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"; // Replace with your actual API key

class ChatBot {
  constructor() {
    this.messages = [];
    this.materialCount = 0;
  }

  async fetchMaterialCount() {
    try {
      const response = await fetch('http://localhost:8000/api/accounts/resources/');
      if (response.ok) {
        const data = await response.json();
        this.materialCount = data.length;
        return this.materialCount;
      }
    } catch (error) {
      console.error('Error fetching materials:', error);
      return 0;
    }
  }

  async sendMessage(message) {
    // Add user message to history
    this.messages.push({ role: 'user', content: message });

    try {
      // Use the API function from chatbot.js
      const { sendMessageToBot } = await import('../api/chatbot.js');
      const data = await sendMessageToBot(message);
      
      const botMessage = data.message;
      
      // Add bot response to history
      this.messages.push({ role: 'assistant', content: botMessage });
      return botMessage;
      
    } catch (error) {
      console.error('Chatbot API error:', error);
      // Fallback response
      const fallbackResponse = "Sorry, I'm having trouble connecting. Please try again later.";
      this.messages.push({ role: 'assistant', content: fallbackResponse });
      return fallbackResponse;
    }
  }

  getMessages() {
    return this.messages;
  }

  clearMessages() {
    this.messages = [];
  }
}

export default ChatBot;