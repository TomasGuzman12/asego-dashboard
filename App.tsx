
import React, { useEffect, useState } from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { supabase } from './lib/supabase';
import { Producer } from './types';

// Pages
import { Login } from './pages/Login';
import { Overview } from './pages/Overview';
import { Clients } from './pages/Clients';
import { Policies } from './pages/Policies';
import { Conversations } from './pages/Conversations';
import { LandingPage } from './pages/LandingPage';

// Components
import { Layout } from './components/Layout';

const App: React.FC = () => {
  const [producer, setProducer] = useState<Producer | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Initial Auth Check
    const checkUser = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        const { data } = await supabase
          .from('producers')
          .select('*')
          .eq('user_id', session.user.id)
          .single();
        if (data) setProducer(data);
      }
      setLoading(false);
    };

    checkUser();

    // Listen for Auth Changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        const { data } = await supabase
          .from('producers')
          .select('*')
          .eq('user_id', session.user.id)
          .single();
        if (data) setProducer(data);
      } else {
        setProducer(null);
      }
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  return (
    <Router>
      <Routes>
        {/* Public Landing Page */}
        <Route path="/p/:slug" element={<LandingPage />} />

        {/* Login */}
        <Route 
          path="/login" 
          element={producer ? <Navigate to="/" /> : <Login />} 
        />

        {/* Protected Dashboard Routes */}
        <Route
          path="/"
          element={
            producer ? (
              <Layout producer={producer}>
                <Overview producer={producer} />
              </Layout>
            ) : (
              <Navigate to="/login" />
            )
          }
        />
        <Route
          path="/clients"
          element={
            producer ? (
              <Layout producer={producer}>
                <Clients producer={producer} />
              </Layout>
            ) : (
              <Navigate to="/login" />
            )
          }
        />
        <Route
          path="/policies"
          element={
            producer ? (
              <Layout producer={producer}>
                <Policies producer={producer} />
              </Layout>
            ) : (
              <Navigate to="/login" />
            )
          }
        />
        <Route
          path="/conversations"
          element={
            producer ? (
              <Layout producer={producer}>
                <Conversations producer={producer} />
              </Layout>
            ) : (
              <Navigate to="/login" />
            )
          }
        />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
};

export default App;
