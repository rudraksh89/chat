import React, { useState, useEffect } from 'react';
import { Search, LogOut, MessageSquare, Users, Moon, Sun } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuthContext } from '../context/AuthContext';
import { useConversationContext } from '../context/ConversationContext';
import Conversation from './Conversation';
import LogoutModal from './LogoutModal';

const Sidebar = ({ socket, onlineUsers }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [darkMode, setDarkMode] = useState(true);
  const { authUser, setAuthUser } = useAuthContext();
  const { selectedConversation, setSelectedConversation } = useConversationContext();

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await axios.get('/api/users', { withCredentials: true });
        setUsers(response.data);
        setFilteredUsers(response.data);
      } catch (error) {
        toast.error('Failed to load users');
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  useEffect(() => {
    const filtered = users.filter(user =>
      user.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.username.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredUsers(filtered);
  }, [searchTerm, users]);

  const handleLogout = async () => {
    try {
      await axios.post('/api/auth/logout', {}, { withCredentials: true });
      setAuthUser(null);
      toast.success('See you soon! 👋');
    } catch (error) {
      toast.error('Logout failed');
    }
  };

  return (
    <>
      <div className="w-80 bg-gradient-to-b from-[#0f0c29] via-[#1a1a2e] to-[#16213e] border-r border-white/10 flex flex-col relative">
        {/* Simple decorative elements - FIXED */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/20 via-purple-500/20 to-pink-500/20"></div>
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-indigo-500 to-transparent"></div>
        </div>

        {/* User Profile */}
        <div className="p-6 border-b border-white/10 relative z-10">
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full blur opacity-60 animate-pulse"></div>
              <img
                src={authUser?.profilePic || `https://ui-avatars.com/api/?name=${authUser?.fullName}&background=4f46e5&color=fff&bold=true`}
                alt={authUser?.fullName}
                className="relative w-16 h-16 rounded-full object-cover border-2 border-white/20"
              />
              <span className="absolute bottom-1 right-1 w-3 h-3 bg-green-500 border-2 border-[#0f0c29] rounded-full"></span>
            </div>
            
            <div className="flex-1">
              <h3 className="text-white font-semibold text-lg">{authUser?.fullName}</h3>
              <p className="text-sm text-indigo-300">@{authUser?.username}</p>
            </div>
            
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 hover:bg-white/10 rounded-xl transition-all"
            >
              {darkMode ? (
                <Sun className="w-5 h-5 text-indigo-300 hover:text-white" />
              ) : (
                <Moon className="w-5 h-5 text-indigo-300 hover:text-white" />
              )}
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="p-4 relative z-10">
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-indigo-300 w-5 h-5 group-focus-within:text-white transition-colors" />
            <input
              type="text"
              placeholder="Search users..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-indigo-300/50 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all"
            />
          </div>
        </div>

        {/* Conversations */}
        <div className="flex-1 overflow-y-auto relative z-10">
          <div className="px-4 py-2">
            <h2 className="text-sm font-semibold text-indigo-300 uppercase tracking-wider flex items-center gap-2">
              <Users className="w-4 h-4" />
              Messages
            </h2>
          </div>
          
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="relative">
                <div className="w-8 h-8 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin"></div>
              </div>
            </div>
          ) : filteredUsers.length > 0 ? (
            filteredUsers.map((user) => (
              <Conversation
                key={user._id}
                user={user}
                isOnline={onlineUsers?.includes(user._id)}
                isSelected={selectedConversation?._id === user._id}
                onClick={() => setSelectedConversation(user)}
              />
            ))
          ) : (
            <div className="text-center py-12">
              <div className="bg-gradient-to-br from-indigo-500/10 to-purple-500/10 w-20 h-20 rounded-2xl mx-auto mb-4 flex items-center justify-center border border-white/10">
                <MessageSquare className="w-8 h-8 text-indigo-300/50" />
              </div>
              <p className="text-indigo-300">No users found</p>
              <p className="text-sm text-indigo-300/50 mt-1">Try a different search</p>
            </div>
          )}
        </div>

        {/* Logout button */}
        <div className="p-4 border-t border-white/10 relative z-10">
          <button
            onClick={() => setShowLogoutModal(true)}
            className="w-full py-3 px-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-indigo-300 hover:text-white font-medium transition-all flex items-center justify-center gap-2 group"
          >
            <LogOut className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            Logout
          </button>
        </div>
      </div>

      <LogoutModal
        isOpen={showLogoutModal}
        onClose={() => setShowLogoutModal(false)}
        onConfirm={handleLogout}
      />
    </>
  );
};

export default Sidebar;