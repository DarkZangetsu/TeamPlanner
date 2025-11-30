import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  CalendarOff, 
  Calendar, 
  History, 
  Settings
} from 'lucide-react';
import logo from '../../assets/logo.jpeg';

const menuItems = [
  {
    titre: 'Tableau de bord',
    chemin: '/tableau-de-bord',
    icone: LayoutDashboard,
  },
  {
    titre: 'Gestion des agents',
    chemin: '/agents',
    icone: Users,
  },
  {
    titre: 'Gestion des absences',
    chemin: '/absences',
    icone: CalendarOff,
  },
  {
    titre: 'Planning du mois',
    chemin: '/planning',
    icone: Calendar,
  },
  {
    titre: 'Historique',
    chemin: '/historique',
    icone: History,
  },
  {
    titre: 'Paramètres',
    chemin: '/parametres',
    icone: Settings,
  },
];

function Sidebar() {
  const location = useLocation();

  return (
    <div className="w-64 bg-bleu-fonce-500 text-white flex flex-col">
      {/* Logo et titre */}
      <div className="p-6 border-b border-bleu-fonce-600">
        <div className="flex items-center space-x-3">
          <div className="flex-shrink-0">
            <img 
              src={logo} 
              alt="ASECNA Logo" 
              className="w-12 h-12 object-contain rounded-lg"
            />
          </div>
          <div>
            <h1 className="text-lg font-bold">Planning ATC</h1>
            <p className="text-xs text-gris-300">Gestion des plannings</p>
          </div>
        </div>
      </div>

      {/* Menu de navigation */}
      <nav className="flex-1 px-3 py-6 space-y-1 overflow-y-auto">
        {menuItems.map((item) => {
          const Icone = item.icone;
          const estActif = location.pathname === item.chemin;

          return (
            <Link
              key={item.chemin}
              to={item.chemin}
              className={`
                flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors
                ${estActif
                  ? 'bg-bleu-ciel-500 text-white'
                  : 'text-gris-200 hover:bg-bleu-fonce-600'
                }
              `}
            >
              <Icone className="w-5 h-5" />
              <span className="font-medium">{item.titre}</span>
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-bleu-fonce-600">
        <p className="text-xs text-gris-300 text-center">
          © 2025 Planning ATC
        </p>
      </div>
    </div>
  );
}

export default Sidebar;

