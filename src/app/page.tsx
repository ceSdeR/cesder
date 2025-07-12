'use client';

import Link from 'next/link';
import Image from 'next/image';

export default function Home() {

  return (
    <div className="min-h-screen pt-20 cyber-grid">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center px-4 py-8">
        <div className="max-w-5xl mx-auto text-center">

          {/* Main Content */}
          <div className="space-y-12">
            <div className="flex flex-col items-center space-y-6 md:space-y-8">
              <Image
                src="/transparent_bg_new.png"
                alt="RedSecAlliance Logo"
                width={192}
                height={192}
                className="h-32 md:h-40 lg:h-48 w-auto mx-auto"
              />
              <h1 className="text-3xl md:text-4xl lg:text-6xl font-bold text-red-400 neon-red text-center">
                <span className="text-white">[</span>
                RedSecAlliance
                <span className="text-white">]</span>
              </h1>
            </div>

            <p className="text-lg md:text-xl lg:text-2xl text-red-400/80 terminal-text max-w-2xl mx-auto text-center">
              Consultoria de Cibersegurança  & Testes de Invasão
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16 max-w-4xl mx-auto justify-items-center">
              {/* Service Cards */}
              <div className="bg-black/50 border border-red-500/30 p-6 rounded-lg hover-glow group text-center w-full max-w-xs mx-auto">
                <div className="text-red-500 text-3xl mb-4">🛡️</div>
                <h3 className="text-lg font-semibold text-red-400 mb-3">Testes de Invasão</h3>
                <p className="text-red-400/70 text-sm leading-relaxed">
                  Avaliações avançadas de segurança para identificar vulnerabilidades antes dos atacantes.
                </p>
              </div>

              <div className="bg-black/50 border border-red-500/30 p-6 rounded-lg hover-glow group text-center w-full max-w-xs mx-auto">
                <div className="text-red-500 text-3xl mb-4">🔍</div>
                <h3 className="text-lg font-semibold text-red-400 mb-3">Auditorias de Segurança</h3>
                <p className="text-red-400/70 text-sm leading-relaxed">
                  Revisões abrangentes de segurança e avaliações de conformidade.
                </p>
              </div>

              <div className="bg-black/50 border border-red-500/30 p-6 rounded-lg hover-glow group text-center w-full max-w-xs mx-auto">
                <div className="text-red-500 text-3xl mb-4">⚡</div>
                <h3 className="text-lg font-semibold text-red-400 mb-3">Operações Red Team</h3>
                <p className="text-red-400/70 text-sm leading-relaxed">
                  Ataques simulados para testar as capacidades de defesa da sua organização.
                </p>
              </div>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-8 justify-center items-center mt-20">
              <Link
                href="/services"
                className="bg-red-500/20 border border-red-500 text-red-400 px-10 py-4 rounded-lg hover:bg-red-500/30 transition-all duration-300 hover-glow terminal-text text-center min-w-[220px] font-medium"
              >
                Ver Serviços
              </Link>
              <Link
                href="/recruit"
                className="bg-white/20 border border-white text-white px-10 py-4 rounded-lg hover:bg-white/30 transition-all duration-300 hover-glow-white terminal-text text-center min-w-[220px] font-medium"
              >
                Junte-se à Equipe
              </Link>
            </div>
          </div>
        </div>

        {/* Floating Elements */}
        <div className="absolute top-1/4 left-4 md:left-10 text-red-400/20 text-4xl md:text-6xl animate-pulse">
          &lt;/&gt;
        </div>
        <div className="absolute bottom-1/4 right-4 md:right-10 text-white/20 text-4xl md:text-6xl animate-pulse">
          🔒
        </div>
      </section>


    </div>
  );
}
