
import React from 'react';
import { ChatMessage, MessageAuthor } from '../types';

interface MessageProps {
  message: ChatMessage;
}

const Message: React.FC<MessageProps> = ({ message }) => {
  const isModel = message.author === MessageAuthor.Model;
  return (
    <div className={`flex ${isModel ? 'justify-start' : 'justify-end'} mb-4`}>
      <div
        className={`max-w-prose p-3 rounded-xl ${
          isModel ? 'bg-gray-700 text-gray-100 rounded-bl-none' : 'bg-indigo-600 text-white rounded-br-none'
        }`}
      >
        <p className="text-sm whitespace-pre-wrap">{message.text}</p>
      </div>
    </div>
  );
};

export default Message;
