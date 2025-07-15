'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { progressManager, UserProgress } from '@/utils/progressManager';
import TerminalWindow from './TerminalWindow';

interface ProgressTrackerProps {
  onProgressUpdate?: (progress: UserProgress) => void;
  showAdvancedPortalButton?: boolean;
}

export default function ProgressTracker({ onProgressUpdate, showAdvancedPortalButton = true }: ProgressTrackerProps) {
  const [progress, setProgress] = useState<UserProgress | null>(null);
  const [loading, setLoading] = useState(true);
  const [showCleanupMessage, setShowCleanupMessage] = useState(false);
  const router = useRouter();

  const loadProgress = useCallback(async () => {
    setLoading(true);
    
    // First try to get cached progress
    const cached = progressManager.getCachedProgress();
    if (cached) {
      setProgress(cached);
      if (onProgressUpdate) onProgressUpdate(cached);
    }

    // Then sync with backend
    const synced = await progressManager.syncWithBackend();
    if (synced) {
      setProgress(synced);
      if (onProgressUpdate) onProgressUpdate(synced);
      
      // Show cleanup message if 6+ challenges completed
      if (synced.completedChallenges.length >= 6) {
        setShowCleanupMessage(true);
        setTimeout(() => setShowCleanupMessage(false), 5000);
      }
    }

    setLoading(false);
  }, [onProgressUpdate]);

  useEffect(() => {
    loadProgress();
  }, [loadProgress]);

  const handleAdvancedPortalAccess = () => {
    const url = progressManager.getAdvancedPortalUrl();
    router.push(url);
  };

  const getCompletionPercentage = () => {
    if (!progress) return 0;
    const totalChallenges = 7; // xss, sqli, access_control, deserialization, cookie_manipulation, steganography, hash_crack
    return Math.round((progress.completedChallenges.length / totalChallenges) * 100);
  };

  const getChallengeStatus = (challengeId: string) => {
    if (!progress) return 'locked';
    return progress.completedChallenges.includes(challengeId) ? 'completed' : 'available';
  };

  const challenges = [
    { id: '', name: '', points: 100 },
    { id: '', name: '', points: 100 },
    { id: '', name: 'o', points: 100 },
    { id: '', name: '', points: 100 },
    { id: '', name: '', points: 100 },
    { id: '', name: '', points: 200 }
  ];

  if (loading) {
    return (
      <div className="text-green-400 text-center">
        Carregando progresso<span className="loading-dots"></span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Cleanup Message */}
      {showCleanupMessage && (
        <div className="bg-yellow-500/20 border border-yellow-500 rounded p-4 mb-4">
          <div className="text-yellow-400 font-semibold mb-2">🧹 Limpeza Local Executada</div>
          <div className="text-yellow-400/90 text-sm">
            Cache local foi limpo, mantendo apenas dados essenciais. Progresso salvo no servidor.
          </div>
        </div>
      )}

      {/* Progress Overview */}
      <TerminalWindow title="progress_tracker.py">
        <div className="p-6">
          <div className="text-green-400 mb-4">
            <span className="text-red-500">root@redsec:~$</span> python progress_tracker.py --status
          </div>

          {progress && (
            <div className="space-y-4">
              {/* Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-black/30 p-3 rounded border border-green-500/20">
                  <div className="text-green-400/60 text-xs">Desafios Completos</div>
                  <div className="text-green-400 font-bold text-lg">{progress.completedChallenges.length}/6</div>
                </div>
                <div className="bg-black/30 p-3 rounded border border-blue-500/20">
                  <div className="text-blue-400/60 text-xs">Pontos Totais</div>
                  <div className="text-blue-400 font-bold text-lg">{progress.totalPoints}</div>
                </div>
                <div className="bg-black/30 p-3 rounded border border-purple-500/20">
                  <div className="text-purple-400/60 text-xs">Progresso</div>
                  <div className="text-purple-400 font-bold text-lg">{getCompletionPercentage()}%</div>
                </div>
                <div className="bg-black/30 p-3 rounded border border-yellow-500/20">
                  <div className="text-yellow-400/60 text-xs">Status</div>
                  <div className="text-yellow-400 font-bold text-sm">
                    {progress.completedChallenges.length >= 5 ? 'AVANÇADO' : 'BÁSICO'}
                  </div>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="mb-6">
                <div className="flex justify-between text-sm text-green-400/70 mb-2">
                  <span>Progresso Geral</span>
                  <span>{getCompletionPercentage()}%</span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-2">
                  <div 
                    className="bg-gradient-to-r from-green-500 to-blue-500 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${getCompletionPercentage()}%` }}
                  ></div>
                </div>
              </div>

              {/* Challenge Status */}
              <div className="space-y-3">
                <div className="text-green-400 font-semibold mb-3">Status dos Desafios:</div>
                {challenges.map((challenge) => {
                  const status = getChallengeStatus(challenge.id);
                  
                  return (
                    <div key={challenge.id} className="flex items-center justify-between p-3 bg-black/30 rounded border border-green-500/20">
                      <div className="flex items-center space-x-3">
                        <div className={`w-3 h-3 rounded-full ${
                          status === 'completed' ? 'bg-green-500' : 'bg-gray-500'
                        }`}></div>
                        <div>
                          <div className="text-green-400 font-semibold">{challenge.name}</div>
                          <div className="text-green-400/60 text-xs">
                            {challenge.points} pontos
                          </div>
                        </div>
                      </div>
                      <div className={`text-sm ${
                        status === 'completed' ? 'text-green-400' : 'text-gray-400'
                      }`}>
                        {status === 'completed' ? '✓ Completo' : '⏳ Pendente'}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Advanced Portal Access */}
              {progress.completedChallenges.length >= 6 && showAdvancedPortalButton && (
                <div className="mt-6 p-4 bg-blue-500/20 border border-blue-500/50 rounded">
                  <div className="text-blue-400 font-semibold mb-2">🚀 PORTAL AVANÇADO DESBLOQUEADO</div>
                  <div className="text-blue-400/90 text-sm mb-3">
                    Parabéns! Você completou {progress.completedChallenges.length} desafios e desbloqueou o acesso ao portal avançado.
                  </div>
                  <button
                    onClick={handleAdvancedPortalAccess}
                    className="bg-blue-500/20 border border-blue-500 text-blue-400 px-4 py-2 rounded hover:bg-blue-500/30 transition-all duration-300 hover-glow"
                  >
                    Acessar Portal Avançado →
                  </button>
                </div>
              )}

              {/* User Info */}
              <div className="mt-6 pt-4 border-t border-green-500/20">
                <div className="text-green-400/60 text-xs space-y-1">
                  <div>User ID: {progress.userId}</div>
                  <div>Iniciado em: {new Date(progress.startedAt).toLocaleString('pt-BR')}</div>
                  <div>Última atividade: {new Date(progress.lastActivity).toLocaleString('pt-BR')}</div>
                </div>
              </div>
            </div>
          )}

          {!progress && (
            <div className="text-red-400">
              Nenhum progresso encontrado. Complete um desafio para começar!
            </div>
          )}
        </div>
      </TerminalWindow>
    </div>
  );
}
