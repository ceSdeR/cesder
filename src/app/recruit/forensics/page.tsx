'use client';

import { useRouter } from 'next/navigation';
import SteganographyChallenge from '@/components/SteganographyChallenge';

export default function Forensics() {
  const router = useRouter();

  return (
    <div className="min-h-screen pt-20 cyber-grid">
      <div className="max-w-5xl mx-auto px-8 py-12 flex justify-center">
        <div className="w-full max-w-4xl ml-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-green-400 neon-green mb-4">
            <span className="text-red-500">[</span>DIGITAL FORENSICS<span className="text-red-500">]</span>
          </h1>
          <p className="text-xl text-green-400/80 terminal-text">
            Uncover hidden secrets in digital artifacts
          </p>
        </div>

        {/* Steganography Challenge */}
        <SteganographyChallenge />

        {/* Navigation */}
        <div className="text-center mt-8">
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
