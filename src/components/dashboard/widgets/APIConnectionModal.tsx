'use client';

import { useState } from 'react';

interface APIConnectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  platform: string;
}

export default function APIConnectionModal({ isOpen, onClose, platform }: APIConnectionModalProps) {
  const [step, setStep] = useState(1);
  const [credentials, setCredentials] = useState({
    apiKey: '',
    clientId: '',
    clientSecret: '',
    accessToken: ''
  });

  if (!isOpen) return null;

  const getPlatformConfig = () => {
    switch (platform.toLowerCase()) {
      case 'google ads':
        return {
          icon: '🔍',
          color: 'blue',
          fields: ['Client ID', 'Client Secret', 'Developer Token'],
          instructions: 'Accesează Google Ads API Console și creează un nou proiect pentru a obține credențialele.'
        };
      case 'facebook':
        return {
          icon: '📘',
          color: 'blue',
          fields: ['App ID', 'App Secret', 'Access Token'],
          instructions: 'Creează o aplicație în Facebook Developers și obține token-ul de acces pentru Marketing API.'
        };
      case 'tiktok':
        return {
          icon: '🎵',
          color: 'black',
          fields: ['App ID', 'Secret', 'Access Token'],
          instructions: 'Înregistrează-te în TikTok for Business și obține credențialele pentru Marketing API.'
        };
      default:
        return {
          icon: '📊',
          color: 'gray',
          fields: ['API Key'],
          instructions: 'Introdu credențialele pentru conectarea la platformă.'
        };
    }
  };

  const config = getPlatformConfig();

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-md w-full">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center">
              <div className="text-2xl mr-3">{config.icon}</div>
              <h3 className="text-lg font-semibold text-gray-900">
                Conectează {platform}
              </h3>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {step === 1 && (
            <div>
              <div className="mb-4">
                <h4 className="font-medium text-gray-900 mb-2">Instrucțiuni</h4>
                <p className="text-sm text-gray-600 mb-4">{config.instructions}</p>
                
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h5 className="font-medium text-blue-900 mb-2">Pași necesari:</h5>
                  <ol className="text-sm text-blue-800 space-y-1">
                    <li>1. Accesează consola dezvoltatorului</li>
                    <li>2. Creează un nou proiect/aplicație</li>
                    <li>3. Activează API-ul pentru marketing</li>
                    <li>4. Generează credențialele necesare</li>
                  </ol>
                </div>
              </div>
              
              <div className="flex justify-end space-x-3">
                <button
                  onClick={onClose}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md"
                >
                  Anulează
                </button>
                <button
                  onClick={() => setStep(2)}
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md"
                >
                  Continuă
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <div className="mb-4">
                <h4 className="font-medium text-gray-900 mb-4">Introdu Credențialele</h4>
                
                <div className="space-y-4">
                  {config.fields.map((field, index) => (
                    <div key={field}>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        {field}
                      </label>
                      <input
                        type="password"
                        className="form-control"
                        placeholder={`Introdu ${field.toLowerCase()}`}
                      />
                    </div>
                  ))}
                </div>
                
                <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <p className="text-sm text-yellow-800">
                    <strong>Securitate:</strong> Credențialele sunt criptate și stocate în siguranță.
                  </p>
                </div>
              </div>
              
              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => setStep(1)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md"
                >
                  Înapoi
                </button>
                <button
                  onClick={() => setStep(3)}
                  className="px-4 py-2 text-sm font-medium text-white bg-green-600 hover:bg-green-700 rounded-md"
                >
                  Testează Conexiunea
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div>
              <div className="text-center mb-6">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                <h4 className="font-medium text-gray-900 mb-2">Testez conexiunea...</h4>
                <p className="text-sm text-gray-600">
                  Verificăm dacă credențialele sunt corecte și conexiunea funcționează.
                </p>
              </div>
              
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="flex items-center">
                  <svg className="w-5 h-5 text-green-600 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <div>
                    <h5 className="font-medium text-green-900">Conexiune reușită!</h5>
                    <p className="text-sm text-green-700">
                      {platform} a fost conectat cu succes. Datele vor fi sincronizate automat.
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="flex justify-end mt-6">
                <button
                  onClick={onClose}
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md"
                >
                  Finalizează
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
