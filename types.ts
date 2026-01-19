
export interface Producer {
  id: string;
  user_id: string;
  full_name: string;
  phone: string;
  email: string;
  bio: string;
  photo_url: string;
  slug: string;
}

export interface Client {
  id: string;
  producer_id: string;
  full_name: string;
  dni: string;
  phone: string;
  email: string;
}

export enum PolicyStatus {
  ACTIVE = 'active',
  EXPIRED = 'expired'
}

export interface Policy {
  id: string;
  producer_id: string;
  client_id: string;
  policy_number: string;
  insurer: string;
  product_type: string;
  status: PolicyStatus;
  start_date: string;
  end_date: string;
  policy_file_url: string;
}

export interface Conversation {
  id: string;
  producer_id: string;
  client_id: string;
  channel: 'whatsapp' | 'email' | 'web';
  created_at: string;
  last_message_at: string;
  client?: Client;
}

export interface Message {
  id: string;
  conversation_id: string;
  sender: 'producer' | 'client' | 'ai';
  text: string;
  created_at: string;
}

export interface AppState {
  producer: Producer | null;
  loading: boolean;
}
