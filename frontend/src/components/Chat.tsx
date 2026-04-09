import React, { useState, useEffect } from 'react';
import { io, Socket } from 'socket.io-client';
import { ChatBubbleLeftRightIcon, XMarkIcon } from '@heroicons/react/24/outline';

const Chat = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{content: string, senderId: string}[]>([]);
  const [input, setInput] = useState('');
  const [socket, setSocket] = useState<Socket | null>(null);
  const [canChat, setCanChat] = useState(false);

  useEffect(() => {
    const checkOrder = () => setCanChat(!!localStorage.getItem('token'));
    window.addEventListener('orderPlaced', checkOrder);
    checkOrder();
    return () => window.removeEventListener('orderPlaced', checkOrder);
  }, []);

  useEffect(() => {
    if (!isOpen || !canChat) return;
    const token = localStorage.getItem('token');
    if (!token) return;

    const newSocket = io('http://localhost:3001', { auth: { token } });
    newSocket.on('newMessage', (msg) => setMessages(prev => [...prev, msg]));
    setSocket(newSocket);
    return () => { newSocket.disconnect(); };
  }, [isOpen, canChat]);

  const sendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !socket) return;
    socket.emit('sendMessage', { content: input });
    setInput('');
  };

  return (
    <>
      <div className="fixed bottom-6 right-6 z-50">
        <button onClick={() => setIsOpen(!isOpen)} className="bg-black text-white p-4 rounded-full shadow-lg">
          {isOpen ? <XMarkIcon className="h-6 w-6" /> : <ChatBubbleLeftRightIcon className="h-6 w-6" />}
        </button>
      </div>
      {isOpen && (
        <div className="fixed bottom-24 right-6 w-80 h-96 bg-white border border-gray-200 shadow-xl z-50 flex flex-col rounded-t-lg">
          <div className="flex-1 p-4 overflow-y-auto bg-gray-50">
            {!canChat ? "Order needed." : messages.map((m, i) => <div key={i} className="mb-2">{m.content}</div>)}
          </div>
          <form onSubmit={sendMessage} className="p-3 border-t bg-white flex">
            <input type="text" value={input} onChange={e => setInput(e.target.value)} className="flex-1 border p-1" />
            <button type="submit" className="bg-black text-white px-3 ml-2">Send</button>
          </form>
        </div>
      )}
    </>
  );
};

export default Chat;
