import Link from 'next/link';
import { 
  ShieldCheckIcon, 
  ChartBarIcon, 
  DocumentTextIcon,
  ClockIcon,
  CheckCircleIcon,
  ArrowRightIcon
} from '@heroicons/react/24/outline';

export default function HomePage() {
  const features = [
    {
      icon: ShieldCheckIcon,
      title: 'Audit Automatizat',
      description: 'Automatizează procesul de audit de la planificare până la raportare finală.'
    },
    {
      icon: ChartBarIcon,
      title: 'Analiză în Timp Real',
      description: 'Dashboard-uri interactive cu KPI-uri și metrici actualizate în timp real.'
    },
    {
      icon: DocumentTextIcon,
      title: 'Rapoarte Profesionale',
      description: 'Generează rapoarte detaliate și conforme cu standardele internaționale.'
    },
    {
      icon: ClockIcon,
      title: 'Economisește Timp',
      description: 'Reduce timpul de audit cu până la 60% prin automatizare inteligentă.'
    }
  ];

  const benefits = [
    'Workflow complet automatizat pentru procesul de audit',
    'Tracking în timp real al constatărilor și recomandărilor',
    'Colaborare eficientă între membrii echipei',
    'Conformitate cu standardele ISO și IFAC',
    'Integrare cu sisteme ERP existente',
    'Securitate avansată și backup automat'
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <header className="fixed top-0 w-full bg-white/80 backdrop-blur-md shadow-sm z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center gap-2">
              <ShieldCheckIcon className="h-8 w-8 text-blue-600" />
              <div className="flex flex-col">
                <span className="text-2xl font-bold text-gray-900">CB ERP</span>
                <span className="text-xs text-gray-500">Certification Bodies</span>
              </div>
            </div>
            <nav className="hidden md:flex items-center gap-8">
              <a href="#features" className="text-gray-600 hover:text-blue-600 transition">Funcționalități</a>
              <a href="#benefits" className="text-gray-600 hover:text-blue-600 transition">Beneficii</a>
              <a href="#contact" className="text-gray-600 hover:text-blue-600 transition">Contact</a>
              <Link 
                href="/dashboard" 
                className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition shadow-md"
              >
                Acces Dashboard
                <ArrowRightIcon className="ml-2 h-4 w-4" />
              </Link>
            </nav>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">
                Platforma ERP pentru
                <span className="text-blue-600"> Organisme</span>
                <br />
                de Certificare
              </h1>
              <p className="text-xl text-gray-600 mb-8 leading-relaxed">
                Platformă ERP dedicată pentru organisme de certificare (Certification Bodies). 
                Gestionează audituri, certificări și conformitate într-un singur loc.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link 
                  href="/dashboard"
                  className="inline-flex items-center justify-center px-8 py-4 bg-blue-600 text-white text-lg font-semibold rounded-lg hover:bg-blue-700 transition shadow-lg hover:shadow-xl"
                >
                  Începe Acum
                  <ArrowRightIcon className="ml-2 h-5 w-5" />
                </Link>
                <a 
                  href="#features"
                  className="inline-flex items-center justify-center px-8 py-4 bg-white text-blue-600 text-lg font-semibold rounded-lg hover:bg-gray-50 transition shadow-md border-2 border-blue-600"
                >
                  Descoperă Mai Mult
                </a>
              </div>
            </div>
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-purple-400 rounded-3xl blur-3xl opacity-20"></div>
              <div className="relative bg-white rounded-2xl shadow-2xl p-8">
                <div className="space-y-4">
                  <div className="flex items-center gap-3 p-4 bg-blue-50 rounded-lg">
                    <CheckCircleIcon className="h-6 w-6 text-blue-600" />
                    <span className="text-gray-700">Audit în desfășurare: 12</span>
                  </div>
                  <div className="flex items-center gap-3 p-4 bg-green-50 rounded-lg">
                    <CheckCircleIcon className="h-6 w-6 text-green-600" />
                    <span className="text-gray-700">Rapoarte generate: 45</span>
                  </div>
                  <div className="flex items-center gap-3 p-4 bg-purple-50 rounded-lg">
                    <CheckCircleIcon className="h-6 w-6 text-purple-600" />
                    <span className="text-gray-700">Timp economisit: 240h</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Funcționalități Avansate</h2>
            <p className="text-xl text-gray-600">Tot ce ai nevoie pentru un audit eficient și profesional</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div 
                key={index}
                className="p-6 bg-gradient-to-br from-white to-gray-50 rounded-xl shadow-lg hover:shadow-xl transition border border-gray-100"
              >
                <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                  <feature.icon className="h-6 w-6 text-blue-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section id="benefits" className="py-20 bg-gradient-to-br from-blue-600 to-purple-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-4xl font-bold mb-6">De Ce CB ERP?</h2>
              <p className="text-xl text-blue-100 mb-8">
                Soluția completă pentru automatizarea și optimizarea procesului de audit în organizația ta.
              </p>
              <div className="space-y-4">
                {benefits.map((benefit, index) => (
                  <div key={index} className="flex items-start gap-3">
                    <CheckCircleIcon className="h-6 w-6 text-green-300 flex-shrink-0 mt-1" />
                    <span className="text-lg text-blue-50">{benefit}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20">
              <h3 className="text-2xl font-bold mb-6">Începe Gratuit Astăzi</h3>
              <form className="space-y-4">
                <input 
                  type="text" 
                  placeholder="Nume complet" 
                  className="w-full px-4 py-3 rounded-lg bg-white/20 border border-white/30 text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-white/50"
                />
                <input 
                  type="email" 
                  placeholder="Email" 
                  className="w-full px-4 py-3 rounded-lg bg-white/20 border border-white/30 text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-white/50"
                />
                <input 
                  type="text" 
                  placeholder="Companie" 
                  className="w-full px-4 py-3 rounded-lg bg-white/20 border border-white/30 text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-white/50"
                />
                <button 
                  type="submit"
                  className="w-full px-6 py-3 bg-white text-blue-600 font-semibold rounded-lg hover:bg-blue-50 transition shadow-lg"
                >
                  Solicită Demo
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold text-gray-900 mb-6">
            Gata să Transformi Procesul de Audit?
          </h2>
          <p className="text-xl text-gray-600 mb-8">
            Alătură-te organismelor de certificare care au automatizat workflow-ul cu CB ERP
          </p>
          <Link 
            href="/dashboard"
            className="inline-flex items-center px-8 py-4 bg-blue-600 text-white text-lg font-semibold rounded-lg hover:bg-blue-700 transition shadow-lg hover:shadow-xl"
          >
            Acces Dashboard
            <ArrowRightIcon className="ml-2 h-5 w-5" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer id="contact" className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <ShieldCheckIcon className="h-8 w-8 text-blue-400" />
                <div className="flex flex-col">
                  <span className="text-2xl font-bold">CB ERP</span>
                  <span className="text-xs text-gray-400">Certification Bodies</span>
                </div>
              </div>
              <p className="text-gray-400">
                Platformă ERP modernă pentru organisme de certificare și audituri.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4">Link-uri Rapide</h3>
              <ul className="space-y-2">
                <li><a href="#features" className="text-gray-400 hover:text-white transition">Funcționalități</a></li>
                <li><a href="#benefits" className="text-gray-400 hover:text-white transition">Beneficii</a></li>
                <li><Link href="/dashboard" className="text-gray-400 hover:text-white transition">Dashboard</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4">Contact</h3>
              <ul className="space-y-2 text-gray-400">
                <li>Email: contact@auditerp.ro</li>
                <li>Tel: +40 731 156 333</li>
                <li>Adresa: București, România</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2025 CB ERP - Certification Bodies. Toate drepturile rezervate.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
