'use client';

import { useState } from 'react';
import TerminalWindow from '@/components/TerminalWindow';

interface XXEChallengeProps {
  onComplete: () => void;
  completed: boolean;
}

export default function XXEChallenge({ onComplete, completed }: XXEChallengeProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [xmlPayload, setXmlPayload] = useState('');
  const [response, setResponse] = useState('');
  const [exploitSuccess, setExploitSuccess] = useState(false);
  const [showVulnerableCode, setShowVulnerableCode] = useState(false);
  const [discoveredFiles, setDiscoveredFiles] = useState<string[]>([]);

  const generateSystemFiles = () => {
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
        dbUser: hashStr.substring(0, 8),
        dbPass: hashStr.substring(8, 24),
        saltedHash: '$6$' + hashStr.substring(24, 32) + '$' + hashStr.substring(32, 48)
      };
    };

    const creds = generateCredentials();

    return {
      '/etc/passwd': `root:x:0:0:root:/root:/bin/bash
daemon:x:1:1:daemon:/usr/sbin:/usr/sbin/nologin
www-data:x:33:33:www-data:/var/www:/usr/sbin/nologin
admin:x:1000:1000:admin:/home/admin:/bin/bash`,
      '/etc/shadow': `root:${creds.saltedHash}:18000:0:99999:7:::
admin:${creds.saltedHash}:18000:0:99999:7:::`,
      '/home/admin/.ssh/id_rsa': `-----BEGIN RSA PRIVATE KEY-----
MIIEpAIBAAKCAQEA7yITnIwpfQWP9a+wGmz3BgwGiLglAiGUztQinfAApxM8mX/+
[... SSH private key content ...]
-----END RSA PRIVATE KEY-----`,
      '/var/www/config.php': `<?php
$db_host = "localhost";
$db_user = "${creds.dbUser}";
$db_pass = "${creds.dbPass}";
$db_name = "production_db";
$api_key = "sk-${creds.dbUser}${creds.dbPass}";
?>`,
      '/proc/version': `Linux version 5.4.0-74-generic (buildd@lgw01-amd64-039) (gcc version 9.4.0 (Ubuntu 9.4.0-1ubuntu1~20.04.1)) #83-Ubuntu SMP Sat May 8 02:35:39 UTC 2021`
    };
  };

  const systemFiles = generateSystemFiles();

  const vulnerableCode = `<?php
function processXML($xmlData) {
    $dom = new DOMDocument();
    $dom->loadXML($xmlData, LIBXML_NOENT | LIBXML_DTDLOAD);

    $users = $dom->getElementsByTagName('user');
    foreach ($users as $user) {
        $name = $user->getElementsByTagName('name')->item(0)->nodeValue;
        $email = $user->getElementsByTagName('email')->item(0)->nodeValue;

        return "User: $name, Email: $email";
    }
}
?>`;

  const handleXMLSubmit = () => {
    const payloadLower = xmlPayload.toLowerCase();
    
    const xxePatterns = [
      '<!entity',
      'system',
      'file://',
      '/etc/passwd',
      '/etc/shadow',
      'config.php',
      'id_rsa'
    ];

    const hasXXEPattern = xxePatterns.some(pattern => payloadLower.includes(pattern));

    if (hasXXEPattern) {
      const accessedFile = Object.keys(systemFiles).find(file =>
        payloadLower.includes(file.toLowerCase())
      );

      if (accessedFile) {
        const fileContent = systemFiles[accessedFile as keyof typeof systemFiles];
        setResponse(`XML Processing Result:\n\n${fileContent}`);
        
        if (!discoveredFiles.includes(accessedFile)) {
          setDiscoveredFiles([...discoveredFiles, accessedFile]);
        }

        if (accessedFile.includes('passwd') || accessedFile.includes('config') || accessedFile.includes('id_rsa')) {
          setExploitSuccess(true);
          if (!completed) {
            onComplete();
          }
        }
      } else {
        setResponse('XML Processing Result:\n\nFile not found or access denied');
      }
    } else {
      setResponse('XML Processing Result:\n\nInvalid XML format');
    }
  };

  const examplePayload = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE users [
  <!ENTITY xxe SYSTEM "file:///etc/passwd">
]>
<users>
  <user>
    <name>&xxe;</name>
    <email>test@example.com</email>
  </user>
</users>`;

  return (
    <div className="space-y-8">
      {/* Challenge Overview */}
      <TerminalWindow title="xxe_challenge.py">
        <div className="p-6">
          <div className="text-green-400 mb-4">
            <span className="text-red-500">root@advanced:~$</span> python xxe_challenge.py --info
          </div>
          
          <div className="space-y-4 text-green-400/90">
            <div className="p-4 bg-blue-500/20 border border-blue-500/50 rounded">
              <div className="text-blue-400 font-semibold mb-2">🎯 OBJECTIVE</div>
              <div className="text-blue-400/90 text-sm">
                Exploit an XML parser to read system files.
              </div>
            </div>

            <div className="p-4 bg-yellow-500/20 border border-yellow-500/50 rounded">
              <div className="text-yellow-400 font-semibold mb-2">⚠️ SCENARIO</div>
              <div className="text-yellow-400/90 text-sm">
                A web application processes XML data from users.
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

      {/* Step 1: Understanding XXE */}
      {currentStep === 1 && (
        <TerminalWindow title="xxe_analysis.log">
          <div className="p-6">
            <div className="text-green-400 mb-4">
              <span className="text-red-500">root@advanced:~$</span> ./analyze_xml_parser --target webapp
            </div>
            
            <div className="space-y-4">
              <div className="text-green-400">
                <span className="text-blue-400">[INFO]</span> Analyzing XML parser configuration...
              </div>
              
              <div className="p-4 bg-red-500/20 border border-red-500/50 rounded">
                <div className="text-red-400 font-semibold mb-2">🔍 VULNERABILIDADE ENCONTRADA</div>
                <div className="text-red-400/90 text-sm space-y-2">
                  <div>• Parser XML com entidades externas habilitadas</div>
                  <div>• Não há sanitização de entrada XML</div>
                  <div>• LIBXML_NOENT flag ativada</div>
                  <div>• Processamento de DTD habilitado</div>
                </div>
              </div>

              <button
                onClick={() => setShowVulnerableCode(true)}
                className="bg-green-500/20 border border-green-500 text-green-400 px-4 py-2 rounded hover:bg-green-500/30 transition-all duration-300"
              >
                View Code
              </button>
            </div>
          </div>
        </TerminalWindow>
      )}

      {/* Step 2: Target Analysis */}
      {currentStep === 2 && (
        <TerminalWindow title="target_analysis.log">
          <div className="p-6">
            <div className="text-green-400 mb-4">
              <span className="text-red-500">root@advanced:~$</span> ls -la /etc/ /home/admin/ /var/www/
            </div>
            
            <div className="space-y-4">
              <div className="text-green-400">
                <span className="text-blue-400">[INFO]</span> Enumerating potential target files...
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="p-4 bg-blue-500/20 border border-blue-500/50 rounded">
                  <div className="text-blue-400 font-semibold mb-2">🎯 TARGET FILES</div>
                  <div className="space-y-1 text-sm">
                    <div className="text-blue-400/90">/etc/passwd</div>
                    <div className="text-blue-400/90">/etc/shadow</div>
                    <div className="text-blue-400/90">/home/admin/.ssh/id_rsa</div>
                    <div className="text-blue-400/90">/var/www/config.php</div>
                  </div>
                </div>

                <div className="p-4 bg-yellow-500/20 border border-yellow-500/50 rounded">
                  <div className="text-yellow-400 font-semibold mb-2">📋 INFORMAÇÕES DO SISTEMA</div>
                  <div className="space-y-1 text-sm">
                    <div className="text-yellow-400/90">/proc/version - Versão do kernel</div>
                    <div className="text-yellow-400/90">/proc/cpuinfo - Info do processador</div>
                    <div className="text-yellow-400/90">/proc/meminfo - Info da memória</div>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-purple-500/20 border border-purple-500/50 rounded">
                <div className="text-purple-400 font-semibold mb-2">🔧 ESTRUTURA XML ESPERADA</div>
                <div className="bg-black/50 p-3 rounded border border-purple-500/30 overflow-x-auto">
                  <pre className="text-purple-400/80 text-xs">

                  </pre>
                </div>
              </div>
            </div>
          </div>
        </TerminalWindow>
      )}

      {/* Step 3: Exploitation */}
      {currentStep === 3 && (
        <TerminalWindow title="xxe_exploit.xml">
          <div className="p-6">
            <div className="text-green-400 mb-4">
              <span className="text-red-500">root@advanced:~$</span> nano xxe_payload.xml
            </div>
            
            <div className="space-y-4">
              <div className="text-green-400/90 text-sm mb-4">
                
              </div>

              <div className="space-y-2">
                <label className="text-green-400 text-sm">XML Payload:</label>
                <textarea
                  value={xmlPayload}
                  onChange={(e) => setXmlPayload(e.target.value)}
                  placeholder="Cole aqui seu payload XML malicioso..."
                  className="w-full h-40 bg-black/50 border border-green-500/30 rounded p-3 text-green-400 text-sm font-mono resize-none focus:border-green-500 focus:outline-none"
                />
              </div>

              <div className="flex space-x-4">
                <button
                  onClick={handleXMLSubmit}
                  className="bg-red-500/20 border border-red-500 text-red-400 px-4 py-2 rounded hover:bg-red-500/30 transition-all duration-300"
                >
                  Process XML
                </button>
                
                <button
                  onClick={() => setXmlPayload(examplePayload)}
                  className="bg-yellow-500/20 border border-yellow-500 text-yellow-400 px-4 py-2 rounded hover:bg-yellow-500/30 transition-all duration-300"
                >
                  Load Example
                </button>
              </div>

              {response && (
                <div className="space-y-2">
                  <div className="text-green-400 text-sm">Server Response:</div>
                  <div className="bg-black/50 p-4 rounded border border-green-500/30 max-h-60 overflow-y-auto">
                    <pre className="text-green-400/80 text-xs whitespace-pre-wrap">
                      {response}
                    </pre>
                  </div>
                </div>
              )}

              <div className="grid md:grid-cols-2 gap-4">
                <div className="p-3 bg-gray-500/20 border border-gray-500/30 rounded">
                  <div className="text-gray-400 font-semibold mb-2 text-sm">💡 DICAS XXE</div>
                  <div className="text-gray-400/80 text-xs space-y-1">

                  </div>
                </div>

                <div className="p-3 bg-blue-500/20 border border-blue-500/30 rounded">
                  <div className="text-blue-400 font-semibold mb-2 text-sm">📁 ARQUIVOS DESCOBERTOS</div>
                  <div className="text-blue-400/80 text-xs space-y-1">
                    {discoveredFiles.length > 0 ? (
                      discoveredFiles.map((file, index) => (
                        <div key={index}>✓ {file}</div>
                      ))
                    ) : (
                      <div>Nenhum arquivo descoberto ainda</div>
                    )}
                  </div>
                </div>
              </div>

              {exploitSuccess && (
                <div className="p-4 bg-green-500/20 border border-green-500/50 rounded">
                  <div className="text-green-400 font-semibold mb-2">✅ EXPLOIT SUCCESSFUL!</div>
                  <div className="text-green-400/90 text-sm">
                    Você conseguiu explorar a vulnerabilidade XXE e acessar arquivos sensíveis!
                  </div>
                </div>
              )}
            </div>
          </div>
        </TerminalWindow>
      )}

      {/* Step 4: Impact and Mitigation */}
      {currentStep === 4 && (
        <TerminalWindow title="xxe_impact.log">
          <div className="p-6">
            <div className="text-green-400 mb-4">
              <span className="text-red-500">root@advanced:~$</span> ./analyze_xxe_impact
            </div>
            
            <div className="space-y-4">
              {exploitSuccess ? (
                <>
                  <div className="p-4 bg-green-500/20 border border-green-500/50 rounded">
                    <div className="text-green-400 font-semibold mb-2">🎉 ATAQUE BEM-SUCEDIDO!</div>
                    <div className="text-green-400/90 text-sm">
                      Você conseguiu explorar a vulnerabilidade XXE e acessar arquivos sensíveis do sistema.
                    </div>
                  </div>

                  <div className="p-4 bg-red-500/20 border border-red-500/50 rounded">
                    <div className="text-red-400 font-semibold mb-2">💥 IMPACTO DO ATAQUE</div>
                    <div className="text-red-400/90 text-sm space-y-1">
                      <div>• Leitura de arquivos sensíveis do sistema</div>
                      <div>• Exposição de credenciais e configurações</div>
                      <div>• Acesso a chaves SSH privadas</div>
                      <div>• Enumeração de usuários do sistema</div>
                      <div>• Possível escalação para SSRF ou RCE</div>
                    </div>
                  </div>
                </>
              ) : (
                <div className="p-4 bg-yellow-500/20 border border-yellow-500/50 rounded">
                  <div className="text-yellow-400 font-semibold mb-2">⏳ AGUARDANDO EXPLOIT</div>
                  <div className="text-yellow-400/90 text-sm">
                    Complete o Step 3 para ver o impacto do ataque XXE.
                  </div>
                </div>
              )}



              <div className="grid md:grid-cols-3 gap-4">
                <div className="p-3 bg-blue-500/20 border border-blue-500/30 rounded">
                  <div className="text-blue-400 font-semibold mb-2 text-sm">📊 ESTATÍSTICAS</div>
                  <div className="text-blue-400/80 text-xs space-y-1">
                    <div>Arquivos acessados: {discoveredFiles.length}</div>
                    <div>Status: {exploitSuccess ? 'Comprometido' : 'Seguro'}</div>
                  </div>
                </div>

                <div className="p-3 bg-green-500/20 border border-green-500/30 rounded">
                  <div className="text-green-400 font-semibold mb-2 text-sm">🏆 PONTUAÇÃO</div>
                  <div className="text-green-400/80 text-xs">
                    {exploitSuccess ? '+200 pontos' : '0 pontos'}
                  </div>
                </div>

                <div className="p-3 bg-yellow-500/20 border border-yellow-500/30 rounded">
                  <div className="text-yellow-400 font-semibold mb-2 text-sm">⚠️ SEVERIDADE</div>
                  <div className="text-yellow-400/80 text-xs">
                    {exploitSuccess ? 'CRÍTICA' : 'N/A'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </TerminalWindow>
      )}

      {/* Code Modal */}
      {showVulnerableCode && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-black border border-green-500 rounded-lg max-w-2xl w-full">
            <TerminalWindow title="parser.php">
              <div className="p-6">
                <pre className="text-green-400/80 text-xs overflow-x-auto">
                  {vulnerableCode}
                </pre>
                <button
                  onClick={() => setShowVulnerableCode(false)}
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
