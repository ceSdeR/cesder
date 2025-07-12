'use client';

import { useState } from 'react';
import TerminalWindow from './TerminalWindow';

const SteganographyChallenge = () => {
  const [imageAnalyzed, setImageAnalyzed] = useState(false);
  const [hiddenMessage, setHiddenMessage] = useState('');
  const [imageDownloaded, setImageDownloaded] = useState(false);
  const [crackedWord, setCrackedWord] = useState('');
  const [submitResult, setSubmitResult] = useState<'success' | 'failed' | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Generate a crackable MD5 hash from a known word
  const generateCrackableHash = async () => {
    // Real MD5 hash of the word 'security'
    // This can be easily cracked using rainbow tables or brute force
    return 'e91e6348157868de9dd8b25c81aebfb9';
  };

  const analyzeImage = () => {
    setImageAnalyzed(true);

    setTimeout(async () => {
      const hash = await generateCrackableHash();
      setHiddenMessage(hash);

      if (typeof window !== 'undefined') {
        localStorage.setItem('rsa_discord_hash', hash);

        const discovered = JSON.parse(localStorage.getItem('rsa_discovered_challenges') || '[]');
        if (!discovered.includes('Steganography Challenge')) {
          discovered.push('Steganography Challenge');
          localStorage.setItem('rsa_discovered_challenges', JSON.stringify(discovered));
        }
      }
    }, 2000);
  };

  const downloadImageWithHash = () => {
    // Create a canvas and load the existing image
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();

    img.onload = () => {
      // Set canvas size to match the image
      canvas.width = img.width;
      canvas.height = img.height;

      if (ctx) {
        // Draw the original image onto the canvas
        ctx.drawImage(img, 0, 0);

        // Get image data for LSB steganography
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;

        // Embed the hash using LSB steganography
        const hashToEmbed = hiddenMessage + '###END###'; // Add delimiter
        const binaryHash = stringToBinary(hashToEmbed);

        // Embed binary data in the least significant bits of red channel
        for (let i = 0; i < binaryHash.length && i < data.length / 4; i++) {
          const pixelIndex = i * 4; // Red channel of pixel i
          const bit = parseInt(binaryHash[i]);

          // Clear the LSB and set it to our bit
          data[pixelIndex] = (data[pixelIndex] & 0xFE) | bit;
        }

        // Put the modified image data back
        ctx.putImageData(imageData, 0, 0);

        // Convert canvas to blob and download
        canvas.toBlob((blob) => {
          if (blob) {
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'rsa_logo_with_hidden_data.png';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            setImageDownloaded(true);
          }
        }, 'image/png');
      }
    };

    img.onerror = () => {
      console.error('Erro ao carregar a imagem');
      // Fallback: create a simple image if the original fails to load
      canvas.width = 512;
      canvas.height = 512;

      if (ctx) {
        // Create a simple background
        ctx.fillStyle = '#1a4d3a';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Add text
        ctx.fillStyle = '#00ff00';
        ctx.font = 'bold 32px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('RSA SECURITY', canvas.width/2, canvas.height/2);

        // Continue with steganography...
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;
        const hashToEmbed = hiddenMessage + '###END###';
        const binaryHash = stringToBinary(hashToEmbed);

        for (let i = 0; i < binaryHash.length && i < data.length / 4; i++) {
          const pixelIndex = i * 4;
          const bit = parseInt(binaryHash[i]);
          data[pixelIndex] = (data[pixelIndex] & 0xFE) | bit;
        }

        ctx.putImageData(imageData, 0, 0);

        canvas.toBlob((blob) => {
          if (blob) {
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'rsa_logo_with_hidden_data.png';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            setImageDownloaded(true);
          }
        }, 'image/png');
      }
    };

    // Load the RSA image
    img.src = '/new_wp_redsec.jpg';
  };

  // Helper function to convert string to binary
  const stringToBinary = (str: string): string => {
    return str.split('').map(char => {
      return char.charCodeAt(0).toString(2).padStart(8, '0');
    }).join('');
  };

  const submitCrackedWord = async () => {
    if (!crackedWord.trim()) return;

    setIsSubmitting(true);
    setSubmitResult(null);

    try {
      const response = await fetch('/api/validate-challenge', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          challenge: 'steganography',
          payload: crackedWord.trim()
        }),
      });

      const data = await response.json();

      if (data.success) {
        setSubmitResult('success');
        // Save progress to localStorage
        if (typeof window !== 'undefined') {
          localStorage.setItem(`rsa_hash_part_5`, data.hashFragment);

          const discovered = JSON.parse(localStorage.getItem('rsa_discovered_challenges') || '[]');
          if (!discovered.includes('Steganography Challenge')) {
            discovered.push('Steganography Challenge');
            localStorage.setItem('rsa_discovered_challenges', JSON.stringify(discovered));
          }
        }
      } else {
        setSubmitResult('failed');
      }
    } catch (error) {
      console.error('Error submitting cracked word:', error);
      setSubmitResult('failed');
    } finally {
      setIsSubmitting(false);
    }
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
            {/* Real RSA image */}
            <div className="w-80 h-80 mx-auto border border-green-500/30 rounded-lg overflow-hidden">
              <img
                src="/new_wp_redsec.jpg"
                alt="RSA Security Logo"
                className="w-full h-full object-cover"
                onError={(e) => {
                  // Fallback if image doesn't load
                  const target = e.target as HTMLImageElement;
                  target.style.display = 'none';
                  const parent = target.parentElement;
                  if (parent) {
                    parent.innerHTML = `
                      <div class="w-full h-full bg-gradient-to-br from-green-900 to-black flex items-center justify-center">
                        <div class="text-center">
                          <div class="text-4xl mb-2">🔒</div>
                          <div class="text-green-400 font-mono text-sm">RSA_LOGO.PNG</div>
                          <div class="text-green-400/60 text-xs mt-1">Image not found</div>
                        </div>
                      </div>
                    `;
                  }
                }}
              />
            </div>
            <div className="text-green-400/60 text-xs mt-2">
              File: public/new_wp_redsec.jpg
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
                  <div className="text-green-400 font-mono mt-2 text-sm break-all">
                    Extracted MD5 hash: <span className="text-red-400">{hiddenMessage}</span>
                  </div>
                  <div className="text-green-400/70 text-sm mt-2">
                    Hash type: MD5 (32 characters)
                  </div>
                  <div className="text-yellow-400 text-sm mt-2">
                    💡 Esta hash está realmente escondida na imagem usando LSB steganography!
                  </div>
                  <div className="text-blue-400/80 text-xs mt-1">
                    Analysis complete - Hash embedded in image pixels
                  </div>

                  {/* Download button */}
                  <div className="mt-4 pt-3 border-t border-green-500/30">
                    <button
                      onClick={downloadImageWithHash}
                      className="bg-blue-500/20 border border-blue-500 text-blue-400 px-4 py-2 rounded hover:bg-blue-500/30 transition-all duration-300 hover-glow terminal-text mr-3"
                    >
                      📥 Download Image with Embedded Hash
                    </button>
                    {imageDownloaded && (
                      <div className="text-green-400 text-sm mt-2">
                        <div>✅ Image downloaded with LSB steganography!</div>
                        <div className="text-green-400/70 text-xs mt-1">
                          Use: python extract_hash.py rsa_logo_with_hidden_data.png
                        </div>
                      </div>
                    )}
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
              <h3 className="text-green-400 font-semibold mb-2">Real LSB Steganography Challenge:</h3>
              <p>
                Uma hash MD5 está realmente escondida nos bits menos significativos (LSB) dos pixels da imagem.
                Use ferramentas reais de steganografia para extraí-la!
              </p>
            </div>

            <div>
              <h3 className="text-green-400 font-semibold mb-2">Extração da Hash:</h3>
              <ul className="space-y-1 ml-4">
                <li>• <span className="text-yellow-400">Script Python:</span> python extract_hash.py imagem.png</li>
                <li>• <span className="text-yellow-400">steghide:</span> steghide extract -sf imagem.png</li>
                <li>• <span className="text-yellow-400">binwalk:</span> binwalk imagem.png</li>
                <li>• <span className="text-yellow-400">strings:</span> strings imagem.png</li>
              </ul>
            </div>

            <div>
              <h3 className="text-green-400 font-semibold mb-2">Quebrar a Hash MD5:</h3>
              <ul className="space-y-1 ml-4">
                <li>• <span className="text-yellow-400">Online:</span> crackstation.net, md5decrypt.net</li>
                <li>• <span className="text-yellow-400">hashcat:</span> hashcat -m 0 -a 0 hash.txt wordlist.txt</li>
                <li>• <span className="text-yellow-400">john:</span> john --format=raw-md5 hash.txt</li>
                <li>• <span className="text-yellow-400">Wordlists:</span> rockyou.txt, common passwords</li>
              </ul>
            </div>

            <div>
              <h3 className="text-green-400 font-semibold mb-2">Dicas:</h3>
              <ul className="space-y-1 ml-4">
                <li>• MD5 é vulnerável a ataques de rainbow table</li>
                <li>• A palavra está relacionada à segurança cibernética</li>
                <li>• Tente palavras comuns em inglês primeiro</li>
                <li>• Use ferramentas online se não tiver hashcat instalado</li>
              </ul>
            </div>

            <div className="p-3 bg-blue-500/20 border border-blue-500/50 rounded">
              <div className="text-blue-400 text-xs">
                <span className="font-semibold">[OBJETIVO]</span> Quebrar a hash MD5 para descobrir a palavra original.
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
              <span className="text-red-500">root@redsec:~$</span> python hash_analyzer.py --analyze {hiddenMessage}
            </div>

            <div className="space-y-2 text-sm text-green-400/80">
              <div>
                <span className="text-blue-400">[INFO]</span> Hash Type: MD5
              </div>
              <div>
                <span className="text-blue-400">[INFO]</span> Hash Length: 32 characters
              </div>
              <div>
                <span className="text-blue-400">[INFO]</span> Hash Value: {hiddenMessage}
              </div>
              <div>
                <span className="text-yellow-400">[INFO]</span> MD5 is vulnerable to rainbow table attacks
              </div>
              <div>
                <span className="text-blue-400">[INFO]</span> Checking common wordlists...
              </div>
              <div>
                <span className="text-green-400">[SUCCESS]</span> Hash appears to be from a common word
              </div>
              <div>
                <span className="text-purple-400">[HINT]</span> Try using hashcat, john, or online MD5 crackers
              </div>
            </div>

            <div className="mt-4 p-3 bg-yellow-500/20 border border-yellow-500/50 rounded">
              <div className="text-yellow-400 text-sm">
                <span className="font-semibold">[CRACK SUGGESTIONS]</span>
              </div>
              <div className="text-yellow-400/80 text-xs mt-2 space-y-1">
                <div>• hashcat -m 0 -a 0 {hiddenMessage} wordlist.txt</div>
                <div>• john --format=raw-md5 hash.txt</div>
                <div>• Online: crackstation.net, md5decrypt.net</div>
                <div>• Palavra relacionada à segurança cibernética</div>
              </div>
            </div>
          </div>
        </TerminalWindow>
      )}

      {/* Hash Crack Submission */}
      {hiddenMessage && (
        <TerminalWindow title="hash_crack_submission.py">
          <div className="p-6">
            <div className="text-green-400 mb-4">
              <span className="text-red-500">root@redsec:~$</span> python hash_crack_submission.py
            </div>

            <div className="space-y-4">
              <div className="text-green-400/80 text-sm">
                Conseguiu quebrar a hash MD5? Digite a palavra original abaixo:
              </div>

              <div className="space-y-3">
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={crackedWord}
                    onChange={(e) => setCrackedWord(e.target.value)}
                    placeholder="Digite a palavra descoberta..."
                    className="flex-1 bg-black border border-green-500/30 text-green-400 p-2 rounded focus:border-green-500 focus:outline-none font-mono"
                    disabled={isSubmitting}
                  />
                  <button
                    onClick={submitCrackedWord}
                    disabled={isSubmitting || !crackedWord.trim()}
                    className="bg-green-500/20 border border-green-500 text-green-400 px-4 py-2 rounded hover:bg-green-500/30 transition-all duration-300 hover-glow terminal-text disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? 'Verificando...' : 'Submeter'}
                  </button>
                </div>

                {submitResult === 'success' && (
                  <div className="p-4 bg-green-500/20 border border-green-500/50 rounded">
                    <div className="text-green-400">
                      <span className="text-blue-400">[SUCCESS]</span> Hash quebrada com sucesso!
                    </div>
                    <div className="text-green-400/70 text-sm mt-1">
                      Parabéns! Você completou o desafio de steganografia.
                    </div>
                    <div className="text-yellow-400 text-sm mt-2">
                      🎉 Fragmento de hash coletado! Continue para o próximo desafio.
                    </div>
                  </div>
                )}

                {submitResult === 'failed' && (
                  <div className="p-4 bg-red-500/20 border border-red-500/50 rounded">
                    <div className="text-red-400">
                      <span className="text-red-500">[FAILED]</span> Palavra incorreta
                    </div>
                    <div className="text-yellow-400 text-sm mt-1">
                      Dica: A palavra está relacionada à segurança cibernética e tem 8 letras.
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </TerminalWindow>
      )}
    </div>
  );
};

export default SteganographyChallenge;
