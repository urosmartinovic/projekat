import React, { useEffect, useState } from 'react';
import { Calendar, Edit2, XCircle } from 'lucide-react';
import { api } from '../api/client';
import { Button } from '../components/Button';
import { Modal } from '../components/Modal';
import { Input } from '../components/Input';




export const MyReservationsPage: React.FC = () => {
  const [reservations, setReservations] = useState<any[]>([]);


const [editing, setEditing] = useState<any>(null);
  const [startDate, setStartDate] = useState('');

  const [endDate, setEndDate] = useState('');


    const [error, setError] = useState('');

  const loadReservations = () => {
    api.get('/reservations/my').then((res) => setReservations(res.data));
  };

  useEffect(() => {
    loadReservations();
  }, []);

  const openEditModal = (res: any) => {
    setEditing(res);
    setStartDate(res.startDate.slice(0, 10));


    setEndDate(res.endDate.slice(0, 10));
    setError('');
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      
      await api.patch(`/reservations/${editing.id}`, { startDate, endDate });



      setEditing(null);
      loadReservations();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Greška pri izmeni rezervacije.');
    }
  };

  const handleCancel = async (id: number) => {
    await api.patch(`/reservations/${id}`, { status: 'CANCELLED' });
    loadReservations();
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Moje rezervacije</h1>

      {reservations.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-slate-500">
          Trenutno nemate nijednu rezervaciju.
        </div>
      ) : (
        <div className="space-y-4">
          {reservations.map((r) => (
            <div
              key={r.id}
              className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-center gap-4">
                <img
                  src={r.vehicle.imageUrl}
                  alt={r.vehicle.model}
                  className="w-24 h-16 object-cover rounded-lg"
                />
                <div>
                  <h3 className="font-bold text-slate-900">
                    {r.vehicle.brand} {r.vehicle.model}
                  </h3>
                  <p className="text-sm text-slate-600 flex items-center gap-1.5 mt-0.5">
                    <Calendar className="w-4 h-4 text-blue-600" />
                    {new Date(r.startDate).toLocaleDateString('sr-RS')} –{' '}
                    {new Date(r.endDate).toLocaleDateString('sr-RS')}
                  </p>
                  <p className="text-sm font-semibold text-slate-900 mt-1">
                    Ukupno: {r.totalPrice}€
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    r.status === 'APPROVED'
                      ? 'bg-emerald-100 text-emerald-800'
                      : r.status === 'CANCELLED'
                      ? 'bg-red-100 text-red-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {r.status}
                </span>

                {(r.status === 'PENDING' || r.status === 'APPROVED') && (
                  <>
                    <Button variant="outline" size="sm" onClick={() => openEditModal(r)}>
                      <Edit2 className="w-3.5 h-3.5 mr-1" />
                      Izmeni termin
                    </Button>
                    <Button variant="danger" size="sm" onClick={() => handleCancel(r.id)}>
                      <XCircle className="w-3.5 h-3.5 mr-1" />
                      Otkaži
                    </Button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={Boolean(editing)}
        onClose={() => setEditing(null)}
        title="Izmena termina rezervacije"
      >
        <form onSubmit={handleUpdate} className="space-y-4">
          <Input
            type="date"
            label="Novi datum preuzimanja"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            required
          />
          <Input
            type="date"
            label="Novi datum vraćanja"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            required
          />
          {error && <p className="text-xs text-red-600">{error}</p>}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setEditing(null)}>
              Odustani
            </Button>
            <Button type="submit">Sačuvaj izmene</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};