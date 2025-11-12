
import React, { useState, useEffect, useRef } from 'react';
import { ChatMessage, MessageAuthor } from '../types';
import Message from './Message';
import { SendIcon } from './icons';
import Spinner from './Spinner';
import { startChat } from '../services/geminiService';
import { Chat } from '@google/genai';

const Chatbot: React.FC = () => {
  const [chat, setChat] = useState<Chat | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setChat(startChat());
    setMessages([{ author: MessageAuthor.Model, text: "Hello! How can I help you today?" }]);
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading || !chat) return;

    const userMessage: ChatMessage = { author: MessageAuthor.User, text: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const stream = await chat.sendMessageStream({ message: input });
      
      let modelResponse = '';
      setMessages((prev) => [...prev, { author: MessageAuthor.Model, text: '' }]);

      for await (const chunk of stream) {
        modelResponse += chunk.text;
        setMessages((prev) => {
            const newMessages = [...prev];
            newMessages[newMessages.length - 1].text = modelResponse;
            return newMessages;
        });
      }
    } catch (error) {
      console.error('Error sending message:', error);
      setMessages((prev) => [...prev, { author: MessageAuthor.Model, text: 'Sorry, something went wrong.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col w-full h-full max-h-[calc(100vh-150px)] bg-gray-800 rounded-lg shadow-xl overflow-hidden">
      <div className="flex-grow p-6 overflow-y-auto">
        {messages.map((msg, index) => (
          <Message key={index} message={msg} />
        ))}
        {isLoading && messages[messages.length-1].author === MessageAuthor.User && (
           <div className="flex justify-start mb-4">
             <div className="bg-gray-700 p-3 rounded-lg rounded-bl-none">
              <Spinner />
             </div>
           </div>
        )}
        <div ref={messagesEndRef} />
      </div>
      <div className="p-4 bg-gray-900/50 border-t border-gray-700">
        <div className="flex items-center bg-gray-700 rounded-full">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Type your message..."
            className="w-full bg-transparent p-4 pl-6 text-white placeholder-gray-400 focus:outline-none"
            disabled={isLoading}
          />
          <button
            onClick={handleSend}
            disabled={isLoading || !input.trim()}
            className="p-3 m-1 rounded-full bg-indigo-600 text-white disabled:bg-gray-600 hover:bg-indigo-500 transition-colors"
          >
            {isLoading ? <Spinner className="w-6 h-6"/> : <SendIcon className="w-6 h-6" />}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Chatbot;
