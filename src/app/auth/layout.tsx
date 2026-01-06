export const metadata = {
  title: 'Autentificare | Intraconstruct',
};

// Force dynamic rendering for all auth pages (avoid prerendered/cached HTML)
export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen grid place-items-center bg-slate-50">
      <div className="w-full max-w-auth bg-white border rounded-2xl shadow-sm p-6">
        <div className="mb-6 text-center">
          <div className="text-2xl font-semibold tracking-tight text-gray-900">Intraconstruct</div>
          <div className="text-sm text-gray-700 mt-1">Accesează-ți contul</div>
        </div>
        {children}
      </div>
    </div>
  );
}
