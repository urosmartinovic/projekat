import React, { useEffect, useState } from 'react';
import { Search, SlidersHorizontal, RotateCcw } from 'lucide-react';
import { api } from '../api/client';
import { VehicleCard, VehicleItem } from '../components/VehicleCard';
import { Input } from '../components/Input';
import { Button } from '../components/Button';

export const HomePage: React.FC = () => {
  const [vehicles, setVehicles] = useState<VehicleItem[]>([]);
  const [categories, setCategories] = useState<{ id: number; name: string }[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [transmission, setTransmission] = useState('');
  const [fuelType, setFuelType] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  const fetchVehicles = async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (search) params.search = search;
      if (categoryId) params.categoryId = categoryId;
      if (transmission) params.transmission = transmission;
      if (fuelType) params.fuelType = fuelType;
      if (maxPrice) params.maxPrice = maxPrice;

      const res = await api.get('/vehicles', { params });
      setVehicles(res.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    api.get('/vehicles/categories').then((res) => setCategories(res.data));
    fetchVehicles();
  }, []);

  const handleFilterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchVehicles();
  };

  const resetFilters = async () => {
    setSearch('');
    setCategoryId('');
    setTransmission('');
    setFuelType('');
    setMaxPrice('');
    setLoading(true);
    const res = await api.get('/vehicles');
    setVehicles(res.data);
    setLoading(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="bg-gradient-to-r from-slate-900 to-blue-900 rounded-2xl p-8 text-white mb-8">
        <h1 className="text-3xl sm:text-4xl font-bold mb-2">
          Iznajmite idealno vozilo za svako putovanje
        </h1>
        <p className="text-slate-200 max-w-2xl">
          Brza online rezervacija, vozila spremna za preuzimanje.
        </p>
      </div>

      {/* Filter Bar */}
      <form
        onSubmit={handleFilterSubmit}
        className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm mb-8"
      >
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-4">
          <SlidersHorizontal className="w-4 h-4 text-blue-600" />
          <span>Pretraga i filteri vozila</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <Input
            placeholder="Marka ili model"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white text-slate-800 outline-none focus:border-blue-500"
          >
            <option value="">Sve kategorije</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={transmission}
            onChange={(e) => setTransmission(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white text-slate-800 outline-none focus:border-blue-500"
          >
            <option value="">Svi menjači</option>
            <option value="AUTOMATIC">Automatik</option>
            <option value="MANUAL">Manuelni</option>
          </select>

          <select
            value={fuelType}
            onChange={(e) => setFuelType(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white text-slate-800 outline-none focus:border-blue-500"
          >
            <option value="">Sva goriva</option>
            <option value="PETROL">Benzin</option>
            <option value="DIESEL">Dizel</option>
            <option value="HYBRID">Hibrid</option>
            <option value="ELECTRIC">Električni</option>
          </select>

          <Input
            type="number"
            placeholder="Max cena po danu (euro)"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
          />
        </div>

        <div className="flex justify-end gap-2 mt-4">
          <Button type="button" variant="outline" size="sm" onClick={resetFilters}>
            <RotateCcw className="w-4 h-4 mr-1" />
            Resetuj
          </Button>
          <Button type="submit" size="sm">
            <Search className="w-4 h-4 mr-1" />
            Primeni filtere
          </Button>
        </div>
      </form>

      {/* Catalog Grid */}
      {loading ? (
        <p className="text-center text-slate-500 py-12">Učitavanje vozila...</p>
      ) : vehicles.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl border border-slate-200">
          <p className="text-slate-600 font-medium">Nema vozila koja odgovaraju izabranim kriterijumima.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {vehicles.map((v) => (
            <VehicleCard key={v.id} vehicle={v} />
          ))}
        </div>
      )}
    </div>
  );
};