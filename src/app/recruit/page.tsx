'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import TerminalWindow from '@/components/TerminalWindow';
import ProgressTracker from '@/components/ProgressTracker';

export default function Recruit() {
  const [discoveredChallenges, setDiscoveredChallenges] = useState<string[]>([]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const discovered = localStorage.getItem('rsa_discovered_challenges');
      if (discovered) {
        setDiscoveredChallenges(JSON.parse(discovered));
      }
    }
  }, []);

  return (
    <div className="min-h-screen pt-20 cyber-grid">
      <div className="max-w-5xl mx-auto px-4 py-12" style={{marginLeft: '15%'}}>
        <div className="text-center mb-20 mt-16">
          <div className="flex flex-col items-center space-y-6 mb-8">
            <img
              src="/transparent_bg_new.png"
              alt="RedSecAlliance Logo"
              className="h-20 md:h-24 w-auto"
            />
          </div>
          <h1 className="text-4xl md:text-6xl font-bold text-red-400 neon-red mb-6">
            <span className="text-white">[</span>RECRUTAMENTO<span className="text-white">]</span>
          </h1>
          <p className="text-xl text-red-400/80 terminal-text max-w-2xl mx-auto">
            Junte-se à elite. Prove seu valor.
          </p>
        </div>

        {/* Warning Notice */}
        <div className="mb-12">
          <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-6 text-center">
            <div className="text-yellow-400 mb-4 text-lg">
              <span className="text-red-500">[AVISO]</span> PROCESSO DE RECRUTAMENTO CONFIDENCIAL
            </div>
            <p className="text-red-400/90">
              Este é um ambiente de teste controlado para fins educacionais.
              Complete os desafios para demonstrar suas habilidades em cibersegurança.
            </p>
          </div>
        </div>

        <div className="mb-24 max-w-5xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 mb-16">
            <div className="flex justify-center">
              <div className="w-full max-w-lg">
            <TerminalWindow title="requirements.txt">
              <div className="p-8">
                <div className="text-green-400 mb-6">
                  <span className="text-red-500">root@redsec:~$</span> cat requirements.txt
                </div>
                <div className="space-y-6 text-sm">
                  <h3 className="text-green-400 font-semibold text-base">Qualificações Mínimas:</h3>
                  <ul className="space-y-3 text-green-400/80 leading-relaxed">
                    <li>• 3+ anos de experiência em cibersegurança</li>
                    <li>• Proficiência em testes de penetração</li>
                    <li>• Conhecimento do OWASP Top 10</li>
                    <li>• Experiência com sistemas Linux/Unix</li>
                    <li>• Habilidades de programação (Python, Bash, etc.)</li>
                    <li>• Certificações de segurança preferenciais</li>
                  </ul>

                  <h3 className="text-green-400 font-semibold mt-8 text-base">Habilidades Desejadas:</h3>
                  <ul className="space-y-3 text-green-400/80 leading-relaxed">
                    <li>• Técnicas avançadas de exploração</li>
                    <li>• Engenharia reversa</li>
                    <li>• Engenharia social</li>
                    <li>• Conhecimento em criptografia</li>
                    <li>• Expertise em segurança na nuvem</li>
                  </ul>
                </div>
              </div>
            </TerminalWindow>
              </div>
            </div>

            <div className="flex justify-center">
              <div className="w-full max-w-lg">
            <TerminalWindow title="process.exe">
              <div className="p-8">
                <div className="text-green-400 mb-6">
                  <span className="text-red-500">root@redsec:~$</span> ./recruitment_process --show
                </div>
                <div className="space-y-5 text-sm">
                  <div className="flex items-center space-x-4">
                    <span className="text-blue-400 font-semibold text-base">1.</span>
                    <span className="text-green-400/80">Triagem Inicial</span>
                  </div>
                  <div className="flex items-center space-x-4">
                    <span className="text-blue-400 font-semibold text-base">2.</span>
                    <span className="text-green-400/80">Desafios Técnicos</span>
                  </div>
                  <div className="flex items-center space-x-4">
                    <span className="text-blue-400 font-semibold text-base">3.</span>
                    <span className="text-green-400/80">Avaliação Prática</span>
                  </div>
                  <div className="flex items-center space-x-4">
                    <span className="text-blue-400 font-semibold text-base">4.</span>
                    <span className="text-green-400/80">Entrevista Final</span>
                  </div>

                  <div className="mt-8 p-5 bg-yellow-500/20 border border-yellow-500/50 rounded-lg">
                    <div className="text-yellow-400 text-sm">
                      <span className="font-semibold">[DICA]</span> O teste real já começou.
                      Procure mais profundamente nesta página...
                    </div>
                  </div>
                </div>
              </div>
            </TerminalWindow>
              </div>
            </div>
          </div>
        </div>

        <div className="mb-24 flex justify-center">
          <div className="w-full max-w-3xl">
          <TerminalWindow title="contact_form.php">
            <div className="p-8">
              <div className="text-green-400 mb-6">
                <span className="text-red-500">root@redsec:~$</span> php contact_form.php
              </div>
              
              <form className="space-y-8">
                <div>
                  <label className="block text-green-400 text-sm mb-3">Nome:</label>
                  <input
                    type="text"
                    className="w-full bg-black border border-green-500/30 text-green-400 p-4 rounded focus:border-green-500 focus:outline-none font-mono"
                    placeholder="Digite seu nome"
                  />
                </div>

                <div>
                  <label className="block text-green-400 text-sm mb-3">Email:</label>
                  <input
                    type="email"
                    className="w-full bg-black border border-green-500/30 text-green-400 p-4 rounded focus:border-green-500 focus:outline-none font-mono"
                    placeholder="seu.email@dominio.com"
                  />
                </div>

                <div>
                  <label className="block text-green-400 text-sm mb-3">Mensagem:</label>
                  <textarea
                    rows={5}
                    className="w-full bg-black border border-green-500/30 text-green-400 p-4 rounded focus:border-green-500 focus:outline-none font-mono"
                    placeholder="Conte-nos sobre sua experiência e por que deseja se juntar à RedSecAlliance..."
                  />
                </div>
                
                <div className="text-center">
                  <Link
                    href="/recruit/contact"
                    className="inline-block bg-green-500/20 border border-green-500 text-green-400 px-8 py-3 rounded-lg hover:bg-green-500/30 transition-all duration-300 hover-glow terminal-text font-medium"
                  >
                    Enviar Candidatura
                  </Link>
                </div>
              </form>
            </div>
          </TerminalWindow>
          </div>
        </div>

        {discoveredChallenges.length > 0 && (
          <div className="mb-24 flex justify-center">
            <div className="w-full max-w-3xl">
            <TerminalWindow title="challenge_progress.log">
              <div className="p-6">
                <div className="text-green-400 mb-4">
                  <span className="text-red-500">root@redsec:~$</span> tail -f challenge_progress.log
                </div>
                <div className="space-y-2 text-sm">
                  {discoveredChallenges.map((challenge, index) => (
                    <div key={index} className="text-green-400">
                      <span className="text-blue-400">[{new Date().toISOString()}]</span>
                      <span className="text-yellow-400"> DESAFIO DESCOBERTO: </span>
                      {challenge}
                    </div>
                  ))}
                  <div className="text-green-400/60 mt-4">
                    Progresso: {discoveredChallenges.length}/5 desafios encontrados
                  </div>
                </div>
              </div>
            </TerminalWindow>
            </div>
          </div>
        )}

        {/* Progress Tracker */}
        <div className="mt-12">
          <ProgressTracker />
        </div>

        <div className="text-center text-green-400/40 text-xs mt-8">
          <p>© 2024 RedSecAlliance. All rights reserved.</p>
          <p className="mt-2">
            "            &quot;Hackeia ai porrão&quot;"
          </p>
        </div>
      </div>
    </div>
  );
}
