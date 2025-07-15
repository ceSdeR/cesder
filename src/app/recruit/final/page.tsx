'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import TerminalWindow from '@/components/TerminalWindow';

export default function FinalChallenge() {
  const [hashParts, setHashParts] = useState<string[]>([]);
  const [hashPartsMap, setHashPartsMap] = useState<{[key: number]: string}>({});
  const [fullHash, setFullHash] = useState('');
  const [hashInput, setHashInput] = useState('');
  const [crackResult, setCrackResult] = useState('');
  const [finalLink, setFinalLink] = useState('');
  const router = useRouter();

  useEffect(() => {
    // Collect all hash parts - only run on client side
    if (typeof window !== 'undefined') {
      const parts = [];
      const partsMap: {[key: number]: string} = {};

      for (let i = 1; i <= 6; i++) {
        const part = localStorage.getItem(`rsa_hash_part_${i}`);
        if (part) {
          parts.push(part);
          partsMap[i] = part;
        }
      }
      setHashParts(parts);
      setHashPartsMap(partsMap);

      if (parts.length === 6) {
        const combined = parts.join('');
        setFullHash(combined);
      }
    }
  }, []);

  const attemptCrack = () => {
    // Dynamic obfuscated solution check
    const getSolution = () => Buffer.from('RElTQ09SRA==', 'base64').toString();
    const getFinalUrl = () => Buffer.from('aHR0cHM6Ly9kaXNjb3JkLmdnL1NCUnJrN2pw', 'base64').toString();

    if (hashInput.toUpperCase() === getSolution()) {
      setCrackResult('success');
      setFinalLink(getFinalUrl());

      // Mark final challenge as complete
      const discovered = JSON.parse(localStorage.getItem('rsa_discovered_challenges') || '[]');
      if (!discovered.includes('Hash Cracking Challenge')) {
        discovered.push('Hash Cracking Challenge');
        localStorage.setItem('rsa_discovered_challenges', JSON.stringify(discovered));
      }
    } else {
      setCrackResult('failed');
    }
  };

  return (
    <div className="min-h-screen pt-20 cyber-grid">
      <div className="max-w-6xl mx-auto px-4 py-12 flex justify-center">
        <div className="w-full max-w-4xl">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-green-400 neon-green mb-4">
            <span className="text-red-500">[</span>FINAL CHALLENGE<span className="text-red-500">]</span>
          </h1>
          <p className="text-xl text-green-400/80 terminal-text">
            Combine the fragments and crack the hash
          </p>
        </div>

        {/* Hash Collection Status */}
        <div className="mb-8">
          <TerminalWindow title="hash_collector.py">
            <div className="p-6">
              <div className="text-green-400 mb-4">
                <span className="text-red-500">root@redsec:~$</span> python hash_collector.py --status
              </div>
              
              <div className="space-y-3 text-sm">
                <div className="text-green-400">
                  <span className="text-blue-400">Collected Fragments:</span> {hashParts.length}/5
                </div>
                
                <div className="space-y-2">
                  {[1, 2, 3, 4, 5].map((num) => {
                    const part = hashPartsMap[num];
                    return (
                      <div key={num} className="flex items-center space-x-2">
                        <span className={part ? 'text-green-400' : 'text-red-400'}>
                          {part ? '✓' : '✗'}
                        </span>
                        <span className="text-green-400/70">
                          Fragment {num}: {part || 'Not found'}
                        </span>
                      </div>
                    );
                  })}
                </div>
                
                {hashParts.length === 5 && (
                  <div className="mt-4 p-3 bg-green-500/20 border border-green-500/50 rounded">
                    <div className="text-green-400 font-mono">
                      Complete Hash: {fullHash}
                    </div>
                    <div className="text-green-400/70 text-sm mt-1">
                      All fragments collected! Ready for cracking.
                    </div>
                  </div>
                )}
              </div>
            </div>
          </TerminalWindow>
        </div>

        {/* Hash Cracking */}
        {hashParts.length === 5 && (
          <div className="mb-8">
            <TerminalWindow title="hashcat.exe">
              <div className="p-6">
                <div className="text-green-400 mb-4">
                  <span className="text-red-500">root@redsec:~$</span> hashcat -m 0 -a 3 {fullHash}
                </div>
                
                <div className="space-y-4">
                  <div className="text-green-400/80 text-sm">
                    <p>Hash Type: MD5 (detected)</p>
                    <p>Attack Mode: Brute Force / Dictionary</p>
                    <p>Target: {fullHash}</p>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="block text-green-400 text-sm">Enter cracked plaintext:</label>
                    <div className="flex space-x-2">
                      <input
                        type="text"
                        value={hashInput}
                        onChange={(e) => setHashInput(e.target.value)}
                        className="flex-1 bg-black border border-green-500/30 text-green-400 p-2 rounded focus:border-green-500 focus:outline-none font-mono"
                        placeholder="Enter the original text..."
                      />
                      <button
                        onClick={attemptCrack}
                        className="bg-green-500/20 border border-green-500 text-green-400 px-4 py-2 rounded hover:bg-green-500/30 transition-all duration-300 hover-glow terminal-text"
                      >
                        Verify
                      </button>
                    </div>
                  </div>
                  
                  {crackResult === 'success' && (
                    <div className="p-4 bg-green-500/20 border border-green-500/50 rounded">
                      <div className="text-green-400">
                        <span className="text-blue-400">[SUCCESS]</span> Hash cracked successfully!
                      </div>
                      <div className="text-red-400 font-mono mt-2">
                        Texto: {hashInput.toUpperCase()}
                      </div>
                      <div className="text-red-400/70 text-sm mt-1">
                        Todos os desafios completados! Acesso concedido ao Discord.
                      </div>
                    </div>
                  )}
                  
                  {crackResult === 'failed' && (
                    <div className="p-4 bg-red-500/20 border border-red-500/50 rounded">
                      <div className="text-red-400">
                        <span className="text-red-500">[FAILED]</span> Incorrect plaintext
                      </div>
                      <div className="text-yellow-400 text-sm mt-1">
                        Dica: Pense em uma plataforma de comunicação popular...
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </TerminalWindow>
          </div>
        )}

        {/* Final Link */}
        {finalLink && (
          <div className="mb-8">
            <TerminalWindow title="access_granted.log">
              <div className="p-6">
                <div className="text-green-400 mb-4">
                  <span className="text-red-500">root@redsec:~$</span> cat access_granted.log
                </div>
                
                <div className="space-y-4">
                  <div className="text-green-400">
                    <span className="text-blue-400">[CONGRATULATIONS]</span> All recruitment challenges completed!
                  </div>
                  
                  <div className="p-4 bg-gradient-to-r from-green-500/20 to-blue-500/20 border border-green-500/50 rounded">
                    <div className="text-red-400 font-semibold mb-2">🎉 ACESSO ELITE CONCEDIDO</div>
                    <div className="text-red-400/90 text-sm mb-3">
                      Você demonstrou com sucesso habilidades avançadas de cibersegurança em múltiplos domínios:
                    </div>
                    <ul className="text-red-400/80 text-sm space-y-1 mb-4">
                      <li>• Cross-Site Scripting (XSS)</li>
                      <li>• SQL Injection</li>
                      <li>• Controle de Acesso Quebrado</li>
                      <li>• Deserialização Insegura</li>
                      <li>• Manipulação de Cookie</li>
                      <li>• Esteganografia & Forense Digital</li>
                      <li>• Quebra de Hash Criptográfico</li>
                    </ul>

                    <div className="text-red-400 font-mono text-sm mb-4">
                      Discord da RedSec: <a href={finalLink} target="_blank" rel="noopener noreferrer" className="text-white hover:text-red-300 underline">{finalLink}</a>
                    </div>

                    <div className="mt-6 p-4 bg-blue-500/20 border border-blue-500/50 rounded">
                      <div className="text-blue-400 font-semibold mb-2">🚀 PRÓXIMO NÍVEL DESBLOQUEADO</div>
                      <div className="text-blue-400/90 text-sm mb-3">
                        Parabéns! Você completou todos os desafios básicos. Agora você tem acesso aos desafios avançados.
                      </div>
                      <button
                        onClick={() => router.push('/challenges/advanced/SBRrk7jp')}
                        className="bg-blue-500/20 border border-blue-500 text-blue-400 px-4 py-2 rounded hover:bg-blue-500/30 transition-all duration-300 hover-glow terminal-text text-sm"
                      >
                        Acessar Desafios Avançados
                      </button>
                    </div>
                  </div>

                  <div className="text-yellow-400 text-sm">
                    <span className="text-red-500">[AVISO]</span> Junte-se ao nosso Discord para continuar sua jornada na cibersegurança.
                  </div>
                </div>
              </div>
            </TerminalWindow>
          </div>
        )}

        {/* Instructions */}
        {hashParts.length < 6 && (
          <div className="mb-8">
            <TerminalWindow title="instructions.txt">
              <div className="p-6">
                <div className="text-green-400 mb-4">
                  <span className="text-red-500">root@redsec:~$</span> cat instructions.txt
                </div>
                
                <div className="space-y-4 text-sm text-green-400/80">
                  <p>
                    To access this final challenge, you must first complete all previous challenges
                    and collect the 6 hash fragments:
                  </p>
                  
                  <ul className="space-y-2 ml-4">
                    <li>1. XSS Challenge - Contact Form Vulnerability</li>
                    <li>2. SQL Injection - Admin Login Bypass</li>
                    <li>3. Broken Access Control - Secret File Access</li>
                    <li>4. Insecure Deserialization - Object Manipulation</li>
                    <li>5. Cookie Manipulation - Session Hijacking</li>
                    <li>6. Steganography - Hidden Message in Image</li>
                  </ul>
                  
                  
                </div>
              </div>
            </TerminalWindow>
          </div>
        )}

        {/* Navigation */}
        <div className="text-center">
          <button
            onClick={() => router.push('/recruit')}
            className="bg-green-500/20 border border-green-500 text-green-400 px-6 py-2 rounded hover:bg-green-500/30 transition-all duration-300 hover-glow terminal-text"
          >
            Return to Recruitment Portal
          </button>
        </div>
        </div>
      </div>
    </div>
  );
}
