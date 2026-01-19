
import React, { useEffect, useState } from 'react';
import { Search, MessageCircle, Clock, User } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Producer, Conversation, Message, Client } from '../types';

interface ConversationsProps {
  producer: Producer;
}

export const Conversations: React.FC<ConversationsProps> = ({ producer }) => {
  const [conversations, setConversations] = useState<(Conversation & { client: Client })[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedConv, setSelectedConv] = useState<(Conversation & { client: Client }) | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);

  const fetchConversations = async () => {
    const { data } = await supabase
      .from('conversations')
      .select('*, client:clients(*)')
      .eq('producer_id', producer.id)
      .order('last_message_at', { ascending: false });
    
    if (data) setConversations(data as any);
    setLoading(false);
  };

  const fetchMessages = async (conv: Conversation & { client: Client }) => {
    setSelectedConv(conv);
    const { data } = await supabase
      .from('messages')
      .select('*')
      .eq('conversation_id', conv.id)
      .order('created_at', { ascending: true });
    
    if (data) setMessages(data);
  };

  useEffect(() => {
    fetchConversations();
  }, [producer.id]);

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Conversations</h1>

      <div className="flex-1 flex flex-col md:flex-row gap-6 overflow-hidden">
        {/* Conversation List */}
        <div className="w-full md:w-80 flex flex-col bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-gray-50">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input 
                type="text"
                placeholder="Search chats"
                className="w-full pl-10 pr-4 py-2 bg-gray-50 border-none rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-900"
              />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto">
            {loading ? (
              <div className="p-8 text-center text-gray-500 text-sm font-medium">Loading chats...</div>
            ) : conversations.length === 0 ? (
              <div className="p-8 text-center text-gray-500 text-sm font-medium">No conversations yet</div>
            ) : (
              <ul className="divide-y divide-gray-50">
                {conversations.map((conv) => (
                  <li key={conv.id}>
                    <button 
                      onClick={() => fetchMessages(conv)}
                      className={`w-full p-4 flex items-start text-left hover:bg-gray-50 transition-colors ${selectedConv?.id === conv.id ? 'bg-gray-50 border-l-4 border-gray-900' : ''}`}
                    >
                      <div className="bg-gray-100 p-2 rounded-lg mr-3">
                        <User className="h-5 w-5 text-gray-500" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-bold text-gray-900 truncate">{conv.client.full_name}</p>
                          <span className="text-[10px] text-gray-400 font-bold uppercase tracking-tighter">
                            {conv.channel}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 font-medium truncate mt-0.5">
                          {new Date(conv.last_message_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Message Viewer */}
        <div className="flex-1 bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden flex flex-col">
          {selectedConv ? (
            <>
              <div className="p-4 border-b border-gray-50 bg-white sticky top-0 flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-gray-900 rounded-full flex items-center justify-center text-white font-bold mr-3">
                    {selectedConv.client.full_name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-gray-900">{selectedConv.client.full_name}</h3>
                    <p className="text-xs text-gray-500 font-medium">Viewing history only</p>
                  </div>
                </div>
              </div>
              
              <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50">
                {messages.map((msg) => (
                  <div 
                    key={msg.id}
                    className={`flex ${msg.sender === 'producer' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`
                      max-w-[80%] px-4 py-2 rounded-2xl text-sm shadow-sm
                      ${msg.sender === 'producer' 
                        ? 'bg-gray-900 text-white rounded-tr-none' 
                        : msg.sender === 'ai'
                          ? 'bg-blue-600 text-white rounded-tl-none'
                          : 'bg-white text-gray-900 border border-gray-200 rounded-tl-none'}
                    `}>
                      <p className="font-medium">{msg.text}</p>
                      <span className={`text-[10px] mt-1 block font-bold uppercase tracking-tighter ${msg.sender === 'client' ? 'text-gray-400' : 'text-gray-300 opacity-60'}`}>
                        {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        {msg.sender === 'ai' ? ' • AI ASSISTANT' : ''}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-4 border-t border-gray-50 bg-gray-50">
                <div className="text-center p-3 bg-white rounded-lg border border-gray-100 text-xs text-gray-400 font-bold uppercase tracking-widest">
                  Direct replies are currently disabled
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-12 text-center text-gray-500">
              <MessageCircle className="h-12 w-12 text-gray-100 mb-4" />
              <p className="font-bold text-gray-400">Select a conversation to view message history</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
