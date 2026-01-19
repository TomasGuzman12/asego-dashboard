
import React, { useEffect, useState } from 'react';
import { Plus, Search, FileText, ExternalLink, Calendar } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Producer, Policy, Client, PolicyStatus } from '../types';

interface PoliciesProps {
  producer: Producer;
}

export const Policies: React.FC<PoliciesProps> = ({ producer }) => {
  const [policies, setPolicies] = useState<(Policy & { client: Client })[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form State
  const [newPolicy, setNewPolicy] = useState({
    client_id: '',
    policy_number: '',
    insurer: '',
    product_type: '',
    status: PolicyStatus.ACTIVE,
    start_date: '',
    end_date: '',
  });

  const fetchData = async () => {
    const { data: policiesData } = await supabase
      .from('policies')
      .select('*, client:clients(*)')
      .eq('producer_id', producer.id)
      .order('end_date', { ascending: true });
    
    const { data: clientsData } = await supabase
      .from('clients')
      .select('*')
      .eq('producer_id', producer.id)
      .order('full_name');

    if (policiesData) setPolicies(policiesData as any);
    if (clientsData) setClients(clientsData);
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, [producer.id]);

  const handleCreatePolicy = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabase
      .from('policies')
      .insert([{ ...newPolicy, producer_id: producer.id }]);
    
    if (!error) {
      setIsModalOpen(false);
      setNewPolicy({
        client_id: '',
        policy_number: '',
        insurer: '',
        product_type: '',
        status: PolicyStatus.ACTIVE,
        start_date: '',
        end_date: '',
      });
      fetchData();
    }
  };

  const filteredPolicies = policies.filter(p => 
    p.policy_number.includes(search) || 
    p.client.full_name.toLowerCase().includes(search.toLowerCase()) ||
    p.insurer.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-gray-900">Policies</h1>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center px-4 py-2 bg-gray-900 text-white rounded-lg font-bold hover:bg-gray-800 transition-colors"
        >
          <Plus className="mr-2 h-5 w-5" />
          Create Policy
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex items-center">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input 
              type="text"
              placeholder="Search by number, client, or insurer"
              className="w-full pl-10 pr-4 py-2 bg-gray-50 border-none rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-900"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Client</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Policy Details</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Dates</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr><td colSpan={5} className="px-6 py-12 text-center text-gray-500 font-medium">Loading policies...</td></tr>
              ) : filteredPolicies.length === 0 ? (
                <tr><td colSpan={5} className="px-6 py-12 text-center text-gray-500 font-medium">No policies found</td></tr>
              ) : (
                filteredPolicies.map((policy) => (
                  <tr key={policy.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <p className="text-sm font-bold text-gray-900">{policy.client.full_name}</p>
                      <p className="text-xs text-gray-500 font-medium">{policy.client.email}</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm font-bold text-gray-900">{policy.product_type}</p>
                      <div className="flex items-center text-xs text-gray-500 font-medium mt-1">
                        <span className="bg-gray-100 px-1.5 py-0.5 rounded mr-2">{policy.insurer}</span>
                        #{policy.policy_number}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center text-xs font-medium text-gray-600">
                        <Calendar className="mr-2 h-3 w-3 text-gray-400" />
                        {new Date(policy.start_date).toLocaleDateString()} - {new Date(policy.end_date).toLocaleDateString()}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                        policy.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                      }`}>
                        {policy.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button className="p-2 text-gray-400 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors">
                        <FileText className="h-5 w-5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Policy Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black bg-opacity-50" onClick={() => setIsModalOpen(false)}></div>
          <div className="relative bg-white rounded-2xl w-full max-w-2xl p-8 shadow-xl">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Create New Policy</h2>
            <form onSubmit={handleCreatePolicy} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Client</label>
                  <select 
                    required
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900"
                    value={newPolicy.client_id}
                    onChange={e => setNewPolicy({...newPolicy, client_id: e.target.value})}
                  >
                    <option value="">Select a client</option>
                    {clients.map(c => <option key={c.id} value={c.id}>{c.full_name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Policy Number</label>
                  <input 
                    required
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900"
                    value={newPolicy.policy_number}
                    onChange={e => setNewPolicy({...newPolicy, policy_number: e.target.value})}
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Insurer</label>
                  <input 
                    required
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900"
                    value={newPolicy.insurer}
                    onChange={e => setNewPolicy({...newPolicy, insurer: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Product Type</label>
                  <input 
                    required
                    placeholder="e.g. Life, Car, Health"
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900"
                    value={newPolicy.product_type}
                    onChange={e => setNewPolicy({...newPolicy, product_type: e.target.value})}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Start Date</label>
                  <input 
                    required
                    type="date"
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900"
                    value={newPolicy.start_date}
                    onChange={e => setNewPolicy({...newPolicy, start_date: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">End Date</label>
                  <input 
                    required
                    type="date"
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900"
                    value={newPolicy.end_date}
                    onChange={e => setNewPolicy({...newPolicy, end_date: e.target.value})}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Upload Policy PDF</label>
                <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-200 border-dashed rounded-lg hover:border-gray-900 transition-colors cursor-pointer group">
                  <div className="space-y-1 text-center">
                    <FileText className="mx-auto h-12 w-12 text-gray-300 group-hover:text-gray-400" />
                    <div className="flex text-sm text-gray-600 font-medium">
                      <span>Click to upload a file</span>
                      <input id="file-upload" name="file-upload" type="file" className="sr-only" />
                    </div>
                    <p className="text-xs text-gray-400">PDF up to 10MB</p>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 px-4 py-3 border border-gray-200 rounded-lg font-bold text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="flex-1 px-4 py-3 bg-gray-900 text-white rounded-lg font-bold hover:bg-gray-800"
                >
                  Save Policy
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
