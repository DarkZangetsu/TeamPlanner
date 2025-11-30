import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

// Pages
import Connexion from './pages/Connexion';
import TableauDeBord from './pages/TableauDeBord';
import GestionAgents from './pages/GestionAgents';
import GestionAbsences from './pages/GestionAbsences';
import PlanningMensuel from './pages/PlanningMensuel';
import Historique from './pages/Historique';
import Parametres from './pages/Parametres';

// Layout
import Layout from './components/layout/Layout';

// Context & Store
import { useAuthStore } from './store/authStore';

// Composant de route protégée
function RouteProtegee({ children }) {
  const { estAuthentifie } = useAuthStore();
  
  if (!estAuthentifie()) {
    return <Navigate to="/connexion" replace />;
  }
  
  return children;
}

function App() {
  return (
    <>
      <Router>
        <Routes>
          {/* Route de connexion */}
          <Route path="/connexion" element={<Connexion />} />
          
          {/* Routes protégées avec layout */}
          <Route
            path="/*"
            element={
              <RouteProtegee>
                <Layout>
                  <Routes>
                    <Route path="/" element={<Navigate to="/tableau-de-bord" replace />} />
                    <Route path="/tableau-de-bord" element={<TableauDeBord />} />
                    <Route path="/agents" element={<GestionAgents />} />
                    <Route path="/absences" element={<GestionAbsences />} />
                    <Route path="/planning" element={<PlanningMensuel />} />
                    <Route path="/historique" element={<Historique />} />
                    <Route path="/parametres" element={<Parametres />} />
                  </Routes>
                </Layout>
              </RouteProtegee>
            }
          />
        </Routes>
      </Router>
      
      {/* Toast notifications */}
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#fff',
            color: '#374151',
          },
          success: {
            iconTheme: {
              primary: '#0ea5e9',
              secondary: '#fff',
            },
          },
          error: {
            iconTheme: {
              primary: '#ef4444',
              secondary: '#fff',
            },
          },
        }}
      />
    </>
  );
}

export default App;

