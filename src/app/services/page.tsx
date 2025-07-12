'use client';

import TerminalWindow from '@/components/TerminalWindow';

export default function Services() {

  return (
    <div className="min-h-screen pt-20 cyber-grid">
      <div className="max-w-6xl mx-auto px-4 py-12 flex justify-center">
        <div className="w-full max-w-5xl">
        {/* Header */}
        <div className="text-center mb-20 mt-16">
          <div className="flex flex-col items-center space-y-6 mb-8">
            <img
              src="/transparent_bg_new.png"
              alt="RedSecAlliance Logo"
              className="h-20 md:h-24 w-auto"
            />
          </div>
          <h1 className="text-4xl md:text-6xl font-bold text-red-400 neon-red mb-6">
            <span className="text-white">[</span>SERVIÇOS<span className="text-white">]</span>
          </h1>
          <p className="text-xl text-red-400/80 terminal-text max-w-2xl mx-auto">
            Soluções elite de cibersegurança para ameaças modernas
          </p>
        </div>

        {/* Process Overview */}
        <div className="mb-24">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold text-red-400 mb-16 text-center">Nosso Processo</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 justify-items-center">
                <div className="bg-black/30 border border-red-500/20 rounded-lg p-8 text-center w-full max-w-xs hover-glow">
                  <div className="text-4xl mb-6">📋</div>
                  <h4 className="text-red-400 font-semibold mb-4 text-lg">1. Escopo</h4>
                  <p className="text-red-400/70 text-sm leading-relaxed">
                    Definir objetivos, escopo e regras de engajamento
                  </p>
                </div>

                <div className="bg-black/30 border border-red-500/20 rounded-lg p-8 text-center w-full max-w-xs hover-glow">
                  <div className="text-4xl mb-6">🔍</div>
                  <h4 className="text-red-400 font-semibold mb-4 text-lg">2. Avaliação</h4>
                  <p className="text-red-400/70 text-sm leading-relaxed">
                    Executar testes abrangentes de segurança
                  </p>
                </div>

                <div className="bg-black/30 border border-red-500/20 rounded-lg p-8 text-center w-full max-w-xs hover-glow">
                  <div className="text-4xl mb-6">📊</div>
                  <h4 className="text-red-400 font-semibold mb-4 text-lg">3. Análise</h4>
                  <p className="text-red-400/70 text-sm leading-relaxed">
                    Analisar descobertas e priorizar riscos
                  </p>
                </div>

                <div className="bg-black/30 border border-red-500/20 rounded-lg p-8 text-center w-full max-w-xs hover-glow">
                  <div className="text-4xl mb-6">📝</div>
                  <h4 className="text-red-400 font-semibold mb-4 text-lg">4. Relatório</h4>
                  <p className="text-red-400/70 text-sm leading-relaxed">
                    Entregar recomendações acionáveis
                  </p>
                </div>
              </div>
          </div>
        </div>

        {/* Contact CTA */}
        <div className="flex justify-center mb-24">
          <div className="w-full max-w-2xl">
            <TerminalWindow title="contact_sales.exe">
              <div className="p-10">
                <div className="text-green-400 mb-8">
                  <span className="text-red-500">root@redsec:~$</span> ./request_quote
                </div>

                <div className="space-y-8">
                  <p className="text-green-400/90 text-center text-lg leading-relaxed">
                    Pronto para fortalecer sua postura de segurança? Nossa equipe trabalhará com você
                    para projetar uma avaliação de segurança personalizada adaptada às suas necessidades específicas.
                  </p>

                  <div className="bg-black/50 border border-green-500/30 p-6 rounded-lg">
                    <div className="space-y-4 text-sm">
                      <div className="text-green-400">
                        <span className="text-blue-400">[INFO]</span> Consulta inicial gratuita disponível
                      </div>
                      <div className="text-green-400">
                        <span className="text-blue-400">[INFO]</span> Preços personalizados para clientes empresariais
                      </div>
                      <div className="text-green-400">
                        <span className="text-blue-400">[INFO]</span> Serviços de resposta de emergência disponíveis 24/7
                      </div>
                    </div>
                  </div>

                  <div className="text-center">
                    <button className="bg-green-500/20 border border-green-500 text-green-400 px-12 py-4 rounded-lg hover:bg-green-500/30 transition-all duration-300 hover-glow terminal-text font-medium">
                      Solicitar Orçamento
                    </button>
                  </div>
                </div>
              </div>
            </TerminalWindow>
          </div>
        </div>
        </div>
      </div>
    </div>
  );
}
