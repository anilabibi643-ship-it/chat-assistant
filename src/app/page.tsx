'use client';

import { useState, useEffect } from 'react';

interface Message {
  text: string;
  sender: 'user' | 'bot';
}

const SendIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4l16 8-16 8 4-8-4-8z" />
  </svg>
);

const ChatIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 10h.01M12 10h.01M16 10h.01M21 12c0 4.418-4.03 8-9 8a9.77 9.77 0 01-4-.8L3 20l1.5-3.5A7.97 7.97 0 013 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
  </svg>
);

const TypingDots = () => (
  <div className="flex space-x-1 items-center">
    <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce"></span>
    <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce delay-200"></span>
    <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce delay-400"></span>
  </div>
);

export default function ChatAssistant() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  // ✅ Load saved chat + theme
  useEffect(() => {
    const savedMessages = localStorage.getItem('chatHistory');
    if (savedMessages) setMessages(JSON.parse(savedMessages));

    const savedTheme = localStorage.getItem('chatTheme');
    if (savedTheme === 'dark') setDarkMode(true);
  }, []);

  // ✅ Save chat history
  useEffect(() => {
    if (messages.length > 0) {
      localStorage.setItem('chatHistory', JSON.stringify(messages));
    }
  }, [messages]);

  // ✅ Save theme
  useEffect(() => {
    localStorage.setItem('chatTheme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  const sendMessage = () => {
    if (!input.trim()) return;

    setMessages(prev => [...prev, { text: input, sender: 'user' }]);
    const userMessage = input;
    setInput('');
    setIsTyping(true);

    setTimeout(() => {
      setIsTyping(false);
      const botResponse = `🤖 Bot reply: "${userMessage}"`;
      setMessages(prev => [...prev, { text: botResponse, sender: 'bot' }]);
    }, 1500);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') sendMessage();
  };

  const clearChat = () => {
    setMessages([]);
    localStorage.removeItem('chatHistory');
  };

  // ✅ Download Chat History as TXT
  const downloadChat = () => {
    if (messages.length === 0) return;

    const chatText = messages
      .map(m => (m.sender === 'user' ? `👤 You: ${m.text}` : `${m.text}`))
      .join('\n');

    const blob = new Blob([chatText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = 'chat-history.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div
      className={`flex flex-col items-center justify-center min-h-screen p-4 transition-colors ${
        darkMode
          ? 'bg-gray-900 text-white'
          : 'bg-gradient-to-r from-purple-500 via-pink-500 to-red-500 text-black'
      }`}
    >
      <div
        className={`${
          darkMode ? 'bg-gray-800 text-white' : 'bg-white text-black'
        } rounded-2xl shadow-xl w-full max-w-md flex flex-col overflow-hidden`}
      >
        {/* Header */}
        <div
          className={`${
            darkMode ? 'bg-gray-700' : 'bg-indigo-600'
          } text-white text-xl font-bold p-4 flex items-center justify-between`}
        >
          Chat Assistant
          <div className="flex items-center space-x-2">
            {/* Dark Mode Toggle */}
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="bg-yellow-400 hover:bg-yellow-500 text-black text-sm px-3 py-1 rounded-full transition"
            >
              {darkMode ? 'Light' : 'Dark'}
            </button>
            {/* Clear Chat */}
            <button
              onClick={clearChat}
              className="bg-red-500 hover:bg-red-600 text-white text-sm px-3 py-1 rounded-full transition"
            >
              Clear
            </button>
            {/* Download Chat */}
            <button
              onClick={downloadChat}
              className="bg-green-500 hover:bg-green-600 text-white text-sm px-3 py-1 rounded-full transition"
            >
              Download
            </button>
            <div className="animate-bounce">
              <ChatIcon />
            </div>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 p-4 overflow-y-auto space-y-3">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`rounded-xl p-3 max-w-xs break-words ${
                  msg.sender === 'user'
                    ? darkMode
                      ? 'bg-indigo-500 text-white'
                      : 'bg-indigo-100 text-indigo-900'
                    : darkMode
                    ? 'bg-gray-700 text-gray-200'
                    : 'bg-gray-100 text-gray-900'
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="flex justify-start">
              <div
                className={`rounded-xl p-3 max-w-xs ${
                  darkMode ? 'bg-gray-700 text-white' : 'bg-gray-100 text-gray-900'
                }`}
              >
                <TypingDots />
              </div>
            </div>
          )}
        </div>

        {/* Input Box */}
        <div className="flex p-4 border-t border-gray-200">
          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type your message..."
            className={`flex-1 border rounded-full px-4 py-2 focus:outline-none focus:ring-2 ${
              darkMode
                ? 'bg-gray-800 border-gray-600 text-white focus:ring-yellow-400'
                : 'bg-white border-gray-300 text-black focus:ring-indigo-400'
            }`}
          />
          <button
            onClick={sendMessage}
            className={`ml-2 rounded-full p-2 transition ${
              darkMode
                ? 'bg-yellow-400 text-black hover:bg-yellow-500'
                : 'bg-indigo-600 text-white hover:bg-indigo-700'
            }`}
          >
            <SendIcon />
          </button>
        </div>
      </div>

      {/* Floating Buttons */}
      <div className="fixed bottom-5 right-5 space-y-3 flex flex-col items-center">
        <div
          className={`rounded-full p-3 shadow-lg hover:scale-110 transition ${
            darkMode ? 'bg-gray-700 text-yellow-400' : 'bg-white text-indigo-600'
          }`}
        >
          <ChatIcon />
        </div>
        <div
          className={`rounded-full p-3 shadow-lg hover:scale-110 transition ${
            darkMode ? 'bg-gray-700 text-yellow-400' : 'bg-white text-pink-500'
          }`}
        >
          <SendIcon />
        </div>
      </div>
    </div>
  );
}
