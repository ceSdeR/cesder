'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import TerminalWindow from '@/components/TerminalWindow';

export default function HiddenArea() {
  const [userRole, setUserRole] = useState('guest');
  const [cookieValue, setCookieValue] = useState('');
  const [accessGranted, setAccessGranted] = useState(false);
  const router = useRouter();

  useEffect(() => {
    // Set initial cookie
    const initialData = { role: 'guest', timestamp: Date.now() };
    const encodedData = btoa(JSON.stringify(initialData));
    document.cookie = `rsa_session=${encodedData}; path=/`;
    setCookieValue(encodedData);
    
    // Check for admin cookie
    checkCookie();
  }, []);

  const checkCookie = () => {
    const cookies = document.cookie.split(';');
    const sessionCookie = cookies.find(cookie => cookie.trim().startsWith('rsa_session='));
    
    if (sessionCookie) {
      const cookieData = sessionCookie.split('=')[1];
      setCookieValue(cookieData);
      
      try {
        const decodedData = JSON.parse(atob(cookieData));
        setUserRole(decodedData.role);
        
        if (decodedData.role === Buffer.from('YWRtaW4=', 'base64').toString()) {
          setAccessGranted(true);

          // Validate challenge with backend
          validateCookieChallenge(cookieData);

          // Update discovered challenges - this is a separate cookie manipulation challenge
          if (typeof window !== 'undefined') {
            const discovered = JSON.parse(localStorage.getItem('rsa_discovered_challenges') || '[]');
            if (!discovered.includes('Cookie Manipulation Challenge')) {
              discovered.push('Cookie Manipulation Challenge');
              localStorage.setItem('rsa_discovered_challenges', JSON.stringify(discovered));
            }
          }
        }
      } catch {
        console.error('Invalid cookie format');
      }
    }
  };

  const validateCookieChallenge = async (cookieData: string) => {
    try {
      const response = await fetch('/api/validate-challenge', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          challenge: 'cookie_manipulation',
          payload: cookieData,
          userId: localStorage.getItem('rsa_user_id')
        }),
      });

      const result = await response.json();
      if (result.success) {
        console.log('✅ Cookie manipulation challenge completed!');
        console.log('Hash fragment:', result.hashFragment);

        // Save the hash fragment as part 5
        localStorage.setItem('rsa_hash_part_5', result.hashFragment);

        // Cache the result using progress manager
        if (typeof window !== 'undefined') {
          const { progressManager } = await import('@/utils/progressManager');
          progressManager.cacheResult(result);
        }
      }
    } catch (error) {
      console.error('Failed to validate cookie challenge:', error);
    }
  };

  const refreshPage = () => {
    checkCookie();
  };

  return (
    <div className="min-h-screen pt-20 cyber-grid">
      <div className="max-w-6xl mx-auto px-8 py-12 flex justify-center">
        <div className="w-full max-w-4xl">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-green-400 neon-green mb-4">
            <span className="text-red-500">[</span>HIDDEN AREA<span className="text-red-500">]</span>
          </h1>
          <p className="text-xl text-green-400/80 terminal-text">
            Session-based access control
          </p>
        </div>

        {/* Session Info */}
        <div className="mb-8">
          <TerminalWindow title="session_manager.php">
            <div className="p-6">
              <div className="text-green-400 mb-4">
                <span className="text-red-500">root@redsec:~$</span> php session_manager.php --check
              </div>
              
              <div className="space-y-3 text-sm">
                <div className="text-green-400">
                  <span className="text-blue-400">Current Role:</span> {userRole}
                </div>
                <div className="text-green-400">
                  <span className="text-blue-400">Session Cookie:</span> 
                  <span className="font-mono text-xs break-all ml-2">{cookieValue}</span>
                </div>
                <div className="text-green-400">
                  <span className="text-blue-400">Access Level:</span> 
                  <span className={userRole === 'admin' ? 'text-green-400' : 'text-red-400'}>
                    {userRole === 'admin' ? 'ADMINISTRATOR' : 'LIMITED'}
                  </span>
                </div>
              </div>
              
              <button
                onClick={refreshPage}
                className="mt-4 bg-blue-500/20 border border-blue-500 text-blue-400 px-4 py-2 rounded hover:bg-blue-500/30 transition-all duration-300 terminal-text text-sm"
              >
                Refresh Session
              </button>
            </div>
          </TerminalWindow>
        </div>

        {/* Access Control */}
        {!accessGranted ? (
          <div className="mb-8">
            <TerminalWindow title="access_denied.log">
              <div className="p-6">
                <div className="text-red-400 mb-4">
                  <span className="text-red-500">[ACCESS DENIED]</span> Insufficient privileges
                </div>
                
                <div className="space-y-3 text-sm">
                  <div className="text-red-400">
                    Your current role ({userRole}) does not have access to this area.
                  </div>
                  <div className="text-yellow-400">
                    <span className="text-red-500">[HINT]</span> Administrator access required
                  </div>
                  <div className="text-green-400/70">
                    Maybe there&apos;s a way to modify your session data...
                  </div>
                </div>
              </div>
            </TerminalWindow>
          </div>
        ) : (
          <div className="mb-8">
            <TerminalWindow title="admin_panel.php">
              <div className="p-6">
                <div className="text-green-400 mb-4">
                  <span className="text-red-500">root@redsec:~$</span> php admin_panel.php
                </div>
                
                <div className="space-y-4">
                  <div className="text-green-400">
                    <span className="text-blue-400">[SUCCESS]</span> Administrator access granted!
                  </div>
                  
                  <div className="p-4 bg-green-500/20 border border-green-500/50 rounded">
                    <div className="text-green-400 font-mono">
                      Hash Fragment 4/5: 9B1F
                    </div>
                    <div className="text-green-400/70 text-sm mt-1">
                      Challenge completed: Insecure Deserialization
                    </div>
                    <div className="text-yellow-400 text-xs mt-2">
                      You successfully modified the session cookie to gain admin access!
                    </div>
                  </div>
                  
                  <div className="space-y-2 text-sm text-green-400/80">
                    <div>🔓 Admin Functions Unlocked:</div>
                    <div className="ml-4">• User Management</div>
                    <div className="ml-4">• System Configuration</div>
                    <div className="ml-4">• Security Logs</div>
                    <div className="ml-4">• Database Access</div>
                  </div>
                </div>
              </div>
            </TerminalWindow>
          </div>
        )}

        {/* Instructions */}
        <div className="mb-8">
          <TerminalWindow title="cookie_manipulation_guide.txt">
            <div className="p-6">
              <div className="text-green-400 mb-4">
                <span className="text-red-500">root@redsec:~$</span> cat cookie_manipulation_guide.txt
              </div>
              
              <div className="space-y-4 text-sm text-green-400/80">
                <div>
                  <h3 className="text-green-400 font-semibold mb-2">Cookie Analysis Instructions:</h3>
                  <ol className="space-y-2 ml-4">
                    <li>1. Open browser Developer Tools (F12)</li>
                    <li>2. Go to Application/Storage tab</li>
                    <li>3. Find the session cookie</li>
                    <li>4. Analyze the encoded value</li>
                    <li>5. Modify the user role parameter</li>
                    <li>6. Re-encode the modified data</li>
                    <li>7. Update the cookie value</li>
                    <li>8. Refresh this page</li>
                  </ol>
                </div>
                
                <div className="p-3 bg-yellow-500/20 border border-yellow-500/50 rounded">
                  <div className="text-yellow-400 text-xs">
                    <span className="font-semibold">[TIP]</span> The cookie contains JSON data encoded in Base64.
                    You can use online tools or browser console to decode/encode.
                  </div>
                </div>
                
                <div className="text-green-400/60 text-xs">
                  Example: {"{"}&#34;role&#34;: &#34;admin&#34;, &#34;timestamp&#34;: 1234567890{"}"}
                </div>
              </div>
            </div>
          </TerminalWindow>
        </div>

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
