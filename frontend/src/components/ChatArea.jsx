import React, { useState, useEffect, useRef } from 'react';
import { Send, Phone, Video, MoreVertical, ArrowLeft, MessageSquare, Heart, Image, Smile } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuthContext } from '../context/AuthContext';
import { useConversationContext } from '../context/ConversationContext';
import Message from './Message';
import TypingIndicator from './TypingIndicator';

const ChatArea = ({ socket }) => {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [typingUsers, setTypingUsers] = useState(new Set());
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  
  const { authUser } = useAuthContext();
  const { selectedConversation, setSelectedConversation } = useConversationContext();

  useEffect(() => {
    const fetchMessages = async () => {
      if (!selectedConversation) return;
      setLoading(true);
      try {
        const response = await axios.get(`/api/messages/${selectedConversation._id}`, {
          withCredentials: true
        });
        setMessages(response.data);
      } catch (error) {
        toast.error('Failed to load messages');
      } finally {
        setLoading(false);
      }
    };
    fetchMessages();
  }, [selectedConversation]);

  useEffect(() => {
    if (!socket) return;

    const handleNewMessage = (message) => {
      if (message.senderId === selectedConversation?._id || 
          message.receiverId === selectedConversation?._id) {
        setMessages(prev => {
          const exists = prev.some(m => m._id === message._id);
          if (exists) return prev;
          return [...prev, message];
        });
      }
    };

    const handleTyping = ({ userId, isTyping }) => {
      if (userId === selectedConversation?._id) {
        setTypingUsers(prev => {
          const newSet = new Set(prev);
          if (isTyping) {
            newSet.add(userId);
          } else {
            newSet.delete(userId);
          }
          return newSet;
        });
      }
    };

    socket.on('newMessage', handleNewMessage);
    socket.on('typing', handleTyping);

    return () => {
      socket.off('newMessage', handleNewMessage);
      socket.off('typing', handleTyping);
    };
  }, [socket, selectedConversation]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleTyping = () => {
    if (!socket || !selectedConversation) return;

    if (!isTyping) {
      setIsTyping(true);
      socket.emit('typing', {
        receiverId: selectedConversation._id,
        isTyping: true
      });
    }

    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
      socket.emit('typing', {
        receiverId: selectedConversation._id,
        isTyping: false
      });
    }, 1000);
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedConversation || sending) return;

    setSending(true);
    const messageContent = newMessage;
    setNewMessage('');

    try {
      const response = await axios.post(
        `/api/messages/send/${selectedConversation._id}`,
        { message: messageContent },
        { withCredentials: true }
      );

      const newMessageData = response.data;
      setMessages(prev => [...prev, newMessageData]);
      
      if (socket) {
        socket.emit('sendMessage', {
          ...newMessageData,
          receiverId: selectedConversation._id
        });
      }
    } catch (error) {
      toast.error('Failed to send message');
      setNewMessage(messageContent);
    } finally {
      setSending(false);
    }
  };

  if (!selectedConversation) return null;

  return (
    <div className="flex-1 flex flex-col bg-gradient-to-br from-gray-900 via-[#1a1a2e] to-[#16213e] relative">
      {/* Simple decorative elements */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/20 via-purple-500/20 to-pink-500/20"></div>
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-indigo-500 to-transparent"></div>
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-purple-500 to-transparent"></div>
      </div>

      {/* Chat Header */}
      <div className="h-20 px-6 flex items-center justify-between bg-white/5 backdrop-blur-xl border-b border-white/10 relative z-10">
        <div className="flex items-center gap-4">
          <button
            onClick={() => setSelectedConversation(null)}
            className="lg:hidden p-2 hover:bg-white/10 rounded-xl transition-all"
          >
            <ArrowLeft className="w-5 h-5 text-white/70" />
          </button>
          
          <div className="relative">
            <img
              src={selectedConversation?.profilePic || `https://ui-avatars.com/api/?name=${selectedConversation?.fullName}&background=4f46e5&color=fff&bold=true`}
              alt={selectedConversation?.fullName}
              className="w-12 h-12 rounded-full object-cover border-2 border-white/20"
            />
            <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-gray-900 rounded-full"></span>
          </div>
          
          <div>
            <h2 className="text-white font-semibold text-lg">{selectedConversation?.fullName}</h2>
            <p className="text-xs text-indigo-300">@{selectedConversation?.username}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button className="p-3 hover:bg-white/10 rounded-xl transition-all group">
            <Phone className="w-5 h-5 text-indigo-300 group-hover:text-white group-hover:scale-110 transition-all" />
          </button>
          <button className="p-3 hover:bg-white/10 rounded-xl transition-all group">
            <Video className="w-5 h-5 text-indigo-300 group-hover:text-white group-hover:scale-110 transition-all" />
          </button>
          <button className="p-3 hover:bg-white/10 rounded-xl transition-all group">
            <MoreVertical className="w-5 h-5 text-indigo-300 group-hover:text-white group-hover:scale-110 transition-all" />
          </button>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {loading ? (
          <div className="flex justify-center items-center h-full">
            <div className="relative">
              <div className="w-12 h-12 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin"></div>
            </div>
          </div>
        ) : messages.length > 0 ? (
          messages.map((message, index) => (
            <Message
              key={message._id || index}
              message={message}
              isOwnMessage={message.senderId === authUser._id}
            />
          ))
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="relative mb-6">
              <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-6 rounded-2xl shadow-2xl">
                <MessageSquare className="w-12 h-12 text-white" />
              </div>
            </div>
            <h3 className="text-white text-xl font-semibold mb-2">No messages yet</h3>
            <p className="text-indigo-300 max-w-xs">Send a message to start the conversation with {selectedConversation?.fullName}</p>
            
            {/* Suggested messages */}
            <div className="flex gap-3 mt-6">
              {['Hi!', 'Hello 👋', 'How are you?'].map((suggestion, i) => (
                <button
                  key={i}
                  onClick={() => setNewMessage(suggestion)}
                  className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-indigo-200 text-sm transition-all hover:scale-105"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        )}
        
        {typingUsers.size > 0 && (
          <TypingIndicator name={selectedConversation?.fullName} />
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Message Input */}
      <form onSubmit={handleSendMessage} className="p-4 bg-white/5 backdrop-blur-xl border-t border-white/10 relative z-10">
        <div className="flex items-center gap-3 max-w-5xl mx-auto">
          <button type="button" className="p-2 hover:bg-white/10 rounded-lg transition-all group">
            <Image className="w-5 h-5 text-indigo-300 group-hover:text-white group-hover:scale-110" />
          </button>
          <button type="button" className="p-2 hover:bg-white/10 rounded-lg transition-all group">
            <Smile className="w-5 h-5 text-indigo-300 group-hover:text-white group-hover:scale-110" />
          </button>
          
          <div className="flex-1 relative">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => {
                setNewMessage(e.target.value);
                handleTyping();
              }}
              placeholder={`Message ${selectedConversation?.fullName}...`}
              className="w-full px-6 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-indigo-300/50 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all"
            />
          </div>
          
          <button
            type="submit"
            disabled={!newMessage.trim() || sending}
            className="relative group p-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 rounded-xl text-white disabled:opacity-50 disabled:cursor-not-allowed transition-all transform hover:scale-105 active:scale-95"
          >
            {sending ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
            ) : (
              <Send className="w-5 h-5 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
            )}
          </button>
          
          <button type="button" className="p-2 hover:bg-white/10 rounded-lg transition-all group">
            <Heart className="w-5 h-5 text-indigo-300 group-hover:text-pink-400 group-hover:scale-110 transition-all" />
          </button>
        </div>
      </form>
    </div>
  );
};

export default ChatArea;