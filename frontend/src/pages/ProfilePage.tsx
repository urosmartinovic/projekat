import React, { useEffect, useState } from 'react';
import { Upload, CheckCircle2, Clock, FileText } from 'lucide-react';
import { api, API_BASE } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/Button';

export const ProfilePage: React.FC = () => {
  const { user } = useAuth();
  const [docs, setDocs] = useState<any[]>([]);
  const [type, setType] = useState('DRIVERS_LICENSE');
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  const loadDocs = () => {
    api.get('/documents/my').then((res) => setDocs(res.data));
  };

  useEffect(() => {
    loadDocs();
  }, []);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('type', type);
      formData.append('file', file);
      await api.post('/documents', formData);
      setFile(null);
      loadDocs();
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-6">
        <h1 className="text-2xl font-bold text-slate-900 mb-2">Korisnički profil</h1>
        <p className="text-sm text-slate-600">
          Ime i prezime: <strong>{user?.name}</strong> Email: <strong>{user?.email}</strong>
        </p>
      </div>

      {/* Upload Form */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6">
        <h2 className="text-lg font-bold text-slate-900 mb-1">Upload dokumenata</h2>
        <p className="text-sm text-slate-500 mb-4">
          Dodajte fotografiju vozačke dozvole ili lične karte radi brze rezervacije
        </p>

        <form onSubmit={handleUpload} className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Tip dokumenta</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
            >
              <option value="DRIVERS_LICENSE">Vozačka dozvola</option>
              <option value="ID_CARD">Lična karta / Pasoš</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Fajl (JPG,PNG,PDF)</label>
            <input
              type="file"
              accept="image/*,.pdf"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="w-full text-sm text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-blue-50 file:text-blue-700"
              required
            />
          </div>

          <Button type="submit" disabled={!file || uploading}>
            <Upload className="w-4 h-4 mr-1.5" />
            {uploading ? 'Slanje...' : 'Dodaj'}
          </Button>
        </form>
      </div>

      {/* Uploaded Documents List */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6">
        <h2 className="text-lg font-bold text-slate-900 mb-4">Vaša dokumenta</h2>
        {docs.length === 0 ? (
          <p className="text-sm text-slate-500">Nemate otpremljenih dokumenata.</p>
        ) : (
          <div className="space-y-3">
            {docs.map((doc) => (
              <div
                key={doc.id}
                className="flex items-center justify-between p-4 rounded-xl border border-slate-200"
              >
                <div className="flex items-center gap-3">
                  <FileText className="w-5 h-5 text-blue-600" />
                  <div>
                    <p className="font-medium text-sm text-slate-900">
                      {doc.type === 'DRIVERS_LICENSE' ? 'Vozačka dozvola' : 'Lična karta'}
                    </p>
                    <a
                      href={`${API_BASE}${doc.fileUrl}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs text-blue-600 hover:underline"
                    >
                      Pregledaj fajl
                    </a>
                  </div>
                </div>

                {doc.verified ? (
                  <span className="flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full">
                    <CheckCircle2 className="w-4 h-4" /> Verifikovano
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-xs font-semibold text-amber-700 bg-amber-50 px-3 py-1 rounded-full">
                    <Clock className="w-4 h-4" /> Na proveri
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};