import React from 'react';
import { Check, CheckCheck } from 'lucide-react';

const Conversation = ({ user, isOnline, isSelected, onClick }) => {
  return (
    <button
      onClick={onClick}
      className={`w-full p-3 flex items-center gap-3 hover:bg-gray-700 transition ${
        isSelected ? 'bg-gray-700' : ''
      }`}
    >
      <div className="relative">
        <img
          src={user.profilePic || `https://ui-avatars.com/api/?name=${user.fullName}&background=3b82f6&color=fff`}
          alt={user.fullName}
          className="w-12 h-12 rounded-full object-cover"
        />
        {isOnline && (
          <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-gray-800 rounded-full"></span>
        )}
      </div>
      
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between">
          <h3 className="text-white font-medium truncate">{user.fullName}</h3>
          <span className="text-xs text-gray-400">12:34</span>
        </div>
        
        <div className="flex items-center gap-1 text-sm text-gray-400">
          <CheckCheck className="w-4 h-4 text-blue-400" />
          <p className="truncate">Last message preview...</p>
        </div>
      </div>

      {user.unreadCount > 0 && (
        <span className="bg-blue-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
          {user.unreadCount}
        </span>
      )}
    </button>
  );
};

export default Conversation;