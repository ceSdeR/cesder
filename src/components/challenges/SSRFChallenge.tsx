'use client';

import { useState } from 'react';
import TerminalWindow from '@/components/TerminalWindow';

interface SSRFChallengeProps {
  onComplete: () => void;
  completed: boolean;
}

export default function SSRFChallenge({ onComplete, completed }: SSRFChallengeProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [targetUrl, setTargetUrl] = useState('');
  const [response, setResponse] = useState('');
  const [discoveredServices, setDiscoveredServices] = useState<string[]>([]);
  const [exploitSuccess, setExploitSuccess] = useState(false);
  const [showNetworkMap, setShowNetworkMap] = useState(false);

  const generateInternalServices = () => {
    const generateCredentials = () => {
      const timestamp = Date.now().toString();
      // Simple hash function for browser compatibility
      let hash = 0;
      for (let i = 0; i < timestamp.length; i++) {
        const char = timestamp.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash; // Convert to 32bit integer
      }
      const hashStr = Math.abs(hash).toString(16).padStart(32, '0');
      return {
        user: hashStr.substring(0, 8),
        pass: hashStr.substring(8, 16),
        key: 'sk-' + hashStr.substring(16, 32)
      };
    };

    const creds = generateCredentials();

    return {
      'http://localhost:8080/admin': {
        response: `Admin Panel - Sensitive Configuration Data\nDatabase: mysql://${creds.user}:${creds.pass}@db.internal:3306\nAPI Keys: ${creds.key}`,
        sensitive: true
      },
      'http://127.0.0.1:6379/info': {
        response: 'Redis Server Info\nVersion: 6.2.1\nConnected clients: 5\nUsed memory: 2.1MB',
        sensitive: false
      },
      'http://192.168.1.100:22': {
        response: 'SSH-2.0-OpenSSH_8.2p1 Ubuntu-4ubuntu0.5',
        sensitive: false
      },
      'http://metadata.internal/v1/metadata': {
        response: 'Instance Metadata\nInstance ID: i-1234567890abcdef0\nIAM Role: ec2-admin-role\nSecurity Groups: sg-admin-access',
        sensitive: true
      },
      'file:///etc/passwd': {
        response: 'root:x:0:0:root:/root:/bin/bash\nwww-data:x:33:33:www-data:/var/www:/usr/sbin/nologin\nadmin:x:1000:1000:admin:/home/admin:/bin/bash',
        sensitive: true
      }
    };
  };

  const internalServices = generateInternalServices();

  const handleUrlSubmit = () => {
    const bypassPatterns = [
      'localhost',
      '127.0.0.1',
      '192.168.',
      '10.',
      '172.',
      'metadata',
      'file://',
      '0x7f000001',
      '2130706433',
      'localtest.me'
    ];

    const urlLower = targetUrl.toLowerCase();
    const hasBypass = bypassPatterns.some(pattern => urlLower.includes(pattern));

    if (hasBypass) {
      const matchedService = Object.keys(internalServices).find(service =>
        urlLower.includes(service.toLowerCase()) ||
        service.toLowerCase().includes(urlLower.replace('http://', '').replace('https://', ''))
      );

      if (matchedService) {
        const serviceData = internalServices[matchedService as keyof typeof internalServices];
        setResponse(serviceData.response);
        
        if (!discoveredServices.includes(matchedService)) {
          setDiscoveredServices([...discoveredServices, matchedService]);
        }

        if (serviceData.sensitive && !exploitSuccess) {
          setExploitSuccess(true);
          if (!completed) {
            onComplete();
          }
        }
      } else {
        setResponse('Connection timeout - Service not responding');
      }
    } else {
      setResponse('Error: External URLs are not allowed for security reasons');
    }
  };

  const networkTopology = `
    Internet
        |
   [WAF/Firewall]
        |
   [Web Server] (Public: 203.0.113.10)
        |
   [Internal Network: 192.168.1.0/24]
        |
        +-- [Admin Panel] (192.168.1.100:8080)
        +-- [Database] (192.168.1.101:3306)
        +-- [Redis Cache] (192.168.1.102:6379)
        +-- [Metadata Service] (169.254.169.254)
        +-- [File System] (file://)
  `;

  return (
    <div className="space-y-8">
      {/* Challenge Overview */}
      <TerminalWindow title="ssrf_challenge.py">
        <div className="p-6">
          <div className="text-green-400 mb-4">
            <span className="text-red-500">root@advanced:~$</span> python ssrf_challenge.py --info
          </div>
          
          <div className="space-y-4 text-green-400/90">
            <div className="p-4 bg-blue-500/20 border border-blue-500/50 rounded">
              <div className="text-blue-400 font-semibold mb-2">🎯 OBJECTIVE</div>
              <div className="text-blue-400/90 text-sm">
                Exploit a web service to access internal network resources.
              </div>
            </div>

            <div className="p-4 bg-yellow-500/20 border border-yellow-500/50 rounded">
              <div className="text-yellow-400 font-semibold mb-2">⚠️ SCENARIO</div>
              <div className="text-yellow-400/90 text-sm">
                A web application allows users to make requests to external URLs
                to fetch content. However, input validation is inadequate.
              </div>
            </div>
          </div>
        </div>
      </TerminalWindow>

      {/* Step Navigation */}
      <div className="flex justify-center space-x-4 mb-6">
        {[1, 2, 3, 4].map((step) => (
          <button
            key={step}
            onClick={() => setCurrentStep(step)}
            className={`px-4 py-2 rounded transition-all duration-300 ${
              currentStep === step
                ? 'bg-green-500/30 border border-green-500 text-green-400'
                : 'bg-gray-500/20 border border-gray-500/30 text-gray-400 hover:bg-gray-500/30'
            }`}
          >
            Step {step}
          </button>
        ))}
      </div>

      {/* Step 1: Understanding the Application */}
      {currentStep === 1 && (
        <TerminalWindow title="app_analysis.log">
          <div className="p-6">
            <div className="text-green-400 mb-4">
              <span className="text-red-500">root@advanced:~$</span> ./analyze_app --target url-fetcher
            </div>
            
            <div className="space-y-4">
              <div className="text-green-400">
                <span className="text-blue-400">[INFO]</span> Analyzing URL fetcher application...
              </div>
              
              <button
                onClick={() => setShowNetworkMap(true)}
                className="bg-green-500/20 border border-green-500 text-green-400 px-4 py-2 rounded hover:bg-green-500/30 transition-all duration-300"
              >
                View Network Topology
              </button>
            </div>
          </div>
        </TerminalWindow>
      )}

      {/* Step 2: Reconnaissance */}
      {currentStep === 2 && (
        <TerminalWindow title="reconnaissance.log">
          <div className="p-6">
            <div className="text-green-400 mb-4">
              <span className="text-red-500">root@advanced:~$</span> nmap -sn 192.168.1.0/24
            </div>
            
            <div className="space-y-4">
              <div className="text-green-400">
                <span className="text-blue-400">[INFO]</span> Scanning internal network...
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="p-4 bg-blue-500/20 border border-blue-500/50 rounded">
                  <div className="text-blue-400 font-semibold mb-2">🌐 SERVIÇOS DESCOBERTOS</div>
                  <div className="space-y-1 text-sm">
                    <div className="text-blue-400/90">192.168.1.100:8080 - Admin Panel</div>
                    <div className="text-blue-400/90">192.168.1.101:3306 - MySQL Database</div>
                    <div className="text-blue-400/90">192.168.1.102:6379 - Redis Cache</div>
                    <div className="text-blue-400/90">169.254.169.254 - Metadata Service</div>
                  </div>
                </div>

                <div className="p-4 bg-yellow-500/20 border border-yellow-500/50 rounded">
                  <div className="text-yellow-400 font-semibold mb-2">🎯 ALVOS PRIORITÁRIOS</div>
                  <div className="space-y-1 text-sm">
                    <div className="text-yellow-400/90">• Admin Panel (credenciais)</div>
                    <div className="text-yellow-400/90">• Metadata Service (tokens)</div>
                    <div className="text-yellow-400/90">• File System (configurações)</div>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-purple-500/20 border border-purple-500/50 rounded">
                <div className="text-purple-400 font-semibold mb-2">🔧 TÉCNICAS DE BYPASS</div>
                <div className="text-purple-400/90 text-sm space-y-1">
                  <div>• Usar diferentes representações de IP (hex, decimal)</div>
                  <div>• Explorar redirecionamentos HTTP</div>
                  <div>• Usar esquemas alternativos (file://, gopher://)</div>
                  <div>• Bypass com subdomínios (localtest.me)</div>
                </div>
              </div>
            </div>
          </div>
        </TerminalWindow>
      )}

      {/* Step 3: Exploitation */}
      {currentStep === 3 && (
        <TerminalWindow title="ssrf_exploit.py">
          <div className="p-6">
            <div className="text-green-400 mb-4">
              <span className="text-red-500">root@advanced:~$</span> python ssrf_exploit.py --target
            </div>
            
            <div className="space-y-4">
              <div className="text-green-400/90 text-sm mb-4">
                Teste diferentes URLs para contornar os filtros e acessar recursos internos. 
                Tente diferentes técnicas de bypass para descobrir informações sensíveis.
              </div>

              <div className="space-y-2">
                <label className="text-green-400 text-sm">Target URL:</label>
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={targetUrl}
                    onChange={(e) => setTargetUrl(e.target.value)}
                    placeholder="http://example.com ou tente bypass..."
                    className="flex-1 bg-black/50 border border-green-500/30 rounded p-2 text-green-400 text-sm focus:border-green-500 focus:outline-none"
                  />
                  <button
                    onClick={handleUrlSubmit}
                    className="bg-red-500/20 border border-red-500 text-red-400 px-4 py-2 rounded hover:bg-red-500/30 transition-all duration-300"
                  >
                    Fetch URL
                  </button>
                </div>
              </div>

              {response && (
                <div className="space-y-2">
                  <div className="text-green-400 text-sm">Response:</div>
                  <div className="bg-black/50 p-4 rounded border border-green-500/30">
                    <pre className="text-green-400/80 text-xs whitespace-pre-wrap">
                      {response}
                    </pre>
                  </div>
                </div>
              )}

              <div className="grid md:grid-cols-2 gap-4">
                <div className="p-3 bg-gray-500/20 border border-gray-500/30 rounded">
                  <div className="text-gray-400 font-semibold mb-2 text-sm">💡 DICAS DE BYPASS</div>
                  <div className="text-gray-400/80 text-xs space-y-1">
                 
                  </div>
                </div>

                <div className="p-3 bg-blue-500/20 border border-blue-500/30 rounded">
                  <div className="text-blue-400 font-semibold mb-2 text-sm">🎯 SERVIÇOS DESCOBERTOS</div>
                  <div className="text-blue-400/80 text-xs space-y-1">
                    {discoveredServices.length > 0 ? (
                      discoveredServices.map((service, index) => (
                        <div key={index}>✓ {service}</div>
                      ))
                    ) : (
                      <div>Nenhum serviço descoberto ainda</div>
                    )}
                  </div>
                </div>
              </div>

              {exploitSuccess && (
                <div className="p-4 bg-green-500/20 border border-green-500/50 rounded">
                  <div className="text-green-400 font-semibold mb-2">✅ CHALLENGE COMPLETED!</div>
                  <div className="text-green-400/90 text-sm">
                    Successfully accessed internal resources!
                  </div>
                </div>
              )}
            </div>
          </div>
        </TerminalWindow>
      )}

      {/* Step 4: Impact and Mitigation */}
      {currentStep === 4 && (
        <TerminalWindow title="impact_analysis.log">
          <div className="p-6">
            <div className="text-green-400 mb-4">
              <span className="text-red-500">root@advanced:~$</span> ./analyze_impact --ssrf-results
            </div>
            
            <div className="space-y-4">
              {exploitSuccess ? (
                <>
                  <div className="p-4 bg-green-500/20 border border-green-500/50 rounded">
                    <div className="text-green-400 font-semibold mb-2">🎉 ATAQUE BEM-SUCEDIDO!</div>
                    <div className="text-green-400/90 text-sm">
                      Você conseguiu explorar a vulnerabilidade SSRF e acessar recursos internos sensíveis.
                    </div>
                  </div>


                </>
              ) : (
                <div className="p-4 bg-yellow-500/20 border border-yellow-500/50 rounded">
                  <div className="text-yellow-400 font-semibold mb-2">⏳ AGUARDANDO EXPLOIT</div>
                  <div className="text-yellow-400/90 text-sm">
                    Complete o Step 3 para ver o impacto do ataque SSRF.
                  </div>
                </div>
              )}

              <div className="p-4 bg-purple-500/20 border border-purple-500/50 rounded">
                <div className="text-purple-400 font-semibold mb-2">🛡️ MITIGAÇÕES</div>
                <div className="text-purple-400/90 text-sm space-y-1">
                  <div>• Implementar whitelist de domínios permitidos</div>
                  <div>• Validar e sanitizar todas as URLs de entrada</div>
                  <div>• Bloquear IPs privados e localhost</div>
                  <div>• Usar proxy dedicado para requisições externas</div>
                  <div>• Implementar timeout e rate limiting</div>
                  <div>• Desabilitar redirecionamentos automáticos</div>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="p-3 bg-blue-500/20 border border-blue-500/30 rounded">
                  <div className="text-blue-400 font-semibold mb-2 text-sm">📊 ESTATÍSTICAS</div>
                  <div className="text-blue-400/80 text-xs space-y-1">
                    <div>Serviços descobertos: {discoveredServices.length}</div>
                    <div>Status: {exploitSuccess ? 'Comprometido' : 'Seguro'}</div>
                  </div>
                </div>

                <div className="p-3 bg-green-500/20 border border-green-500/30 rounded">
                  <div className="text-green-400 font-semibold mb-2 text-sm">🏆 PONTUAÇÃO</div>
                  <div className="text-green-400/80 text-xs">
                    {exploitSuccess ? '+200 pontos' : '0 pontos'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </TerminalWindow>
      )}

      {/* Network Map Modal */}
      {showNetworkMap && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-black border border-green-500 rounded-lg max-w-2xl w-full">
            <TerminalWindow title="network_topology.txt">
              <div className="p-6">
                <pre className="text-green-400/80 text-xs">
                  {networkTopology}
                </pre>
                <button
                  onClick={() => setShowNetworkMap(false)}
                  className="mt-4 bg-red-500/20 border border-red-500 text-red-400 px-4 py-2 rounded hover:bg-red-500/30 transition-all duration-300"
                >
                  Close
                </button>
              </div>
            </TerminalWindow>
          </div>
        </div>
      )}
    </div>
  );
}
