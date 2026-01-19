
import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Shield, Phone, MessageSquare, Info, ChevronRight, CheckCircle2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Producer } from '../types';

export const LandingPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [producer, setProducer] = useState<Producer | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducer = async () => {
      const { data } = await supabase
        .from('producers')
        .select('*')
        .eq('slug', slug)
        .single();
      
      if (data) setProducer(data);
      setLoading(false);
    };

    if (slug) fetchProducer();
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  if (!producer) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="text-center">
          <Shield className="h-12 w-12 text-gray-200 mx-auto mb-4" />
          <h1 className="text-xl font-bold text-gray-900">Producer Not Found</h1>
          <p className="text-gray-500 mt-2 font-medium">The page you are looking for does not exist.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white font-sans text-gray-900">
      {/* Navbar */}
      <nav className="border-b border-gray-100 sticky top-0 bg-white/80 backdrop-blur-md z-50">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Shield className="h-6 w-6 text-gray-900" />
            <span className="font-bold text-lg tracking-tight">InsureFlow</span>
          </div>
        </div>
      </nav>

      {/* Hero / Profile */}
      <section className="max-w-4xl mx-auto px-6 py-12 md:py-24">
        <div className="flex flex-col md:flex-row items-center gap-8 md:gap-12">
          <div className="w-48 h-48 md:w-64 md:h-64 flex-shrink-0">
            <img 
              src={producer.photo_url || `https://picsum.photos/seed/${producer.id}/400/400`} 
              alt={producer.full_name}
              className="w-full h-full object-cover rounded-3xl shadow-2xl border-4 border-white grayscale hover:grayscale-0 transition-all duration-700"
            />
          </div>
          <div className="flex-1 text-center md:text-left">
            <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 tracking-tight leading-tight">
              {producer.full_name}
            </h1>
            <p className="text-xl text-gray-500 font-medium mt-4 leading-relaxed">
              Licensed Insurance Producer
            </p>
            <div className="mt-8 prose prose-gray prose-lg">
              <p className="text-gray-600 leading-relaxed font-medium">
                {producer.bio || "Providing personalized insurance solutions for individuals and families. Committed to transparency, trust, and exceptional service."}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Actions */}
      <section className="bg-gray-50 py-16 md:py-24">
        <div className="max-w-4xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-center mb-12 tracking-tight">Direct Access</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <button className="flex items-center justify-between p-8 bg-white rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition-all group text-left">
              <div>
                <Shield className="h-8 w-8 text-gray-900 mb-4" />
                <h3 className="text-xl font-bold mb-2">Consult Your Policy</h3>
                <p className="text-gray-500 font-medium">Access your documents instantly.</p>
              </div>
              <ChevronRight className="h-6 w-6 text-gray-300 group-hover:text-gray-900 transition-colors" />
            </button>
            <a 
              href={`https://wa.me/${producer.phone.replace(/\D/g,'')}`}
              className="flex items-center justify-between p-8 bg-white rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition-all group text-left"
            >
              <div>
                <MessageSquare className="h-8 w-8 text-gray-900 mb-4" />
                <h3 className="text-xl font-bold mb-2">Talk via WhatsApp</h3>
                <p className="text-gray-500 font-medium">Direct line for urgent inquiries.</p>
              </div>
              <ChevronRight className="h-6 w-6 text-gray-300 group-hover:text-gray-900 transition-colors" />
            </a>
          </div>
        </div>
      </section>

      {/* AI Explanation */}
      <section className="py-16 md:py-24 max-w-4xl mx-auto px-6">
        <div className="bg-gray-900 text-white rounded-[2rem] p-10 md:p-16 relative overflow-hidden">
          <div className="relative z-10">
            <h2 className="text-3xl font-bold mb-6 tracking-tight">AI-Powered Assistance</h2>
            <p className="text-lg text-gray-400 font-medium mb-10 max-w-xl leading-relaxed">
              To ensure 24/7 service, I use a dedicated AI assistant that helps manage routine requests and policy information.
            </p>
            <div className="space-y-4">
              {[
                "Instant responses to basic policy questions",
                "Automated document retrieval assistance",
                "Seamless handover to personal attention when needed"
              ].map((text, i) => (
                <div key={i} className="flex items-start space-x-3">
                  <CheckCircle2 className="h-6 w-6 text-blue-400 flex-shrink-0 mt-0.5" />
                  <span className="font-bold text-gray-200">{text}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl -mr-20 -mt-20"></div>
        </div>
      </section>

      {/* Contact Info */}
      <footer className="border-t border-gray-100 py-16 bg-white">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-2xl font-bold mb-8 tracking-tight">Contact Information</h2>
          <div className="flex flex-col md:flex-row items-center justify-center gap-8 md:gap-12">
            <div className="flex items-center space-x-3">
              <Phone className="h-5 w-5 text-gray-400" />
              <span className="font-bold">{producer.phone}</span>
            </div>
            <div className="flex items-center space-x-3">
              <Shield className="h-5 w-5 text-gray-400" />
              <span className="font-bold">{producer.email}</span>
            </div>
          </div>
          <p className="mt-16 text-xs text-gray-400 font-bold uppercase tracking-widest">
            © {new Date().getFullYear()} {producer.full_name} | InsureFlow Platform
          </p>
        </div>
      </footer>
    </div>
  );
};
