'use client';

import { useState } from 'react';
import { UsersIcon, PlusIcon, EnvelopeIcon, PhoneIcon } from '@heroicons/react/24/outline';

export default function ClientsPage() {
  const [loading] = useState(false);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <UsersIcon className="h-8 w-8 text-purple-600" />
            Clienți
          </h1>
          <p className="mt-2 text-sm text-gray-600">
            Gestionează baza de clienți și relațiile comerciale
          </p>
        </div>
        <button className="inline-flex items-center px-4 py-2 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500">
          <PlusIcon className="h-5 w-5 mr-2" />
          Client Nou
        </button>
      </div>

      {/* Coming Soon Message */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-12 sm:px-6 lg:px-8">
          <div className="text-center">
            <UsersIcon className="mx-auto h-16 w-16 text-purple-400" />
            <h3 className="mt-4 text-lg font-medium text-gray-900">Modulul Clienți</h3>
            <p className="mt-2 text-sm text-gray-600 max-w-md mx-auto">
              Acest modul va permite gestionarea completă a clienților, inclusiv date de contact,
              istoric audituri, și rapoarte personalizate.
            </p>
            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3 max-w-2xl mx-auto">
              <div className="bg-purple-50 rounded-lg p-4">
                <EnvelopeIcon className="h-8 w-8 text-purple-600 mx-auto mb-2" />
                <p className="text-sm font-medium text-gray-900">Comunicare</p>
                <p className="text-xs text-gray-600 mt-1">Email & notificări</p>
              </div>
              <div className="bg-purple-50 rounded-lg p-4">
                <PhoneIcon className="h-8 w-8 text-purple-600 mx-auto mb-2" />
                <p className="text-sm font-medium text-gray-900">Contact</p>
                <p className="text-xs text-gray-600 mt-1">Date de contact</p>
              </div>
              <div className="bg-purple-50 rounded-lg p-4">
                <UsersIcon className="h-8 w-8 text-purple-600 mx-auto mb-2" />
                <p className="text-sm font-medium text-gray-900">Istoric</p>
                <p className="text-xs text-gray-600 mt-1">Audituri anterioare</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
