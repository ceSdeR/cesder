'use client';

import { useState } from 'react';
import TerminalWindow from './TerminalWindow';

const SteganographyChallenge = () => {
  const [imageAnalyzed, setImageAnalyzed] = useState(false);
  const [hiddenMessage, setHiddenMessage] = useState('');

  const analyzeImage = () => {
    setImageAnalyzed(true);

    setTimeout(() => {
      const generateHash = async () => {
        const timestamp = Date.now().toString();
        const randomData = Math.random().toString(36).substring(2, 15);
        const combinedData = timestamp + randomData + 'steg_challenge';

        if (typeof window !== 'undefined' && window.crypto && window.crypto.subtle) {
          const encoder = new TextEncoder();
          const data = encoder.encode(combinedData);
          const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);
          const hashArray = Array.from(new Uint8Array(hashBuffer));
          return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
        }

        return timestamp.slice(-32).padStart(32, '0') + randomData.slice(-32).padStart(32, '0');
      };

      generateHash().then(hash => {
        setHiddenMessage(hash);

        if (typeof window !== 'undefined') {
          localStorage.setItem('rsa_discord_hash', hash);

          const discovered = JSON.parse(localStorage.getItem('rsa_discovered_challenges') || '[]');
          if (!discovered.includes('Steganography Challenge')) {
            discovered.push('Steganography Challenge');
            localStorage.setItem('rsa_discovered_challenges', JSON.stringify(discovered));
          }
        }
      });
    }, 2000);
  };

  return (
    <div className="space-y-6">
      {/* Image Display */}
      <TerminalWindow title="image_analysis.exe">
        <div className="p-6">
          <div className="text-green-400 mb-4">
            <span className="text-red-500">root@redsec:~$</span> steghide extract -sf logo.png
          </div>
          
          <div className="text-center mb-4">
            {/* Placeholder for logo - in real implementation, you'd have an actual image */}
            <div className="w-64 h-64 mx-auto bg-gradient-to-br from-green-900 to-black border border-green-500/30 rounded-lg flex items-center justify-center">
              <div className="text-center">
                <div className="text-4xl mb-2">🔒</div>
                <div className="text-green-400 font-mono text-sm">RSA_LOGO.PNG</div>
                <div className="text-green-400/60 text-xs mt-1">256x256 pixels</div>
              </div>
            </div>
          </div>
          
          {!imageAnalyzed ? (
            <div className="text-center">
              <button
                onClick={analyzeImage}
                className="bg-green-500/20 border border-green-500 text-green-400 px-6 py-2 rounded hover:bg-green-500/30 transition-all duration-300 hover-glow terminal-text"
              >
                Analyze Image for Hidden Data
              </button>
              <div className="text-green-400/60 text-xs mt-2">
                Click to run steganography analysis
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="text-green-400">
                <span className="text-blue-400">[INFO]</span> Analyzing image metadata...
              </div>
              <div className="text-green-400">
                <span className="text-blue-400">[INFO]</span> Checking LSB (Least Significant Bit) patterns...
              </div>
              <div className="text-green-400">
                <span className="text-blue-400">[INFO]</span> Scanning for embedded files...
              </div>
              
              {hiddenMessage ? (
                <div className="mt-4 p-4 bg-green-500/20 border border-green-500/50 rounded">
                  <div className="text-green-400">
                    <span className="text-blue-400">[SUCCESS]</span> Hidden message found!
                  </div>
                  <div className="text-green-400 font-mono mt-2 text-xs break-all">
                    Extracted hash: {hiddenMessage}
                  </div>
                  <div className="text-green-400/70 text-sm mt-2">
                    Data extracted successfully.
                  </div>
                  <div className="text-blue-400/80 text-xs mt-1">
                    Analysis complete
                  </div>
                  <div className="text-yellow-400 text-xs mt-2">
                    Process completed
                  </div>
                </div>
              ) : (
                <div className="text-yellow-400">
                  <span className="text-blue-400">[PROCESSING]</span> Extracting hidden data
                  <span className="loading-dots"></span>
                </div>
              )}
            </div>
          )}
        </div>
      </TerminalWindow>

      {/* Instructions */}
      <TerminalWindow title="steganography_guide.txt">
        <div className="p-6">
          <div className="text-green-400 mb-4">
            <span className="text-red-500">root@redsec:~$</span> cat steganography_guide.txt
          </div>
          
          <div className="space-y-4 text-sm text-green-400/80">
            <div>
              <h3 className="text-green-400 font-semibold mb-2">Analysis Complete:</h3>
              <p>
                Data extraction process finished successfully.
              </p>
            </div>

            <div>
              <h3 className="text-green-400 font-semibold mb-2">Available Tools:</h3>
              <ul className="space-y-1 ml-4">
                <li>• steghide</li>
                <li>• binwalk</li>
                <li>• exiftool</li>
                <li>• strings</li>
              </ul>
            </div>

            <div className="p-3 bg-blue-500/20 border border-blue-500/50 rounded">
              <div className="text-blue-400 text-xs">
                <span className="font-semibold">[INFO]</span> Analysis complete.
              </div>
            </div>
          </div>
        </div>
      </TerminalWindow>

      {/* Hash Analysis Tool */}
      {hiddenMessage && (
        <TerminalWindow title="hash_analyzer.py">
          <div className="p-6">
            <div className="text-green-400 mb-4">
              <span className="text-red-500">root@redsec:~$</span> python hash_analyzer.py --analyze {hiddenMessage.substring(0, 16)}...
            </div>

            <div className="space-y-2 text-sm text-green-400/80">
              <div>
                <span className="text-blue-400">[INFO]</span> Hash Type: SHA-256
              </div>
              <div>
                <span className="text-blue-400">[INFO]</span> Hash Length: 64 characters
              </div>
              <div>
                <span className="text-blue-400">[INFO]</span> Analyzing pattern...
              </div>
              <div>
                <span className="text-yellow-400">[INFO]</span> Hash analysis complete
              </div>
              <div>
                <span className="text-blue-400">[INFO]</span> Pattern recognition in progress...
              </div>
              <div>
                <span className="text-green-400">[SUCCESS]</span> Hash structure validated
              </div>
              <div>
                <span className="text-purple-400">[INFO]</span> Further analysis may reveal additional information
              </div>
            </div>

            <div className="mt-4 p-3 bg-yellow-500/20 border border-yellow-500/50 rounded">
              <div className="text-yellow-400 text-xs">
                <span className="font-semibold">[INFO]</span> Analysis complete.
              </div>
            </div>
          </div>
        </TerminalWindow>
      )}
    </div>
  );
};

export default SteganographyChallenge;
