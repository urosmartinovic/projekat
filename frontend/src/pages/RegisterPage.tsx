import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { Input } from '../components/Input';
import { Button } from '../components/Button';

export const RegisterPage: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const res = await api.post('/auth/register', { name, email, phone, password });
      login(res.data.token, res.data.user);
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Greška pri registraciji.');
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm w-full max-w-md">
        <h1 className="text-2xl font-bold text-slate-900 mb-1">Kreirajte nalog</h1>
        <p className="text-sm text-slate-500 mb-6">Registrujte se za brzu rezervaciju vozila.</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Ime i prezime" value={name} onChange={(e) => setName(e.target.value)} required />
          <Input
            label="Email adresa"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <Input label="Telefon" value={phone} onChange={(e) => setPhone(e.target.value)} />
          <Input
            label="Lozinka"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          {error && <p className="text-sm text-red-600">{error}</p>}
          <Button type="submit" className="w-full">
            Registruj se
          </Button>
        </form>

        <p className="text-sm text-center text-slate-600 mt-4">
          Već imate nalog?{' '}
          <Link to="/login" className="text-blue-600 font-medium hover:underline">
            Prijavite se
          </Link>
        </p>
      </div>
    </div>
  );
};