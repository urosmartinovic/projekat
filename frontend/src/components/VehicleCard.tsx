import React from 'react';
import { Link } from 'react-router-dom';
import { Fuel, Settings, Users, Star } from 'lucide-react';
import { Button } from './Button';

export interface VehicleItem {
  id: number;
  brand: string;
  model: string;
  year: number;
  licensePlate: string;
  seats: number;
  transmission: string;
  fuelType: string;
  pricePerDay: number;
  imageUrl: string;
  status: string;
  category: { id: number; name: string };
  reviews?: { rating: number }[];
}

export const VehicleCard: React.FC<{ vehicle: VehicleItem }> = ({ vehicle }) => {
  const avgRating =
    vehicle.reviews && vehicle.reviews.length > 0
      ? (vehicle.reviews.reduce((s, r) => s + r.rating, 0) / vehicle.reviews.length).toFixed(1)
      : 'Novo';

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition flex flex-col">
      <div className="relative h-48 bg-slate-100">
        <img
          src={vehicle.imageUrl}
          alt={`${vehicle.brand} ${vehicle.model}`}
          className="w-full h-full object-cover"
        />
        <span className="absolute top-3 left-3 bg-slate-900/80 text-white text-xs font-medium px-2.5 py-1 rounded-full">
          {vehicle.category?.name}
        </span>
        <span
          className={`absolute top-3 right-3 text-xs font-medium px-2.5 py-1 rounded-full ${
            vehicle.status === 'AVAILABLE'
              ? 'bg-emerald-100 text-emerald-800'
              : 'bg-amber-100 text-amber-800'
          }`}
        >
          {vehicle.status === 'AVAILABLE' ? 'Dostupno' : 'Na servisu'}
        </span>
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                {vehicle.brand} {vehicle.model}
              </h3>
              <p className="text-xs text-slate-500">Godište: {vehicle.year}</p>
            </div>
            <div className="flex items-center gap-1 text-sm font-medium text-amber-500">
              <Star className="w-4 h-4 fill-amber-400" />
              <span className="text-slate-700">{avgRating}</span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-slate-100 text-xs text-slate-600">
            <div className="flex items-center gap-1.5">
              <Settings className="w-3.5 h-3.5 text-slate-400" />
              <span>{vehicle.transmission === 'AUTOMATIC' ? 'Automatik' : 'Manuelni'}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Fuel className="w-3.5 h-3.5 text-slate-400" />
              <span>{vehicle.fuelType}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-slate-400" />
              <span>{vehicle.seats} sedišta</span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-slate-100">
          <div>
            <span className="text-xl font-bold text-slate-900">{vehicle.pricePerDay}€</span>
            <span className="text-xs text-slate-500"> / dan</span>
          </div>
          <Link to={`/vehicles/${vehicle.id}`}>
            <Button size="sm">Detalji i rezervacija</Button>
          </Link>
        </div>
      </div>
    </div>
  );
};