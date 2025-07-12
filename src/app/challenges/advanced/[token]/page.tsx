'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import TerminalWindow from '@/components/TerminalWindow';
import AdvancedProgressTracker from '@/components/AdvancedProgressTracker';

export default function AdvancedChallenges() {
  const params = useParams();
  const router = useRouter();
  const [validToken, setValidToken] = useState(false);
  const [loading, setLoading] = useState(true);
  const [completedChallenges, setCompletedChallenges] = useState<string[]>([]);

  useEffect(() => {
    // Validate token - now using Discord invite code
    const token = params.token as string;
    const validTokens = [
      'SBRrk7jp',  // Discord invite code from forensics challenge
      '7f8e9d2a1b3c4e5f',  // Legacy token
      'advanced_access_granted',
      'elite_hacker_verified'
    ];

    if (validTokens.includes(token)) {
      setValidToken(true);
    }
    setLoading(false);

    // Load completed challenges
    const completed = JSON.parse(localStorage.getItem('rsa_advanced_challenges') || '[]');
    setCompletedChallenges(completed);
  }, [params.token]);

  const challenges = [
    {
      id: 'csrf',
      name: 'Cross-Site Request Forgery (CSRF)',
      description: 'Exploit CSRF vulnerability to perform unauthorized actions',
      difficulty: 'Advanced',
      points: 150,
      status: completedChallenges.includes('csrf') ? 'completed' : 'available'
    },
    {
      id: 'ssrf',
      name: 'Server-Side Request Forgery (SSRF)',
      description: 'Manipulate server requests to access internal resources',
      difficulty: 'Expert',
      points: 200,
      status: completedChallenges.includes('ssrf') ? 'completed' : 'available'
    },
    {
      id: 'xxe',
      name: 'XML External Entity (XXE)',
      description: 'Exploit XML parsing vulnerabilities to read sensitive files',
      difficulty: 'Expert',
      points: 200,
      status: completedChallenges.includes('xxe') ? 'completed' : 'available'
    },
    {
      id: 'rce',
      name: 'Remote Code Execution (RCE)',
      description: 'Achieve code execution on the target server',
      difficulty: 'Master',
      points: 300,
      status: completedChallenges.includes('rce') ? 'completed' : 'locked'
    },
    {
      id: 'privilege_escalation',
      name: 'Privilege Escalation',
      description: 'Escalate from user to administrator privileges',
      difficulty: 'Master',
      points: 300,
      status: completedChallenges.includes('privilege_escalation') ? 'completed' : 'locked'
    }
  ];

  if (loading) {
    return (
      <div className="min-h-screen pt-20 cyber-grid flex items-center justify-center">
        <div className="text-green-400 text-xl">
          Validating access token<span className="loading-dots"></span>
        </div>
      </div>
    );
  }

  if (!validToken) {
    return (
      <div className="min-h-screen pt-20 cyber-grid">
        <div className="max-w-6xl mx-auto px-4 py-12 flex justify-center">
          <div className="w-full max-w-4xl">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-red-400 neon-red mb-4">
              <span className="text-red-500">[</span>ACCESS DENIED<span className="text-red-500">]</span>
            </h1>
            <TerminalWindow title="access_control.log">
              <div className="p-6">
                <div className="text-red-400 mb-4">
                  <span className="text-red-500">[ERROR]</span> Invalid access token
                </div>
                <div className="space-y-2 text-sm">
                  <div className="text-red-400">
                    Token: {params.token}
                  </div>
                  <div className="text-red-400">
                    Status: UNAUTHORIZED
                  </div>
                  
                </div>
              </div>
            </TerminalWindow>
            
            <button
              onClick={() => router.push('/recruit')}
              className="mt-8 bg-green-500/20 border border-green-500 text-green-400 px-6 py-2 rounded hover:bg-green-500/30 transition-all duration-300 hover-glow terminal-text"
            >
              Return to Recruitment
            </button>
          </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-20 cyber-grid">
      <div className="max-w-6xl mx-auto px-4 py-12 flex justify-center">
        <div className="w-full max-w-5xl">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-6xl font-bold text-green-400 neon-green mb-4">
            <span className="text-red-500">[</span>ADVANCED PORTAL<span className="text-red-500">]</span>
          </h1>
          <p className="text-xl text-green-400/80 terminal-text">
            Elite-level cybersecurity challenges
          </p>
        </div>

        {/* Welcome Message */}
        <div className="mb-12">
          <TerminalWindow title="welcome.exe">
            <div className="p-6">
              <div className="text-green-400 mb-4">
                <span className="text-red-500">root@advanced:~$</span> cat welcome.txt
              </div>

              <div className="space-y-4 text-green-400/90">
                <div className="p-4 bg-green-500/20 border border-green-500/50 rounded">
                  <div className="text-green-400 font-semibold mb-2">🎉 PARABÉNS!</div>
                  <div className="text-green-400/90 text-sm">
                    Você completou com sucesso todos os desafios básicos de recrutamento e ganhou acesso
                    ao nosso portal de testes avançados. Estes desafios representam cenários do mundo real
                    encontrados em engajamentos profissionais de teste de penetração.
                  </div>
                </div>

                {params.token && (
                  <div className="p-4 bg-blue-500/20 border border-blue-500/50 rounded">
                    <div className="text-blue-400 font-semibold mb-2">🔍 ACESSO AVANÇADO DETECTADO</div>
                    <div className="text-blue-400/90 text-sm space-y-2">
                      <div>✅ Completou desafios de segurança avançados</div>
                      <div>✅ Demonstrou habilidades em análise criptográfica</div>
                      <div>✅ Obteve acesso autorizado a esta área restrita</div>
                      <div className="mt-2 text-purple-400">
                        💡 <strong>Status:</strong> Candidato qualificado para posições avançadas
                      </div>
                    </div>
                  </div>
                )}

                <div className="space-y-2 text-sm">
                  <div className="text-green-400">
                    <span className="text-blue-400">Nível de Acesso:</span> ELITE
                  </div>
                  <div className="text-green-400">
                    <span className="text-blue-400">Token:</span> {params.token}
                  </div>
                  <div className="text-green-400">
                    <span className="text-blue-400">Desafios Disponíveis:</span> {challenges.length}
                  </div>
                  <div className="text-green-400">
                    <span className="text-blue-400">Pontos Totais:</span> {challenges.reduce((sum, c) => sum + c.points, 0)}
                  </div>
                </div>
              </div>
            </div>
          </TerminalWindow>
        </div>

        {/* Challenges Grid */}
        <div className="grid md:grid-cols-2 gap-6 mb-12">
          {challenges.map((challenge) => (
            <div
              key={challenge.id}
              className={`bg-black/50 border rounded-lg p-6 transition-all duration-300 ${
                challenge.status === 'completed'
                  ? 'border-green-500 shadow-[0_0_20px_rgba(0,255,0,0.3)]'
                  : challenge.status === 'locked'
                  ? 'border-red-500/30 opacity-50'
                  : 'border-green-500/30 hover-glow cursor-pointer'
              }`}
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-green-400 neon-green mb-2">
                    {challenge.name}
                  </h3>
                  <p className="text-green-400/70 text-sm mb-3">
                    {challenge.description}
                  </p>
                </div>
                <div className="text-right">
                  <div className={`text-xs px-2 py-1 rounded ${
                    challenge.difficulty === 'Advanced' ? 'bg-yellow-500/20 text-yellow-400' :
                    challenge.difficulty === 'Expert' ? 'bg-orange-500/20 text-orange-400' :
                    'bg-red-500/20 text-red-400'
                  }`}>
                    {challenge.difficulty}
                  </div>
                  <div className="text-blue-400 font-mono text-sm mt-1">
                    {challenge.points} pts
                  </div>
                </div>
              </div>
              
              <div className="flex justify-between items-center">
                <div className={`text-sm ${
                  challenge.status === 'completed' ? 'text-green-400' :
                  challenge.status === 'locked' ? 'text-red-400' :
                  'text-yellow-400'
                }`}>
                  {challenge.status === 'completed' ? '✓ Completed' :
                   challenge.status === 'locked' ? '🔒 Locked' :
                   '⚡ Available'}
                </div>
                
                {challenge.status === 'available' && (
                  <button
                    onClick={() => router.push(`/challenges/advanced/${params.token}/${challenge.id}`)}
                    className="bg-green-500/20 border border-green-500 text-green-400 px-4 py-1 rounded hover:bg-green-500/30 transition-all duration-300 text-sm"
                  >
                    Start Challenge
                  </button>
                )}

                {challenge.status === 'completed' && (
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => router.push(`/challenges/advanced/${params.token}/${challenge.id}`)}
                      className="bg-blue-500/20 border border-blue-500 text-blue-400 px-3 py-1 text-xs rounded hover:bg-blue-500/30 transition-all duration-300"
                    >
                      Review
                    </button>
                    <div className="text-green-400 text-sm">
                      ✓ {challenge.points} pts
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Advanced Progress Tracker */}
        <div className="mb-8">
          <AdvancedProgressTracker
            token={params.token as string}
            onProgressUpdate={(progress) => {
              // Update local state when progress changes
              setCompletedChallenges(progress.completedChallenges);
            }}
          />
        </div>

        {/* Discord Tips Section */}
        {params.token === 'SBRrk7jp' && (
          <div className="mb-8">
            <TerminalWindow title="discord_integration.py">
              <div className="p-6">
                <div className="text-green-400 mb-4">
                  <span className="text-red-500">root@advanced:~$</span> python discord_integration.py --tips
                </div>

                <div className="space-y-4">
                  <div className="p-4 bg-purple-500/20 border border-purple-500/50 rounded">
                    <div className="text-purple-400 font-semibold mb-2">💬 RECURSOS AVANÇADOS</div>
                    <div className="text-purple-400/90 text-sm space-y-2">
                      <div>🔗 <strong>Acesso:</strong> Área restrita para candidatos qualificados</div>
                      <div>🎯 <strong>Propósito:</strong> Networking, desenvolvimento técnico, oportunidades</div>
                      <div>👥 <strong>Comunidade:</strong> Profissionais de cibersegurança certificados</div>
                      <div>📚 <strong>Recursos:</strong> Treinamentos avançados, projetos especiais, mentoria</div>
                    </div>
                  </div>

                  <div className="p-4 bg-yellow-500/20 border border-yellow-500/50 rounded">
                    <div className="text-yellow-400 font-semibold mb-2">⚡ PRÓXIMOS PASSOS</div>
                    <div className="text-yellow-400/90 text-sm space-y-1">
                      <div>1. Entre no Discord da RedSec Alliance</div>
                      <div>2. Complete os desafios avançados abaixo</div>
                      <div>3. Participe das discussões da comunidade</div>
                      <div>4. Aguarde contato da equipe de recrutamento</div>
                    </div>
                  </div>
                </div>
              </div>
            </TerminalWindow>
          </div>
        )}

        {/* Final Message */}
        {completedChallenges.length === challenges.length && (
          <div className="text-center">
            <TerminalWindow title="recruitment_complete.exe">
              <div className="p-6">
                <div className="text-green-400 mb-4">
                  <span className="text-red-500">root@advanced:~$</span> ./recruitment_status
                </div>

                <div className="space-y-4">
                  <div className="text-green-400">
                    <span className="text-blue-400">[SUCESSO]</span> Todos os desafios avançados completados!
                  </div>

                  <div className="p-4 bg-gradient-to-r from-green-500/20 to-blue-500/20 border border-green-500/50 rounded">
                    <div className="text-green-400 font-semibold mb-2">🏆 STATUS ELITE ALCANÇADO</div>
                    <div className="text-green-400/90 text-sm mb-4">
                      Você demonstrou habilidades excepcionais em cibersegurança e está qualificado
                      para nossas posições mais avançadas. Sua certificação está pronta!
                    </div>

                    <button
                      onClick={() => router.push(`/challenges/advanced/${params.token}/certificate`)}
                      className="bg-yellow-500/20 border border-yellow-500 text-yellow-400 px-6 py-2 rounded hover:bg-yellow-500/30 transition-all duration-300 hover-glow"
                    >
                      🏆 Claim Your Certificate
                    </button>
                  </div>

                  <div className="p-4 bg-red-500/20 border border-red-500/50 rounded">
                    <div className="text-red-400 font-semibold mb-2">🎯 RECRUTAMENTO FINAL</div>
                    <div className="text-red-400/90 text-sm space-y-2">
                      <div>📧 <strong>Contato:</strong> elite-recruitment@redsecalliance.com</div>
                      <div>💬 <strong>Discord:</strong> Mencione sua conclusão no canal #recrutamento</div>
                      <div>🏅 <strong>Certificado:</strong> Será enviado via Discord</div>
                      <div>⏰ <strong>Prazo:</strong> Resposta em até 48 horas</div>
                    </div>
                  </div>

                  <div className="text-green-400 font-mono text-sm">
                    Token de Conclusão: RSA-ELITE-{params.token}-{Date.now().toString().slice(-6)}
                  </div>
                </div>
              </div>
            </TerminalWindow>
          </div>
        )}
        </div>
      </div>
    </div>
  );
}
