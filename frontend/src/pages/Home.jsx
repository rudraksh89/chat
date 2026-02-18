import React, { useEffect, useState } from 'react';
import { useAuthContext } from '../context/AuthContext';
import { useConversationContext } from '../context/ConversationContext';
import Sidebar from '../components/Sidebar';
import ChatArea from '../components/ChatArea';
import WelcomeScreen from '../components/WelcomeScreen';
import io from 'socket.io-client';

const Home = () => {
  const { selectedConversation } = useConversationContext();
  const { authUser } = useAuthContext();
  const [socket, setSocket] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);

  useEffect(() => {
    if (authUser) {
      console.log('Connecting socket for user:', authUser._id);
      
      const socketInstance = io('http://localhost:5000', {
        query: { userId: authUser._id },
        transports: ['websocket'],
        withCredentials: true
      });

      socketInstance.on('connect', () => {
        console.log('Socket connected:', socketInstance.id);
      });

      socketInstance.on('connect_error', (error) => {
        console.error('Socket connection error:', error);
      });

      socketInstance.on('getOnlineUsers', (users) => {
        console.log('Online users:', users);
        setOnlineUsers(users);
      });

      setSocket(socketInstance);

      return () => {
        console.log('Disconnecting socket');
        socketInstance.disconnect();
      };
    }
  }, [authUser]);

  if (!authUser) {
    return <div>Loading...</div>;
  }

  return (
    <div className="flex h-screen bg-gray-900">
      <Sidebar socket={socket} onlineUsers={onlineUsers} />
      {selectedConversation ? (
        <ChatArea socket={socket} />
      ) : (
        <WelcomeScreen />
      )}
    </div>
  );
};

export default Home;