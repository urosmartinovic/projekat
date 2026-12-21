import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Car, User as UserIcon, LogOut, ShieldCheck, Calendar } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Button } from './Button';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 text-blue-600 font-bold text-xl">
          <Car className="w-6 h-6" />
          <span>DriveRS Rent-a-Car</span>
        </Link>

        <nav className="flex items-center gap-4">
          <Link to="/" className="text-sm font-medium text-slate-700 hover:text-blue-600">
            Vozila
          </Link>

          {user && user.role === 'CUSTOMER' && (
            <>
              <Link
                to="/my-reservations"
                className="flex items-center gap-1 text-sm font-medium text-slate-700 hover:text-blue-600"
              >
                <Calendar className="w-4 h-4" />
                Moje rezervacije
              </Link>
              <Link
                to="/profile"
                className="flex items-center gap-1 text-sm font-medium text-slate-700 hover:text-blue-600"
              >
                <UserIcon className="w-4 h-4" />
                Profil i dokumenta
              </Link>
            </>
          )}

          {user && user.role === 'ADMIN' && (
            <Link
              to="/admin"
              className="flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-700"
            >
              <ShieldCheck className="w-4 h-4" />
              Admin Dashboard
            </Link>
          )}

          {!user ? (
            <div className="flex items-center gap-2">
              <Link to="/login">
                <Button variant="outline" size="sm">
                  Prijava
                </Button>
              </Link>
              <Link to="/register">
                <Button size="sm">Registracija</Button>
              </Link>
            </div>
          ) : (
            <div className="flex items-center gap-3 pl-3 border-l border-slate-200">
              <span className="text-sm text-slate-600 hidden sm:inline">{user.name}</span>
              <Button variant="outline" size="sm" onClick={handleLogout}>
                <LogOut className="w-4 h-4 mr-1" />
                Odjava
              </Button>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
};