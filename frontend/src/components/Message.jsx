import React from 'react';
import { Check, CheckCheck } from 'lucide-react';
import { format } from 'date-fns';

const Message = ({ message, isOwnMessage }) => {
  const formatTime = (timestamp) => {
    return format(new Date(timestamp), 'hh:mm a');
  };

  return (
    <div className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'} animate-fade-in-up`}>
      <div className={`flex max-w-[70%] ${isOwnMessage ? 'flex-row-reverse' : 'flex-row'} items-end gap-2`}>
        {!isOwnMessage && (
          <img
            src={message.senderId?.profilePic || `https://ui-avatars.com/api/?name=${message.senderId?.fullName || 'User'}&background=4f46e5&color=fff`}
            alt=""
            className="w-8 h-8 rounded-full object-cover border-2 border-white/10"
          />
        )}
        
        <div className="relative group">
          {/* Message bubble */}
          <div
            className={`px-5 py-3 rounded-2xl ${
              isOwnMessage
                ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-br-none shadow-lg shadow-indigo-500/20'
                : 'bg-white/10 backdrop-blur-sm text-white rounded-bl-none border border-white/10 shadow-lg'
            }`}
          >
            <p className="text-sm leading-relaxed">{message.message}</p>
          </div>
          
          {/* Message metadata */}
          <div className={`flex items-center gap-1 mt-1 text-xs ${
            isOwnMessage ? 'justify-end' : 'justify-start'
          } opacity-0 group-hover:opacity-100 transition-opacity`}>
            <span className="text-indigo-300/70">{formatTime(message.createdAt)}</span>
            {isOwnMessage && (
              <span className="text-indigo-300/70">
                {message.seen ? (
                  <CheckCheck className="w-4 h-4 text-indigo-400" />
                ) : (
                  <Check className="w-4 h-4" />
                )}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Message;