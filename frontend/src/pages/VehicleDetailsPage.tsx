import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Calendar, Fuel, Settings, Users, Star, ArrowLeft } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/Button';
import { Input } from '../components/Input';

export const VehicleDetailsPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [vehicle, setVehicle] = useState<any>(null);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [bookingMsg, setBookingMsg] = useState('');
  const [bookingError, setBookingError] = useState('');

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  const loadVehicle = () => {
    api.get(`/vehicles/${id}`).then((res) => setVehicle(res.data));
  };

  useEffect(() => {
    loadVehicle();
  }, [id]);

  if (!vehicle) return <div className="p-8 text-center text-slate-500">Učitavanje...</div>;

  const calculateEstimatedTotal = () => {
    if (!startDate || !endDate) return 0;
    const diff = new Date(endDate).getTime() - new Date(startDate).getTime();
    if (diff <= 0) return 0;
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    return days * vehicle.pricePerDay;
  };

  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setBookingError('');
    setBookingMsg('');
    if (!user) {
      navigate('/login');
      return;
    }
    try {
      await api.post('/reservations', { vehicleId: vehicle.id, startDate, endDate });
      setBookingMsg('Rezervacija je uspešno kreirana! Možete je pratiti u sekciji Moje rezervacije.');
      setStartDate('');
      setEndDate('');
      loadVehicle();
    } catch (err: any) {
      setBookingError(err.response?.data?.error || 'Greška pri kreiranju rezervacije.');
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post(`/vehicles/${vehicle.id}/reviews`, { rating, comment });
      setComment('');
      loadVehicle();
    } catch {
      // handled silently
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <button
        onClick={() => navigate('/')}
        className="flex items-center gap-1.5 text-sm text-slate-600 hover:text-slate-900 mb-6 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        Nazad
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Image & Specs */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <img
              src={vehicle.imageUrl}
              alt={`${vehicle.brand} ${vehicle.model}`}
              className="w-full h-80 object-cover"
            />
            <div className="p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                    {vehicle.category?.name}
                  </span>
                  <h1 className="text-2xl font-bold text-slate-900">
                    {vehicle.brand} {vehicle.model} ({vehicle.year})
                  </h1>
                </div>
                <div className="text-right">
                  <span className="text-2xl font-bold text-slate-900">{vehicle.pricePerDay}€</span>
                  <span className="text-sm text-slate-500"> / dan</span>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 pt-6 border-t border-slate-100 text-sm">
                <div className="flex items-center gap-2 text-slate-700">
                  <Settings className="w-4 h-4 text-blue-600" />
                  <span>{vehicle.transmission === 'AUTOMATIC' ? 'Automatik' : 'Manuelni'}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-700">
                  <Fuel className="w-4 h-4 text-blue-600" />
                  <span>{vehicle.fuelType}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-700">
                  <Users className="w-4 h-4 text-blue-600" />
                  <span>{vehicle.seats} sedišta</span>
                </div>
                <div className="text-slate-600">
                  Tablice: <strong className="text-slate-900">{vehicle.licensePlate}</strong>
                </div>
              </div>
            </div>
          </div>

          {/* Reviews */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <h2 className="text-lg font-bold text-slate-900 mb-4">
              Recenzije ({vehicle.reviews?.length || 0})
            </h2>

            {user && (
              <form onSubmit={handleReviewSubmit} className="mb-6 pb-6 border-b border-slate-100 space-y-3">
                <div className="flex items-center gap-3">
                  <label className="text-sm font-medium text-slate-700">Ocena:</label>
                  <select
                    value={rating}
                    onChange={(e) => setRating(Number(e.target.value))}
                    className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {n} / 5
                      </option>
                    ))}
                  </select>
                </div>
                <Input
                  placeholder="Napišite vaše iskustvo sa ovim vozilom..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  required
                />
                <Button type="submit" size="sm">
                  Dodaj recenziju
                </Button>
              </form>
            )}

            <div className="space-y-4">
              {vehicle.reviews?.length === 0 && (
                <p className="text-sm text-slate-500">Još uvek nema recenzija za ovo vozilo.</p>
              )}
              {vehicle.reviews?.map((rev: any) => (
                <div key={rev.id} className="p-3 rounded-lg bg-slate-50">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-sm text-slate-900">{rev.user?.name}</span>
                    <span className="flex items-center gap-1 text-xs font-semibold text-amber-600">
                      <Star className="w-3.5 h-3.5 fill-amber-400" /> {rev.rating}/5
                    </span>
                  </div>
                  <p className="text-sm text-slate-600 mt-1">{rev.comment}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Reservation Box */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 h-fit sticky top-24">
          <div className="flex items-center gap-2 text-lg font-bold text-slate-900 mb-4">
            <Calendar className="w-5 h-5 text-blue-600" />
            <span>Rezervacija vozila</span>
          </div>

          <form onSubmit={handleBooking} className="space-y-4">
            <Input
              type="date"
              label="Datum preuzimanja"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              required
            />
            <Input
              type="date"
              label="Datum vraćanja"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              required
            />

            {calculateEstimatedTotal() > 0 && (
              <div className="p-3 rounded-lg bg-blue-50 text-blue-900 text-sm flex justify-between items-center">
                <span>Ukupna procena:</span>
                <strong className="text-lg">{calculateEstimatedTotal()}€</strong>
              </div>
            )}

            {bookingError && <p className="text-xs text-red-600">{bookingError}</p>}
            {bookingMsg && <p className="text-xs text-emerald-600 font-medium">{bookingMsg}</p>}

            <Button type="submit" className="w-full" disabled={vehicle.status !== 'AVAILABLE'}>
              {user ? 'Potvrdi rezervaciju' : 'Rezervisi'}
            </Button>
          </form>

          {vehicle.reservations?.length > 0 && (
            <div className="mt-6 pt-4 border-t border-slate-100">
              <p className="text-xs font-semibold text-slate-600 mb-2">Zauzeti termini:</p>
              <ul className="space-y-1 text-xs text-slate-500">
                {vehicle.reservations.map((r: any, idx: number) => (
                  <li key={idx}>
                    {new Date(r.startDate).toLocaleDateString('sr-RS')} –{' '}
                    {new Date(r.endDate).toLocaleDateString('sr-RS')}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};