'use client';

import { useParams, useRouter } from 'next/navigation';
import { useState, useEffect, useCallback } from 'react';
import TerminalWindow from '@/components/TerminalWindow';

interface UserProgress {
  totalPoints: number;
  completedChallenges: string[];
  lastActivity: string;
}

export default function CertificatePage() {
  const params = useParams();
  const router = useRouter();
  const [validToken, setValidToken] = useState(false);
  const [loading, setLoading] = useState(true);
  const [userProgress, setUserProgress] = useState<UserProgress | null>(null);
  const [certificateGenerated, setCertificateGenerated] = useState(false);

  const token = params.token as string;

  const validateTokenAndProgress = useCallback(async () => {
    try {
      // Validate token
      const validTokens = [
        'SBRrk7jp',
        '7f8e9d2a1b3c4e5f',
        'advanced_access_granted',
        'elite_hacker_verified'
      ];

      if (!validTokens.includes(token)) {
        setLoading(false);
        return;
      }

      setValidToken(true);

      // Fetch user progress
      const response = await fetch(`/api/advanced-progress?token=${token}`);
      const data = await response.json();
      
      if (data.success) {
        setUserProgress(data.progress);
        
        // Check if all challenges are completed
        const allChallenges = ['csrf', 'ssrf', 'xxe', 'rce', 'privilege_escalation'];
        const allCompleted = allChallenges.every(id => data.progress.completedChallenges.includes(id));
        
        if (allCompleted) {
          setCertificateGenerated(true);
        }
      }
    } catch (error) {
      console.error('Error validating progress:', error);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    validateTokenAndProgress();
  }, [validateTokenAndProgress]);

  const generateCertificateId = () => {
    const timestamp = new Date().getTime();
    const randomStr = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `RSA-ADV-${timestamp}-${randomStr}`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const downloadCertificate = () => {
    const certificateContent = generateCertificateContent();
    const blob = new Blob([certificateContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `RedSecAlliance_Advanced_Certificate_${generateCertificateId()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const generateCertificateContent = () => {
    const certificateId = generateCertificateId();
    const completionDate = formatDate(userProgress?.lastActivity || new Date().toISOString());
    
    return `
╔══════════════════════════════════════════════════════════════════════════════╗
║                          RED SECURITY ALLIANCE                              ║
║                      ADVANCED CYBERSECURITY CERTIFICATE                     ║
╠══════════════════════════════════════════════════════════════════════════════╣
║                                                                              ║
║  This certifies that the bearer has successfully completed all advanced     ║
║  cybersecurity challenges and demonstrated exceptional skills in:           ║
║                                                                              ║
║  ✓ Cross-Site Request Forgery (CSRF) Exploitation                          ║
║  ✓ Server-Side Request Forgery (SSRF) Attacks                              ║
║  ✓ XML External Entity (XXE) Vulnerabilities                               ║
║  ✓ Remote Code Execution (RCE) Techniques                                   ║
║  ✓ Privilege Escalation Methods                                             ║
║                                                                              ║
║  Total Points Earned: ${userProgress?.totalPoints || 0}/1150                                      ║
║  Completion Date: ${completionDate}                                    ║
║  Certificate ID: ${certificateId}                                ║
║                                                                              ║
║  This certificate validates advanced penetration testing skills and         ║
║  demonstrates readiness for professional cybersecurity roles.               ║
║                                                                              ║
╠══════════════════════════════════════════════════════════════════════════════╣
║                          Red Security Alliance                              ║
║                        Advanced Training Division                           ║
╚══════════════════════════════════════════════════════════════════════════════╝

Verification: This certificate can be verified at:
https://redsecalliance.com/verify/${certificateId}

Skills Demonstrated:
- Advanced Web Application Security Testing
- Network Penetration Testing Techniques  
- System Exploitation and Post-Exploitation
- Security Vulnerability Assessment
- Professional Ethical Hacking Methodologies

This certificate is awarded to individuals who have demonstrated exceptional
technical competency in advanced cybersecurity concepts and practical
application of penetration testing methodologies.
`;
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-20 cyber-grid flex items-center justify-center">
        <div className="text-green-400 text-xl">
          Validating credentials<span className="loading-dots"></span>
        </div>
      </div>
    );
  }

  if (!validToken) {
    return (
      <div className="min-h-screen pt-20 cyber-grid flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-400 text-2xl mb-4">Access Denied</div>
          <div className="text-red-400/70 mb-8">Invalid access token</div>
          <button
            onClick={() => router.push('/recruit')}
            className="bg-red-500/20 border border-red-500 text-red-400 px-6 py-2 rounded hover:bg-red-500/30 transition-all duration-300"
          >
            Return to Recruitment
          </button>
        </div>
      </div>
    );
  }

  if (!certificateGenerated) {
    return (
      <div className="min-h-screen pt-20 cyber-grid flex items-center justify-center">
        <div className="text-center max-w-2xl mx-auto px-4">
          <div className="text-yellow-400 text-2xl mb-4">Certificate Not Available</div>
          <div className="text-yellow-400/70 mb-8">
            Complete all advanced challenges to earn your certificate
          </div>
          
          <div className="mb-8">
            <TerminalWindow title="progress_check.log">
              <div className="p-6">
                <div className="text-green-400 mb-4">
                  <span className="text-red-500">root@advanced:~$</span> ./check_progress --certificate
                </div>
                
                <div className="space-y-2 text-left">
                  {['csrf', 'ssrf', 'xxe', 'rce', 'privilege_escalation'].map((challenge) => {
                    const completed = userProgress?.completedChallenges.includes(challenge);
                    return (
                      <div key={challenge} className="flex items-center space-x-2">
                        <span className={completed ? 'text-green-400' : 'text-red-400'}>
                          {completed ? '✓' : '✗'}
                        </span>
                        <span className="text-green-400/80 uppercase">{challenge}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </TerminalWindow>
          </div>
          
          <button
            onClick={() => router.push(`/challenges/advanced/${token}`)}
            className="bg-green-500/20 border border-green-500 text-green-400 px-6 py-2 rounded hover:bg-green-500/30 transition-all duration-300"
          >
            Continue Challenges
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-20 cyber-grid">
      <div className="max-w-6xl mx-auto px-4 py-12 flex justify-center">
        <div className="w-full max-w-4xl">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-6xl font-bold text-green-400 neon-green mb-4">
            <span className="text-red-500">[</span>CERTIFICATE<span className="text-red-500">]</span>
          </h1>
          <p className="text-xl text-green-400/80 terminal-text">
            Advanced Cybersecurity Mastery
          </p>
        </div>

        {/* Certificate Display */}
        <div className="mb-8">
          <TerminalWindow title="certificate_generator.py">
            <div className="p-6">
              <div className="text-green-400 mb-4">
                <span className="text-red-500">root@advanced:~$</span> python certificate_generator.py --generate
              </div>
              
              <div className="bg-black/50 p-6 rounded border border-green-500/30 font-mono text-xs overflow-x-auto">
                <pre className="text-green-400/90 whitespace-pre">
{generateCertificateContent()}
                </pre>
              </div>
            </div>
          </TerminalWindow>
        </div>

        {/* Achievement Summary */}
        <div className="mb-8">
          <TerminalWindow title="achievement_summary.log">
            <div className="p-6">
              <div className="text-green-400 mb-4">
                <span className="text-red-500">root@advanced:~$</span> cat achievement_summary.log
              </div>
              
              <div className="grid md:grid-cols-3 gap-6">
                <div className="text-center">
                  <div className="text-3xl font-bold text-green-400 neon-green mb-2">
                    {userProgress?.totalPoints || 0}
                  </div>
                  <div className="text-green-400/70 text-sm">Total Points</div>
                </div>
                
                <div className="text-center">
                  <div className="text-3xl font-bold text-blue-400 mb-2">
                    {userProgress?.completedChallenges.length || 0}/5
                  </div>
                  <div className="text-blue-400/70 text-sm">Challenges Completed</div>
                </div>
                
                <div className="text-center">
                  <div className="text-3xl font-bold text-purple-400 mb-2">
                    100%
                  </div>
                  <div className="text-purple-400/70 text-sm">Mastery Level</div>
                </div>
              </div>

              <div className="mt-6 p-4 bg-gradient-to-r from-green-500/20 to-blue-500/20 border border-green-500/50 rounded">
                <div className="text-green-400 font-semibold mb-2">🏆 ELITE STATUS ACHIEVED</div>
                <div className="text-green-400/90 text-sm">
                  Você demonstrou habilidades excepcionais em cibersegurança avançada e está 
                  qualificado para posições de elite em nossa organização. Este certificado 
                  valida sua competência em técnicas avançadas de teste de penetração.
                </div>
              </div>
            </div>
          </TerminalWindow>
        </div>

        {/* Actions */}
        <div className="flex justify-center space-x-4">
          <button
            onClick={downloadCertificate}
            className="bg-green-500/20 border border-green-500 text-green-400 px-6 py-3 rounded hover:bg-green-500/30 transition-all duration-300 hover-glow"
          >
            📄 Download Certificate
          </button>
          
          <button
            onClick={() => router.push(`/challenges/advanced/${token}`)}
            className="bg-blue-500/20 border border-blue-500 text-blue-400 px-6 py-3 rounded hover:bg-blue-500/30 transition-all duration-300"
          >
            🔙 Back to Portal
          </button>
        </div>

        {/* Next Steps */}
        <div className="mt-12">
          <TerminalWindow title="next_steps.md">
            <div className="p-6">
              <div className="text-green-400 mb-4">
                <span className="text-red-500">root@advanced:~$</span> cat next_steps.md
              </div>
              
              <div className="space-y-4 text-green-400/90">
                <div>
                  <h3 className="text-green-400 font-semibold mb-2">🚀 PRÓXIMOS PASSOS</h3>
                  <ul className="space-y-2 ml-4 text-sm">
                    <li>• Acesse nossa plataforma de networking para profissionais certificados</li>
                    <li>• Candidate-se a posições avançadas em nossa organização</li>
                    <li>• Participe de CTFs e competições de cibersegurança</li>
                    <li>• Continue aprendendo com recursos avançados</li>
                    <li>• Mentore outros aspirantes a hackers éticos</li>
                  </ul>
                </div>

                <div className="p-4 bg-purple-500/20 border border-purple-500/50 rounded">
                  <div className="text-purple-400 font-semibold mb-2">💼 OPORTUNIDADES DE CARREIRA</div>
                  <div className="text-purple-400/90 text-sm">
                    Com este certificado, você está qualificado para posições como Penetration Tester, 
                    Security Consultant, Red Team Specialist, e outras funções avançadas em cibersegurança.
                  </div>
                </div>
              </div>
            </div>
          </TerminalWindow>
        </div>
        </div>
      </div>
    </div>
  );
}
