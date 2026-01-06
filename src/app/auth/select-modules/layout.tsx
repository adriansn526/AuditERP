export const metadata = {
  title: 'Selectează modulele | Intraconstruct',
};

export default function SelectModulesLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-50">
      <div className="w-full max-w-none mx-auto px-6 lg:px-8 py-8">
        <div className="mb-6 text-center">
          <div className="text-2xl font-semibold tracking-tight">Intraconstruct</div>
          <div className="text-sm text-gray-500 mt-1">Accesează-ți contul</div>
        </div>
        {children}
      </div>
    </div>
  );
}
