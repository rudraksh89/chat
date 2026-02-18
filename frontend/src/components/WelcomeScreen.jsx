import React from 'react';
import { MessageSquare, Users, Zap } from 'lucide-react';

const WelcomeScreen = () => {
  return (
    <div className="flex-1 flex items-center justify-center bg-gradient-to-br from-gray-900 to-gray-800">
      <div className="text-center max-w-md px-4">
        <div className="bg-blue-600 w-20 h-20 rounded-2xl mx-auto mb-6 flex items-center justify-center">
          <MessageSquare className="w-10 h-10 text-white" />
        </div>
        
        <h1 className="text-3xl font-bold text-white mb-4">
          Welcome to ChatApp
        </h1>
        
        <p className="text-gray-400 mb-8">
          Select a conversation from the sidebar to start chatting. Connect with friends and have meaningful conversations.
        </p>
        
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center">
            <div className="bg-gray-800 w-12 h-12 rounded-xl mx-auto mb-2 flex items-center justify-center">
              <Users className="w-6 h-6 text-blue-500" />
            </div>
            <p className="text-sm text-gray-400">Connect</p>
          </div>
          
          <div className="text-center">
            <div className="bg-gray-800 w-12 h-12 rounded-xl mx-auto mb-2 flex items-center justify-center">
              <MessageSquare className="w-6 h-6 text-blue-500" />
            </div>
            <p className="text-sm text-gray-400">Chat</p>
          </div>
          
          <div className="text-center">
            <div className="bg-gray-800 w-12 h-12 rounded-xl mx-auto mb-2 flex items-center justify-center">
              <Zap className="w-6 h-6 text-blue-500" />
            </div>
            <p className="text-sm text-gray-400">Real-time</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WelcomeScreen;