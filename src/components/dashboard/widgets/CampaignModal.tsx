'use client';

import { useState } from 'react';

interface CampaignModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (campaign: any) => void;
}

export default function CampaignModal({ isOpen, onClose, onCreate }: CampaignModalProps) {
  const [form, setForm] = useState({
    name: '',
    platform: 'Google Ads',
    budgetPerDay: 100,
    objective: 'Leads',
    startDate: '',
    endDate: '',
  });

  const handleChange = (key: string, value: any) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleCreate = () => {
    if (!form.name || !form.startDate) return;
    onCreate({
      id: Date.now(),
      name: form.name,
      platform: form.platform,
      status: 'active',
      budget: `${form.budgetPerDay} RON/zi`,
      spent: '0 RON',
      leads: 0,
      cpl: '- RON',
      roas: '-',
      performance: 'new',
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-lg w-full">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Creează Campanie</h3>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nume Campanie</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => handleChange('name', e.target.value)}
                placeholder="Ex: Construcții Rezidențiale - București"
                className="form-control"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Platformă</label>
              <select
                value={form.platform}
                onChange={(e) => handleChange('platform', e.target.value)}
                className="form-control"
              >
                <option>Google Ads</option>
                <option>Facebook</option>
                <option>Instagram</option>
                <option>TikTok</option>
                <option>LinkedIn</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Buget/zi (RON)</label>
              <input
                type="number"
                min={0}
                value={form.budgetPerDay}
                onChange={(e) => handleChange('budgetPerDay', Number(e.target.value))}
                className="form-control"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Obiectiv</label>
              <select
                value={form.objective}
                onChange={(e) => handleChange('objective', e.target.value)}
                className="form-control"
              >
                <option>Leads</option>
                <option>Trafic</option>
                <option>Vânzări</option>
                <option>Brand Awareness</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Data Start</label>
              <input
                type="date"
                value={form.startDate}
                onChange={(e) => handleChange('startDate', e.target.value)}
                className="form-control"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Data Sfârșit</label>
              <input
                type="date"
                value={form.endDate}
                onChange={(e) => handleChange('endDate', e.target.value)}
                className="form-control"
              />
            </div>
          </div>

          <div className="flex justify-end space-x-3 mt-6">
            <button onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md">
              Anulează
            </button>
            <button onClick={handleCreate} className="px-4 py-2 text-sm font-medium text-white bg-green-600 hover:bg-green-700 rounded-md">
              Creează
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
