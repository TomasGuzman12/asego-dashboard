
import React, { useEffect, useState } from 'react';
import { Users, ShieldCheck, MessageSquare, TrendingUp } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Producer } from '../types';

interface OverviewProps {
  producer: Producer;
}

export const Overview: React.FC<OverviewProps> = ({ producer }) => {
  const [stats, setStats] = useState({
    clients: 0,
    policies: 0,
    conversations: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      const [clientsRes, policiesRes, convsRes] = await Promise.all([
        supabase.from('clients').select('*', { count: 'exact', head: true }).eq('producer_id', producer.id),
        supabase.from('policies').select('*', { count: 'exact', head: true }).eq('producer_id', producer.id).eq('status', 'active'),
        supabase.from('conversations').select('*', { count: 'exact', head: true }).eq('producer_id', producer.id),
      ]);

      setStats({
        clients: clientsRes.count || 0,
        policies: policiesRes.count || 0,
        conversations: convsRes.count || 0,
      });
      setLoading(false);
    };

    fetchStats();
  }, [producer.id]);

  const cards = [
    { name: 'Total Clients', value: stats.clients, icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
    { name: 'Active Policies', value: stats.policies, icon: ShieldCheck, color: 'text-green-600', bg: 'bg-green-50' },
    { name: 'Total Conversations', value: stats.conversations, icon: MessageSquare, color: 'text-purple-600', bg: 'bg-purple-50' },
  ];

  if (loading) {
    return (
      <div className="animate-pulse space-y-8">
        <div className="h-8 w-48 bg-gray-200 rounded"></div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => <div key={i} className="h-32 bg-gray-200 rounded-2xl"></div>)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Welcome back, {producer.full_name.split(' ')[0]}</h1>
        <p className="text-gray-500 mt-1 font-medium">Here's what's happening with your business today.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {cards.map((card) => (
          <div key={card.name} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-start justify-between">
            <div>
              <p className="text-sm font-semibold text-gray-500 uppercase tracking-wider">{card.name}</p>
              <p className="mt-2 text-3xl font-bold text-gray-900">{card.value}</p>
            </div>
            <div className={`p-3 rounded-xl ${card.bg}`}>
              <card.icon className={`h-6 w-6 ${card.color}`} />
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-gray-900 flex items-center">
            <TrendingUp className="mr-2 h-5 w-5 text-gray-400" />
            Performance Insight
          </h2>
        </div>
        <div className="text-center py-12 px-4">
          <p className="text-gray-500 max-w-sm mx-auto font-medium">
            Your client base has grown consistently this month. Keep up the high level of service to maintain retention.
          </p>
        </div>
      </div>
    </div>
  );
};
