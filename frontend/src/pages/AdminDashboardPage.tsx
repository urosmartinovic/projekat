import React, { useEffect, useState } from 'react';
import { BarChart3, Car, Users, DollarSign, Plus, Trash2, Check } from 'lucide-react';
import { api, API_BASE } from '../api/client';
import { Button } from '../components/Button';
import { Modal } from '../components/Modal';
import { Input } from '../components/Input';

const STATUS_LABELS: Record<string, string> = {
  PENDING: 'Na čekanju',
  APPROVED: 'Odobreno',
  COMPLETED: 'Završeno',
  CANCELLED: 'Otkazano',
  REJECTED: 'Odbijeno',
  VERIFIED: 'Verifikovano',
};




export const AdminDashboardPage: React.FC = () => {
  const [stats, setStats] = useState<any>(null);
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [reservations, setReservations] = useState<any[]>([]);
  const [documents, setDocuments] = useState<any[]>([]);
  const [tab, setTab] = useState<'stats' | 'vehicles' | 'reservations' | 'documents'>('stats');

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [form, setForm] = useState({
    categoryId: '1',
    brand: '',
    model: '',
    year: '2023',
    licensePlate: '',
    seats: '5',
    transmission: 'AUTOMATIC',
    fuelType: 'DIESEL',
    pricePerDay: '50',
    imageUrl: '',
  });

  const loadAll = async () => {
    const [st, veh, cat, res, doc] = await Promise.all([
      api.get('/admin/stats'),
      api.get('/vehicles'),
      api.get('/vehicles/categories'),
      api.get('/reservations'),
      api.get('/documents'),
    ]);
    setStats(st.data);
    setVehicles(veh.data);
    setCategories(cat.data);
    setReservations(res.data);
    setDocuments(doc.data);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleAddVehicle = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.post('/vehicles', form);
    setIsAddOpen(false);
    setForm({
      categoryId: '1',
      brand: '',
      model: '',
      year: '2023',
      licensePlate: '',
      seats: '5',
      transmission: 'AUTOMATIC',
      fuelType: 'DIESEL',
      pricePerDay: '50',
      imageUrl: '',
    });
    loadAll();
  };

  const handleDeleteVehicle = async (id: number) => {
    await api.delete(`/vehicles/${id}`);
    loadAll();
  };

  const handleReservationStatus = async (id: number, status: string) => {
    await api.patch(`/reservations/${id}/status`, { status });
    loadAll();
  };

  const handleVerifyDoc = async (id: number) => {
    await api.patch(`/documents/${id}/verify`, { verified: true });
    loadAll();
  };

  if (!stats) return <div className="p-8 text-center text-slate-500">Učitavanje panela...</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <div className="flex flex-wrap gap-2">
          {(['stats', 'vehicles', 'reservations', 'documents'] as const).map((t) => (
            <Button
              key={t}
              variant={tab === t ? 'primary' : 'outline'}
              size="sm"
              onClick={() => setTab(t)}
            >
              {t === 'stats' && 'Statistika'}
              {t === 'vehicles' && `Vozila (${vehicles.length})`}
              {t === 'reservations' && `Rezervacije (${reservations.length})`}
              {t === 'documents' && `Dokumenta (${documents.length})`}
            </Button>
          ))}
        </div>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 flex items-center gap-4">
          <div className="p-3 rounded-lg bg-emerald-50 text-emerald-600">
            <DollarSign className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500">Ukupan prihod</p>
            <p className="text-2xl font-bold text-slate-900">{stats.totalRevenue}€</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 flex items-center gap-4">
          <div className="p-3 rounded-lg bg-blue-50 text-blue-600">
            <Car className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500">Dostupna vozila</p>
            <p className="text-2xl font-bold text-slate-900">
              {stats.availableVehicles} / {stats.totalVehicles}
            </p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 flex items-center gap-4">
          <div className="p-3 rounded-lg bg-purple-50 text-purple-600">
            <BarChart3 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500">Ukupno rezervacija</p>
            <p className="text-2xl font-bold text-slate-900">{stats.totalReservations}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 flex items-center gap-4">
          <div className="p-3 rounded-lg bg-amber-50 text-amber-600">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500">Registrovani klijenti</p>
            <p className="text-2xl font-bold text-slate-900">{stats.totalUsers}</p>
          </div>
        </div>
      </div>

      {/* tavb1: statistika */}
      {tab === 'stats' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-xl border border-slate-200">
            <h2 className="font-bold text-slate-900 mb-4">Prihod i rezervacije po kategoriji</h2>
            <div className="space-y-4">
              {stats.categoryStats.map((cat: any) => {
                const maxRev = Math.max(...stats.categoryStats.map((c: any) => c.revenue), 1);
                const pct = Math.round((cat.revenue / maxRev) * 100);
                return (
                  <div key={cat.name}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-medium text-slate-800">
                        {cat.name} ({cat.reservationCount} rez)
                      </span>
                      <span className="font-bold text-slate-900">{cat.revenue}€</span>
                    </div>
                    <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-blue-600 rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-slate-200">
            <h2 className="font-bold text-slate-900 mb-4">Status rezervacija</h2>
            <div className="grid grid-cols-2 gap-4">
              {Object.entries(stats.statusCounts).map(([status, count]: any) => (
                <div key={status} className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                  <p className="text-xs font-semibold text-slate-500">{STATUS_LABELS[status] || status}</p>
                  <p className="text-2xl font-bold text-slate-900 mt-1">{count}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* tab2 vozila*/}
      {tab === 'vehicles' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="font-bold text-slate-900">Upravljanje voznim parkom</h2>
            <Button size="sm" onClick={() => setIsAddOpen(true)}>
              <Plus className="w-4 h-4 mr-1" /> Dodaj vozilo
            </Button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="p-3">Vozilo</th>
                  <th className="p-3">Kategorija</th>
                  <th className="p-3">Tablice</th>
                  <th className="p-3">Cena/dan</th>
                  <th className="p-3 text-right">Akcije</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {vehicles.map((v) => (
                  <tr key={v.id}>
                    <td className="p-3 font-medium">
                      {v.brand} {v.model} ({v.year})
                    </td>
                    <td className="p-3">{v.category?.name}</td>
                    <td className="p-3">{v.licensePlate}</td>
                    <td className="p-3">{v.pricePerDay}€</td>
                    <td className="p-3 text-right">
                      <Button variant="danger" size="sm" onClick={() => handleDeleteVehicle(v.id)}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/*tab3: rezervacije */}
      {tab === 'reservations' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 overflow-x-auto">
          <h2 className="font-bold text-slate-900 mb-4">Sve rezervacije </h2>
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="p-3">Klijent</th>
                <th className="p-3">Vozilo</th>
                <th className="p-3">Termin</th>
                <th className="p-3">Iznos</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Akcije</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {reservations.map((r) => (
                <tr key={r.id}>
                  <td className="p-3">{r.user?.name}</td>
                  <td className="p-3">
                    {r.vehicle?.brand} {r.vehicle?.model}
                  </td>
                  <td className="p-3">
                    {new Date(r.startDate).toLocaleDateString('sr-RS')} –{' '}
                    {new Date(r.endDate).toLocaleDateString('sr-RS')}
                  </td>
                  <td className="p-3 font-semibold">{r.totalPrice}€</td>
                  <td className="p-3">{STATUS_LABELS[r.status] || r.status}</td>
                  <td className="p-3 text-right space-x-2">
                    {r.status === 'PENDING' && (
                      <>
                        <Button size="sm" onClick={() => handleReservationStatus(r.id, 'Odobrena')}>
                          Odobri
                        </Button>
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => handleReservationStatus(r.id, 'Ponistena')}
                        >
                          Odbij
                        </Button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* tab4 dokumentra */}
      {tab === 'documents' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 overflow-x-auto">
          <h2 className="font-bold text-slate-900 mb-4">Verifikacija dokumenata</h2>
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="p-3">Korisnik</th>
                <th className="p-3">Tip</th>
                <th className="p-3">Fajl</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Akcija</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {documents.map((d) => (
                <tr key={d.id}>
                  <td className="p-3">{d.user?.name}</td>
                  <td className="p-3">{d.type}</td>
                  <td className="p-3">
                    <a
                      href={`${API_BASE}${d.fileUrl}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-blue-600 underline"
                    >
                      Otvori dokument
                    </a>
                  </td>
                  <td className="p-3">{d.verified ? 'Verifikovano' : 'Čeka proveru'}</td>
                  <td className="p-3 text-right">
                    {!d.verified && (
                      <Button size="sm" onClick={() => handleVerifyDoc(d.id)}>
                        <Check className="w-4 h-4 mr-1" /> Verifikuj
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* dodavanje */}
      <Modal isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} title="Dodaj novo vozilo">
        <form onSubmit={handleAddVehicle} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Marka"
              value={form.brand}
              onChange={(e) => setForm({ ...form, brand: e.target.value })}
              required
            />
            <Input
              label="Model"
              value={form.model}
              onChange={(e) => setForm({ ...form, model: e.target.value })}
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Godište"
              type="number"
              value={form.year}
              onChange={(e) => setForm({ ...form, year: e.target.value })}
              required
            />
            <Input
              label="Registarska oznaka"
              value={form.licensePlate}
              onChange={(e) => setForm({ ...form, licensePlate: e.target.value })}
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Kategorija</label>
              <select
                value={form.categoryId}
                onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <Input
              label="Cena po danu (€)"
              type="number"
              value={form.pricePerDay}
              onChange={(e) => setForm({ ...form, pricePerDay: e.target.value })}
              required
            />
          </div>
          <Input
            label="URL slike (opciono)"
            value={form.imageUrl}
            onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setIsAddOpen(false)}>
              Otkaži
            </Button>
            <Button type="submit">Sačuvaj vozilo</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};