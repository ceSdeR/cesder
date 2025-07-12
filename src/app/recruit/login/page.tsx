'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import TerminalWindow from '@/components/TerminalWindow';
import { progressManager } from '@/utils/progressManager';
import ProgressTracker from '@/components/ProgressTracker';

export default function Login() {
  const [credentials, setCredentials] = useState({
    username: '',
    password: ''
  });
  const [loginResult, setLoginResult] = useState('');
  const [showQuery, setShowQuery] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const { username, password } = credentials;

    setShowQuery(true);

    const payload = `${username}|${password}`;
    const result = await progressManager.submitChallenge('sqli', payload);

    if (result?.success) {
      setLoginResult(`
        <div class="text-green-400">
          <div class="text-blue-400">[SUCCESS]</div> SQL Injection successful! Authentication bypassed.
          <div class="mt-4 space-y-2">
            <div class="text-green-400">Result: Authentication bypassed - Admin access granted</div>
          </div>
          <div class="mt-4 p-3 bg-green-500/20 border border-green-500/50 rounded">
            <div class="text-green-400 font-mono">
              Hash Fragment: ${result.hashFragment}
            </div>
            <div class="text-green-400/70 text-sm mt-1">
              Challenge completed: SQL Injection
            </div>
            <div class="text-green-400/70 text-sm mt-1">
              Progresso: ${result.progress.completedChallenges.length}/6 desafios
            </div>
            ${result.shouldCleanup ? '<div class="text-yellow-400 text-sm mt-2">🧹 Cache local limpo automaticamente</div>' : ''}
            ${result.advancedPortalAccess ? '<div class="text-blue-400 text-sm mt-2">🚀 Portal avançado desbloqueado!</div>' : ''}
          </div>
        </div>
      `);
    } else if (username === 'admin' && password === 'admin123') {
      setLoginResult(`
        <div class="text-green-400">
          <div class="text-blue-400">[INFO]</div> Valid credentials, but this is too easy...
          <div class="mt-2 text-yellow-400">
            
        </div>
      `);
    } else {
      setLoginResult(`
        <div class="text-red-400">
          <div class="text-red-500">[ERROR]</div> Invalid credentials
          <div class="mt-4 space-y-2">
            <div class="text-red-400">Result: No matching records found</div>
          </div>
          <div class="mt-2 text-yellow-400 text-sm">
            
        </div>
      `);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCredentials({
      ...credentials,
      [e.target.name]: e.target.value
    });
  };

  return (
    <div className="min-h-screen pt-20 cyber-grid">
      <div className="max-w-5xl mx-auto px-8 py-12 flex justify-center">
        <div className="w-full max-w-4xl ml-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-green-400 neon-green mb-4">
            <span className="text-red-500">[</span>ADMIN LOGIN<span className="text-red-500">]</span>
          </h1>
          <p className="text-xl text-green-400/80 terminal-text">
            Restricted access - Authorized personnel only
          </p>
        </div>

        {/* Login Form */}
        <TerminalWindow title="login.php - LEGACY SYSTEM">
          <div className="p-6">
            <div className="text-green-400 mb-4">
              <span className="text-red-500">root@redsec:~$</span> php -f login.php
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-green-400 text-sm mb-2">Username:</label>
                <input
                  type="text"
                  name="username"
                  value={credentials.username}
                  onChange={handleChange}
                  className="w-full bg-black border border-green-500/30 text-green-400 p-2 rounded focus:border-green-500 focus:outline-none font-mono"
                  placeholder="Enter username"
                  required
                />
              </div>
              
              <div>
                <label className="block text-green-400 text-sm mb-2">Password:</label>
                <input
                  type="password"
                  name="password"
                  value={credentials.password}
                  onChange={handleChange}
                  className="w-full bg-black border border-green-500/30 text-green-400 p-2 rounded focus:border-green-500 focus:outline-none font-mono"
                  placeholder="Enter password"
                  required
                />
              </div>
              
              <button
                type="submit"
                className="bg-green-500/20 border border-green-500 text-green-400 px-6 py-2 rounded hover:bg-green-500/30 transition-all duration-300 hover-glow terminal-text"
              >
                Login
              </button>
            </form>

            {/* Query Display */}
            {showQuery && (
              <div className="mt-6 p-4 bg-gray-900/50 border border-green-500/30 rounded">
                <div className="text-green-400 text-sm mb-2">SQL Query:</div>
                <div className="text-blue-400 font-mono text-sm break-all">
                </div>
              </div>
            )}

            {/* Login Result */}
            {loginResult && (
              <div className="mt-6">
                <div 
                  className="text-green-400"
                  dangerouslySetInnerHTML={{ __html: loginResult }}
                />
                
                <div className="flex space-x-4 mt-4">
                  <button
                    onClick={() => {
                      setLoginResult('');
                      setShowQuery(false);
                      setCredentials({ username: '', password: '' });
                    }}
                    className="bg-blue-500/20 border border-blue-500 text-blue-400 px-4 py-2 rounded hover:bg-blue-500/30 transition-all duration-300 terminal-text text-sm"
                  >
                    Try Again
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
          <TerminalWindow title="sql_hints.txt">
            <div className="p-4 text-green-400/70 text-sm">
              {/* Hints removed for security */}
            </div>
          </TerminalWindow>
        </div>

        {/* Database Schema (for reference) */}
        <div className="mt-8">
          <TerminalWindow title="database_schema.sql">
            <div className="p-6">
              <div className="text-green-400 text-sm font-mono">
                <div className="mb-2">CREATE TABLE users (</div>
                <div className="ml-4 text-green-400/70">id INT PRIMARY KEY,</div>
                <div className="ml-4 text-green-400/70">username VARCHAR(50),</div>
                <div className="ml-4 text-green-400/70">password VARCHAR(50),</div>
                <div className="ml-4 text-green-400/70">role VARCHAR(20)</div>
                <div>);</div>
              </div>
            </div>
          </TerminalWindow>
        </div>

        {/* Progress Tracker */}
        <div className="mt-8">
          <ProgressTracker />
        </div>
        </div>
      </div>
    </div>
  );
}
