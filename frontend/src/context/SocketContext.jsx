import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
  const { user } = useAuth();
  const [socket, setSocket] = useState(null);
  const [notifications, setNotifications] = useState([
    {
      id: '1',
      title: 'Welcome to Printo Cards and Technologies ERP-CRM',
      message: 'System initialization baseline successfully deployed.',
      time: 'Just now',
      read: false,
      type: 'system'
    }
  ]);
  const [unreadCount, setUnreadCount] = useState(1);

  useEffect(() => {
    if (!user) return;

    const socketUrl = import.meta.env.DEV ? 'http://localhost:5000' : '/';
    const s = io(socketUrl, {
      transports: ['websocket', 'polling'],
      withCredentials: true
    });

    s.on('connect', () => {
      console.log('[Socket Connected]:', s.id);
      s.emit('join_user', user._id || user.id);
      if (user.departmentId?.code) {
        s.emit('join_department', user.departmentId.code);
      }
    });

    s.on('notification', (data) => {
      setNotifications((prev) => [
        {
          id: Date.now().toString(),
          title: data.title || 'Notification',
          message: data.message,
          time: 'Just now',
          read: false,
          type: data.type || 'info'
        },
        ...prev
      ]);
      setUnreadCount((c) => c + 1);
    });

    setSocket(s);

    return () => {
      s.disconnect();
    };
  }, [user]);

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    setUnreadCount(0);
  };

  return (
    <SocketContext.Provider value={{ socket, notifications, unreadCount, markAllRead }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);
