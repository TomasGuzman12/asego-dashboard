
import React, { useEffect, useState } from 'react';
import { Plus, Search, ChevronRight, Mail, Phone, Hash, Users } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Producer, Client, Policy } from '../types';

interface ClientsProps {
  producer: Producer;
}

export const Clients: React.FC<ClientsProps> = ({ producer }) => {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [clientPolicies, setClientPolicies] = useState<Policy[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form State
  const [newClient, setNewClient] = useState({
    full_name: '',
    dni: '',
    phone: '',
    email: '',
  });

  const fetchClients = async () => {
    const { data } = await supabase
      .from('clients')
      .select('*')
      .eq('producer_id', producer.id)
      .order('full_name');
    if (data) setClients(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchClients();
  }, [producer.id]);

  const fetchClientDetails = async (client: Client) => {
    setSelectedClient(client);
    const { data } = await supabase
      .from('policies')
      .select('*')
      .eq('client_id', client.id);
    if (data) setClientPolicies(data);
  };

  const handleCreateClient = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabase
      .from('clients')
      .insert([{ ...newClient, producer_id: producer.id }]);
    
    if (!error) {
      setIsModalOpen(false);
      setNewClient({ full_name: '', dni: '', phone: '', email: '' });
      fetchClients();
    }
  };

  const filteredClients = clients.filter(c => 
    c.full_name.toLowerCase().includes(search.toLowerCase()) || 
    c.dni.includes(search)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-gray-900">Clients</h1>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center px-4 py-2 bg-gray-900 text-white rounded-lg font-bold hover:bg-gray-800 transition-colors"
        >
          <Plus className="mr-2 h-5 w-5" />
          Add Client
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Client List */}
        <div className="lg:col-span-1 space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input 
              type="text"
              placeholder="Search by name or DNI"
              className="w-full pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-900"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
            {loading ? (
              <div className="p-8 text-center text-gray-500">Loading...</div>
            ) : filteredClients.length === 0 ? (
              <div className="p-8 text-center text-gray-500">No clients found</div>
            ) : (
              <ul className="divide-y divide-gray-100">
                {filteredClients.map((client) => (
                  <li key={client.id}>
                    <button 
                      onClick={() => fetchClientDetails(client)}
                      className={`w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors text-left ${selectedClient?.id === client.id ? 'bg-gray-50 border-l-4 border-gray-900' : ''}`}
                    >
                      <div>
                        <p className="text-sm font-bold text-gray-900">{client.full_name}</p>
                        <p className="text-xs text-gray-500 font-medium">DNI: {client.dni}</p>
                      </div>
                      <ChevronRight className="h-4 w-4 text-gray-300" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Client Detail */}
        <div className="lg:col-span-2">
          {selectedClient ? (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden h-full">
              <div className="p-6 border-b border-gray-100">
                <h2 className="text-xl font-bold text-gray-900">{selectedClient.full_name}</h2>
                <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center text-sm text-gray-600">
                    <Hash className="mr-3 h-4 w-4 text-gray-400" />
                    <span className="font-medium">DNI: {selectedClient.dni}</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <Phone className="mr-3 h-4 w-4 text-gray-400" />
                    <span className="font-medium">{selectedClient.phone}</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <Mail className="mr-3 h-4 w-4 text-gray-400" />
                    <span className="font-medium">{selectedClient.email}</span>
                  </div>
                </div>
              </div>

              <div className="p-6">
                <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-4">Related Policies</h3>
                {clientPolicies.length === 0 ? (
                  <div className="text-center py-8 bg-gray-50 rounded-xl border border-dashed border-gray-200">
                    <p className="text-sm text-gray-500 font-medium">No policies registered for this client</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {clientPolicies.map((policy) => (
                      <div key={policy.id} className="p-4 border border-gray-100 rounded-xl flex items-center justify-between">
                        <div>
                          <p className="text-sm font-bold text-gray-900">{policy.product_type} - {policy.insurer}</p>
                          <p className="text-xs text-gray-500 font-medium">#{policy.policy_number}</p>
                        </div>
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                          policy.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                        }`}>
                          {policy.status.toUpperCase()}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-gray-100 border-dashed p-12 text-center h-full flex flex-col justify-center items-center">
              {/* Fixed: Users icon is now imported correctly */}
              <Users className="h-12 w-12 text-gray-200 mb-4" />
              <p className="text-gray-500 font-medium">Select a client to view details</p>
            </div>
          )}
        </div>
      </div>

      {/* Add Client Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black bg-opacity-50" onClick={() => setIsModalOpen(false)}></div>
          <div className="relative bg-white rounded-2xl w-full max-w-md p-8 shadow-xl">
            <h2 className="text-xl font-bold text-gray-900 mb-6">New Client</h2>
            <form onSubmit={handleCreateClient} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Full Name</label>
                <input 
                  required
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900"
                  value={newClient.full_name}
                  onChange={e => setNewClient({...newClient, full_name: e.target.value})}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">DNI</label>
                  <input 
                    required
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900"
                    value={newClient.dni}
                    onChange={e => setNewClient({...newClient, dni: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Phone</label>
                  <input 
                    required
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900"
                    value={newClient.phone}
                    onChange={e => setNewClient({...newClient, phone: e.target.value})}
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Email</label>
                <input 
                  required
                  type="email"
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900"
                  value={newClient.email}
                  onChange={e => setNewClient({...newClient, email: e.target.value})}
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 px-4 py-2 border border-gray-200 rounded-lg font-bold text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="flex-1 px-4 py-2 bg-gray-900 text-white rounded-lg font-bold hover:bg-gray-800"
                >
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
