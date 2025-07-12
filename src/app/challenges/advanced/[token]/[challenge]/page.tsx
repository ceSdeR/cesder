'use client';

import { useParams, useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import TerminalWindow from '@/components/TerminalWindow';

import CSRFChallenge from '@/components/challenges/CSRFChallenge';
import SSRFChallenge from '@/components/challenges/SSRFChallenge';
import XXEChallenge from '@/components/challenges/XXEChallenge';
import RCEChallenge from '@/components/challenges/RCEChallenge';
import PrivilegeEscalationChallenge from '@/components/challenges/PrivilegeEscalationChallenge';

interface Challenge {
  id: string;
  name: string;
  description: string;
  difficulty: string;
  points: number;
  category: string;
  prerequisites: string[];
}

const challengeData: Record<string, Challenge> = {
  csrf: {
    id: 'csrf',
    name: 'Cross-Site Request Forgery (CSRF)',
    description: 'Exploit CSRF vulnerability to perform unauthorized actions on behalf of authenticated users',
    difficulty: 'Advanced',
    points: 150,
    category: 'Web Security',
    prerequisites: ['Basic understanding of HTTP requests', 'Knowledge of session management']
  },
  ssrf: {
    id: 'ssrf',
    name: 'Server-Side Request Forgery (SSRF)',
    description: 'Manipulate server requests to access internal resources and bypass network restrictions',
    difficulty: 'Expert',
    points: 200,
    category: 'Web Security',
    prerequisites: ['Understanding of network protocols', 'Knowledge of internal network structures']
  },
  xxe: {
    id: 'xxe',
    name: 'XML External Entity (XXE)',
    description: 'Exploit XML parsing vulnerabilities to read sensitive files and perform SSRF attacks',
    difficulty: 'Expert',
    points: 200,
    category: 'Web Security',
    prerequisites: ['XML fundamentals', 'Understanding of file system structures']
  },
  rce: {
    id: 'rce',
    name: 'Remote Code Execution (RCE)',
    description: 'Achieve arbitrary code execution on the target server through various attack vectors',
    difficulty: 'Master',
    points: 300,
    category: 'System Security',
    prerequisites: ['Command line proficiency', 'Understanding of system processes']
  },
  privilege_escalation: {
    id: 'privilege_escalation',
    name: 'Privilege Escalation',
    description: 'Escalate from limited user privileges to administrator/root access',
    difficulty: 'Master',
    points: 300,
    category: 'System Security',
    prerequisites: ['Linux/Unix fundamentals', 'Understanding of permission systems']
  }
};

export default function ChallengePage() {
  const params = useParams();
  const router = useRouter();
  const [validToken, setValidToken] = useState(false);
  const [loading, setLoading] = useState(true);
  const [challengeCompleted, setChallengeCompleted] = useState(false);

  const token = params.token as string;
  const challengeId = params.challenge as string;
  const challenge = challengeData[challengeId];

  useEffect(() => {
    // Validate token
    const validTokens = [
      'SBRrk7jp',
      '7f8e9d2a1b3c4e5f',
      'advanced_access_granted',
      'elite_hacker_verified'
    ];

    if (validTokens.includes(token)) {
      setValidToken(true);
    }
    setLoading(false);

    // Check if challenge is completed
    const completed = JSON.parse(localStorage.getItem('rsa_advanced_challenges') || '[]');
    setChallengeCompleted(completed.includes(challengeId));
  }, [token, challengeId]);

  const handleChallengeComplete = (challengeId: string) => {
    const completed = JSON.parse(localStorage.getItem('rsa_advanced_challenges') || '[]');
    if (!completed.includes(challengeId)) {
      completed.push(challengeId);
      localStorage.setItem('rsa_advanced_challenges', JSON.stringify(completed));
      setChallengeCompleted(true);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-20 cyber-grid flex items-center justify-center">
        <div className="text-green-400 text-xl">
          Loading challenge<span className="loading-dots"></span>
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

  if (!challenge) {
    return (
      <div className="min-h-screen pt-20 cyber-grid flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-400 text-2xl mb-4">Challenge Not Found</div>
          <div className="text-red-400/70 mb-8">The requested challenge does not exist</div>
          <button
            onClick={() => router.push(`/challenges/advanced/${token}`)}
            className="bg-green-500/20 border border-green-500 text-green-400 px-6 py-2 rounded hover:bg-green-500/30 transition-all duration-300"
          >
            Back to Advanced Portal
          </button>
        </div>
      </div>
    );
  }

  const renderChallenge = () => {
    switch (challengeId) {
      case 'csrf':
        return <CSRFChallenge onComplete={() => handleChallengeComplete('csrf')} completed={challengeCompleted} />;
      case 'ssrf':
        return <SSRFChallenge onComplete={() => handleChallengeComplete('ssrf')} completed={challengeCompleted} />;
      case 'xxe':
        return <XXEChallenge onComplete={() => handleChallengeComplete('xxe')} completed={challengeCompleted} />;
      case 'rce':
        return <RCEChallenge onComplete={() => handleChallengeComplete('rce')} completed={challengeCompleted} />;
      case 'privilege_escalation':
        return <PrivilegeEscalationChallenge onComplete={() => handleChallengeComplete('privilege_escalation')} completed={challengeCompleted} />;
      default:
        return <div className="text-red-400">Challenge component not implemented</div>;
    }
  };

  return (
    <div className="min-h-screen pt-20 cyber-grid">
      <div className="max-w-6xl mx-auto px-4 py-12 flex justify-center">
        <div className="w-full max-w-5xl">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-5xl font-bold text-green-400 neon-green mb-4">
            <span className="text-red-500">[</span>{challenge.name}<span className="text-red-500">]</span>
          </h1>
          <p className="text-lg text-green-400/80 terminal-text mb-4">
            {challenge.description}
          </p>
          
          <div className="flex justify-center items-center space-x-6 text-sm">
            <div className="flex items-center space-x-2">
              <span className="text-green-400/70">Difficulty:</span>
              <span className={`px-2 py-1 rounded text-xs ${
                challenge.difficulty === 'Advanced' ? 'bg-yellow-500/20 text-yellow-400' :
                challenge.difficulty === 'Expert' ? 'bg-orange-500/20 text-orange-400' :
                'bg-red-500/20 text-red-400'
              }`}>
                {challenge.difficulty}
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-green-400/70">Points:</span>
              <span className="text-green-400 font-semibold">{challenge.points}</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-green-400/70">Category:</span>
              <span className="text-blue-400">{challenge.category}</span>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <div className="flex justify-between items-center mb-8">
          <button
            onClick={() => router.push(`/challenges/advanced/${token}`)}
            className="bg-gray-500/20 border border-gray-500 text-gray-400 px-4 py-2 rounded hover:bg-gray-500/30 transition-all duration-300"
          >
            ← Back to Portal
          </button>
          
          {challengeCompleted && (
            <div className="flex items-center space-x-2 text-green-400">
              <span className="text-green-500">✓</span>
              <span>Challenge Completed</span>
              <span className="text-green-400 font-semibold">+{challenge.points} pts</span>
            </div>
          )}
        </div>

        {/* Prerequisites */}
        <div className="mb-8">
          <TerminalWindow title="prerequisites.txt">
            <div className="p-6">
              <div className="text-green-400 mb-4">
                <span className="text-red-500">root@advanced:~$</span> cat prerequisites.txt
              </div>
              
              <div className="space-y-2">
                <div className="text-green-400 font-semibold mb-2">📋 Prerequisites:</div>
                <ul className="space-y-1 ml-4">
                  {challenge.prerequisites.map((prereq, index) => (
                    <li key={index} className="text-green-400/80 text-sm">
                      • {prereq}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </TerminalWindow>
        </div>

        {/* Challenge Component */}
        {renderChallenge()}

        </div>
      </div>
    </div>
  );
}
