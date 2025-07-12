'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import TerminalWindow from '@/components/TerminalWindow';

export default function SecretFile() {
  const [accessGranted, setAccessGranted] = useState(false);
  const router = useRouter();

  useEffect(() => {
    // Simulate discovering this file gives access - only run on client side
    if (typeof window !== 'undefined') {
      // Generate dynamic hash part based on current session
      const generateHashPart = () => {
        const timestamp = Date.now().toString();
        // Simple hash function for browser compatibility
        let hash = 0;
        const str = timestamp + 'access_control';
        for (let i = 0; i < str.length; i++) {
          const char = str.charCodeAt(i);
          hash = ((hash << 5) - hash) + char;
          hash = hash & hash; // Convert to 32bit integer
        }
        return Math.abs(hash).toString(16).substring(0, 4);
      };

      const hashPart = generateHashPart();
      localStorage.setItem('rsa_hash_part_3', hashPart);

      // Update discovered challenges
      const discovered = JSON.parse(localStorage.getItem('rsa_discovered_challenges') || '[]');
      if (!discovered.includes('Broken Access Control Challenge')) {
        discovered.push('Broken Access Control Challenge');
        localStorage.setItem('rsa_discovered_challenges', JSON.stringify(discovered));
      }
    }

    setAccessGranted(true);
  }, []);

  return (
    <div className="min-h-screen pt-20 cyber-grid">
      <div className="max-w-5xl mx-auto px-8 py-12 flex justify-center">
        <div className="w-full max-w-4xl ml-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-red-400 neon-red mb-4">
            <span className="text-red-500">[</span>CLASSIFIED<span className="text-red-500">]</span>
          </h1>
          <p className="text-xl text-red-400/80 terminal-text">
            Unauthorized access detected
          </p>
        </div>

        {/* Access Warning */}
        <div className="mb-8">
          <TerminalWindow title="access_control.log">
            <div className="p-6">
              <div className="text-red-400 mb-4">
                <span className="text-red-500">[ALERT]</span> SECURITY BREACH DETECTED
              </div>
              <div className="space-y-2 text-sm">
                <div className="text-red-400">
                  <span className="text-yellow-400">[{new Date().toISOString()}]</span> 
                  Unauthorized access to /recruit/secret.txt
                </div>
                <div className="text-red-400">
                  <span className="text-yellow-400">[{new Date().toISOString()}]</span> 
                  IP: {typeof window !== 'undefined' ? '192.168.1.100' : 'Unknown'}
                </div>
                <div className="text-red-400">
                  <span className="text-yellow-400">[{new Date().toISOString()}]</span> 
                  User-Agent: Penetration Tester
                </div>
                <div className="text-yellow-400 mt-4">
                  <span className="text-red-500">[WARNING]</span> This file should not be publicly accessible!
                </div>
              </div>
            </div>
          </TerminalWindow>
        </div>

        {/* Secret Content */}
        {accessGranted && (
          <div className="mb-8">
            <TerminalWindow title="secret.txt - CONFIDENTIAL">
              <div className="p-6">
                <div className="text-green-400 mb-4">
                  <span className="text-red-500">root@redsec:~$</span> cat secret.txt
                </div>
                
                <div className="space-y-4 text-green-400/90">
                  <div className="p-4 bg-red-500/20 border border-red-500/50 rounded">
                    <div className="text-red-400 font-semibold mb-2">🔒 CLASSIFIED DOCUMENT</div>
                    <div className="text-green-400 text-sm">
                      This file contains sensitive information about RedSecAlliance operations.
                      Access should be restricted to authorized personnel only.
                    </div>
                  </div>
                  
                  <div className="space-y-2 text-sm">
                    <div className="text-green-400">
                      <span className="text-blue-400">Project:</span> Operation Digital Fortress
                    </div>
                    <div className="text-green-400">
                      <span className="text-blue-400">Classification:</span> TOP SECRET
                    </div>
                    <div className="text-green-400">
                      <span className="text-blue-400">Access Level:</span> ADMIN ONLY
                    </div>
                  </div>
                  
                  <div className="mt-6 p-3 bg-green-500/20 border border-green-500/50 rounded">
                    <div className="text-green-400 font-mono">
                      Hash Fragment 3/5: C4D8
                    </div>
                    <div className="text-green-400/70 text-sm mt-1">
                      Challenge completed: Broken Access Control
                    </div>

                  </div>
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

        {/* Hidden hint for next challenge */}

        </div>
      </div>
    </div>
  );
}
