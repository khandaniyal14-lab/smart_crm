import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Chatbot from '../components/Common/Chatbot';

const ChatPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <button
          onClick={() => navigate('/dashboard')}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-2xl font-bold text-gray-900">AI Assistant</h1>
      </div>

      {/* Chat Interface */}
      <div className="h-[calc(100vh-200px)]">
        <div className="h-full">
          <Chatbot />
        </div>
      </div>
    </div>
  );
};

export default ChatPage;