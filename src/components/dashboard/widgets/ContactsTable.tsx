'use client';

import React from 'react';

type Contact = {
  id: number;
  name: string;
  company: string;
  email: string;
  phone?: string;
  lastActivity?: string;
};

interface ContactsTableProps {
  contacts?: Contact[];
}

const defaultContacts: Contact[] = [
  { id: 1, name: 'Andrei Popescu', company: 'Popescu Construct', email: 'andrei@popescuconstruct.ro', phone: '+40 721 123 456', lastActivity: 'Acum 2 zile' },
  { id: 2, name: 'Maria Ionescu', company: 'Inspire Design', email: 'maria@inspiredesign.ro', phone: '+40 745 987 321', lastActivity: 'Săptămâna trecută' },
  { id: 3, name: 'George Stan', company: 'Stan Development', email: 'george@standev.ro', phone: '+40 733 555 777', lastActivity: 'Ieri' },
];

export default function ContactsTable({ contacts = defaultContacts }: ContactsTableProps) {
  return (
    <div className="bg-white overflow-hidden shadow rounded-lg">
      <div className="p-4 border-b">
        <h3 className="text-sm font-semibold text-gray-900">Contacte recente</h3>
        <p className="text-xs text-gray-500">Lista de contacte din CRM</p>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nume</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Companie</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Telefon</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ultima activitate</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-100">
            {contacts.map((c) => (
              <tr key={c.id} className="hover:bg-gray-50">
                <td className="px-4 py-2 text-sm text-gray-900">{c.name}</td>
                <td className="px-4 py-2 text-sm text-gray-700">{c.company}</td>
                <td className="px-4 py-2 text-sm text-gray-700">{c.email}</td>
                <td className="px-4 py-2 text-sm text-gray-700">{c.phone || '-'}</td>
                <td className="px-4 py-2 text-sm text-gray-700">{c.lastActivity || '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
