'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import TerminalWindow from '@/components/TerminalWindow';
import { progressManager } from '@/utils/progressManager';
import ProgressTracker from '@/components/ProgressTracker';

export default function Contact() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: ''
  });
  const [submitted, setSubmitted] = useState(false);
  const [response, setResponse] = useState('');
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const userMessage = formData.message;

    // Submit challenge to backend
    const result = await progressManager.submitChallenge('xss', userMessage);

    if (result?.success) {
      setResponse(`
        <div class="text-red-400">
          <div class="text-white">[SUCESSO]</div>
          <div class="mt-2 p-3 bg-red-500/20 border border-red-500/50 rounded">
            <div class="text-red-400 font-mono">
              Fragmento de Hash: ${result.hashFragment}
            </div>
            <div class="text-red-400/70 text-sm mt-1">
              Desafio completado: XSS Refletido
            </div>
            <div class="text-red-400/70 text-sm mt-1">
              Progresso: ${result.progress.completedChallenges.length}/6 desafios
            </div>
            ${result.shouldCleanup ? '<div class="text-yellow-400 text-sm mt-2">🧹 Cache local limpo automaticamente</div>' : ''}
            ${result.advancedPortalAccess ? '<div class="text-blue-400 text-sm mt-2">🚀 Portal avançado desbloqueado!</div>' : ''}
          </div>
        </div>
      `);
    } else {
      setResponse(`
        <div class="text-green-400">
          <div class="text-blue-400">[INFO]</div> Thank you for your message, ${formData.name}!
          <div class="mt-2">
            Your message: ${userMessage}
          </div>
          <div class="text-yellow-400 mt-2 text-sm">
            <div class="text-red-500">[HINT]</div> Something seems vulnerable here... try a different approach.
          </div>
        </div>
      `);
    }
    
    setSubmitted(true);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  return (
    <div className="min-h-screen pt-20 cyber-grid">
      <div className="max-w-5xl mx-auto px-8 py-12 flex justify-center">
        <div className="w-full max-w-4xl ml-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-red-400 neon-red mb-4">
            <span className="text-white">[</span>CONTATO<span className="text-white">]</span>
          </h1>
          <p className="text-xl text-red-400/80 terminal-text">
            Envie sua candidatura para recrutamento
          </p>
        </div>

        {/* Contact Form */}
        <TerminalWindow title="contact_form.php - VULNERABLE VERSION">
          <div className="p-6">
            <div className="text-green-400 mb-4">
              <span className="text-red-500">root@redsec:~$</span> php -f contact_form.php
            </div>
            
            {!submitted ? (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-red-400 text-sm mb-2">Nome:</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full bg-black border border-red-500/30 text-red-400 p-2 rounded focus:border-red-500 focus:outline-none font-mono"
                    placeholder="Digite seu nome"
                    required
                  />
                </div>

                <div>
                  <label className="block text-red-400 text-sm mb-2">Email:</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full bg-black border border-red-500/30 text-red-400 p-2 rounded focus:border-red-500 focus:outline-none font-mono"
                    placeholder="seu.email@dominio.com"
                    required
                  />
                </div>

                <div>
                  <label className="block text-red-400 text-sm mb-2">Mensagem:</label>
                  <textarea
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    rows={4}
                    className="w-full bg-black border border-red-500/30 text-red-400 p-2 rounded focus:border-red-500 focus:outline-none font-mono"
                    placeholder="Conte sobre sua experiência... ou tente algo criativo 😉"
                    required
                  />
                </div>
                
                <button
                  type="submit"
                  className="bg-red-500/20 border border-red-500 text-red-400 px-6 py-2 rounded hover:bg-red-500/30 transition-all duration-300 hover-glow terminal-text"
                >
                  Enviar Candidatura
                </button>
              </form>
            ) : (
              <div className="space-y-4">
                <div
                  className="text-red-400"
                  dangerouslySetInnerHTML={{ __html: response }}
                />

                <div className="flex space-x-4">
                  <button
                    onClick={() => {
                      setSubmitted(false);
                      setResponse('');
                      setFormData({ name: '', email: '', message: '' });
                    }}
                    className="bg-white/20 border border-white text-white px-4 py-2 rounded hover:bg-white/30 transition-all duration-300 terminal-text text-sm"
                  >
                    Tentar Novamente
                  </button>
                  
                  <button
                    onClick={() => router.push('/recruit')}
                    className="bg-green-500/20 border border-green-500 text-green-400 px-4 py-2 rounded hover:bg-green-500/30 transition-all duration-300 terminal-text text-sm"
                  >
                    Back to Recruitment
                  </button>
                </div>
              </div>
            )}
          </div>
        </TerminalWindow>

        {/* Hints */}
        <div className="mt-8">
          <TerminalWindow title="hints.txt">
            <div className="p-6">
              <div className="text-green-400 mb-4">
                <span className="text-red-500">root@redsec:~$</span> cat hints.txt
              </div>
              
            </div>
          </TerminalWindow>
        </div>
        </div>

        {/* Progress Tracker */}
        <div className="mt-8">
          <ProgressTracker />
        </div>
      </div>
    </div>
  );
}
