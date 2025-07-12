'use client';

import { useState, useEffect, useCallback } from 'react';
import TerminalWindow from '@/components/TerminalWindow';

interface ChallengeProgress {
  challengeId: string;
  completed: boolean;
  completedAt?: string;
  points: number;
  attempts: number;
  details?: Record<string, unknown>;
}

interface UserProgress {
  token: string;
  totalPoints: number;
  completedChallenges: string[];
  challengeDetails: ChallengeProgress[];
  startedAt: string;
  lastActivity: string;
}

interface LeaderboardEntry {
  token: string;
  totalPoints: number;
  completedChallenges: string[];
  lastActivity: string;
  rank: number;
}

interface AdvancedProgressTrackerProps {
  token: string;
  onProgressUpdate?: (progress: UserProgress) => void;
}

export default function AdvancedProgressTracker({ token, onProgressUpdate }: AdvancedProgressTrackerProps) {
  const [progress, setProgress] = useState<UserProgress | null>(null);
  const [loading, setLoading] = useState(true);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);

  const challenges = [
    { id: 'csrf', name: 'CSRF', maxPoints: 150, difficulty: 'Advanced' },
    { id: 'ssrf', name: 'SSRF', maxPoints: 200, difficulty: 'Expert' },
    { id: 'xxe', name: 'XXE', maxPoints: 200, difficulty: 'Expert' },
    { id: 'rce', name: 'RCE', maxPoints: 300, difficulty: 'Master' },
    { id: 'privilege_escalation', name: 'Privilege Escalation', maxPoints: 300, difficulty: 'Master' }
  ];

  const fetchProgress = useCallback(async () => {
    try {
      const response = await fetch(`/api/advanced-progress?token=${token}`);
      const data = await response.json();
      
      if (data.success) {
        setProgress(data.progress);
        if (onProgressUpdate) {
          onProgressUpdate(data.progress);
        }
      }
    } catch (error) {
      console.error('Error fetching progress:', error);
    } finally {
      setLoading(false);
    }
  }, [token, onProgressUpdate]);

  useEffect(() => {
    fetchProgress();
  }, [fetchProgress]);

  const fetchLeaderboard = async () => {
    try {
      const response = await fetch('/api/advanced-progress', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'get_leaderboard' })
      });
      const data = await response.json();
      
      if (data.success) {
        setLeaderboard(data.leaderboard);
        setShowLeaderboard(true);
      }
    } catch (error) {
      console.error('Error fetching leaderboard:', error);
    }
  };



  const resetProgress = async () => {
    try {
      const response = await fetch('/api/advanced-progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'reset_progress',
          token
        })
      });
      
      const data = await response.json();
      
      if (data.success) {
        await fetchProgress();
      }
    } catch (error) {
      console.error('Error resetting progress:', error);
    }
  };

  const getChallengeStatus = (challengeId: string) => {
    if (!progress) return 'locked';
    
    const challengeDetail = progress.challengeDetails.find(c => c.challengeId === challengeId);
    if (challengeDetail?.completed) return 'completed';
    
    // Check if challenge is unlocked based on prerequisites
    const challengeIndex = challenges.findIndex(c => c.id === challengeId);
    if (challengeIndex === 0) return 'available'; // First challenge is always available
    
    const previousChallenge = challenges[challengeIndex - 1];
    const previousCompleted = progress.completedChallenges.includes(previousChallenge.id);
    
    return previousCompleted ? 'available' : 'locked';
  };

  const getCompletionPercentage = () => {
    if (!progress) return 0;
    return Math.round((progress.completedChallenges.length / challenges.length) * 100);
  };

  const getTotalPossiblePoints = () => {
    return challenges.reduce((total, challenge) => total + challenge.maxPoints, 0);
  };

  const getTimeSpent = () => {
    if (!progress) return 'N/A';
    
    const start = new Date(progress.startedAt);
    const end = new Date(progress.lastActivity);
    const diffMs = end.getTime() - start.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    
    if (diffHours > 0) {
      return `${diffHours}h ${diffMinutes}m`;
    }
    return `${diffMinutes}m`;
  };

  if (loading) {
    return (
      <div className="text-green-400 text-center">
        Loading progress<span className="loading-dots"></span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Progress Overview */}
      <TerminalWindow title="progress_tracker.py">
        <div className="p-6">
          <div className="text-green-400 mb-4">
            <span className="text-red-500">root@advanced:~$</span> python progress_tracker.py --status
          </div>
          
          <div className="grid md:grid-cols-4 gap-4 mb-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-400 neon-green">
                {progress?.totalPoints || 0}
              </div>
              <div className="text-green-400/70 text-sm">Total Points</div>
              <div className="text-green-400/50 text-xs">
                / {getTotalPossiblePoints()}
              </div>
            </div>
            
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-400">
                {progress?.completedChallenges.length || 0}
              </div>
              <div className="text-blue-400/70 text-sm">Completed</div>
              <div className="text-blue-400/50 text-xs">
                / {challenges.length}
              </div>
            </div>
            
            <div className="text-center">
              <div className="text-2xl font-bold text-yellow-400">
                {getCompletionPercentage()}%
              </div>
              <div className="text-yellow-400/70 text-sm">Progress</div>
            </div>
            
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-400">
                {getTimeSpent()}
              </div>
              <div className="text-purple-400/70 text-sm">Time Spent</div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mb-6">
            <div className="flex justify-between text-sm text-green-400/70 mb-2">
              <span>Overall Progress</span>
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
            <div className="text-green-400 font-semibold mb-3">Challenge Status:</div>
            {challenges.map((challenge) => {
              const status = getChallengeStatus(challenge.id);
              const challengeDetail = progress?.challengeDetails.find(c => c.challengeId === challenge.id);
              
              return (
                <div key={challenge.id} className="flex items-center justify-between p-3 bg-black/30 rounded border border-green-500/20">
                  <div className="flex items-center space-x-3">
                    <div className={`w-3 h-3 rounded-full ${
                      status === 'completed' ? 'bg-green-500' :
                      status === 'available' ? 'bg-yellow-500' : 'bg-red-500'
                    }`}></div>
                    <div>
                      <div className="text-green-400 font-semibold">{challenge.name}</div>
                      <div className="text-green-400/60 text-xs">
                        {challenge.difficulty} • {challenge.maxPoints} pts
                      </div>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    {status === 'completed' && challengeDetail && (
                      <div className="space-y-1">
                        <div className="text-green-400 text-sm">
                          ✓ {challengeDetail.points} pts
                        </div>
                        <div className="text-green-400/50 text-xs">
                          {challengeDetail.attempts} attempt{challengeDetail.attempts !== 1 ? 's' : ''}
                        </div>
                      </div>
                    )}
                    {status === 'available' && (
                      <div className="text-yellow-400 text-sm">Available</div>
                    )}
                    {status === 'locked' && (
                      <div className="text-red-400/70 text-sm">🔒 Locked</div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-4 mt-6">
            <button
              onClick={fetchLeaderboard}
              className="bg-blue-500/20 border border-blue-500 text-blue-400 px-4 py-2 rounded hover:bg-blue-500/30 transition-all duration-300"
            >
              View Leaderboard
            </button>
            
            <button
              onClick={resetProgress}
              className="bg-red-500/20 border border-red-500 text-red-400 px-4 py-2 rounded hover:bg-red-500/30 transition-all duration-300"
            >
              Reset Progress
            </button>
          </div>
        </div>
      </TerminalWindow>

      {/* Leaderboard Modal */}
      {showLeaderboard && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-black border border-green-500 rounded-lg max-w-2xl w-full max-h-[80vh] overflow-y-auto">
            <TerminalWindow title="leaderboard.log">
              <div className="p-6">
                <div className="text-green-400 mb-4">
                  <span className="text-red-500">root@advanced:~$</span> cat leaderboard.log
                </div>
                
                <div className="space-y-3">
                  <div className="text-green-400 font-semibold mb-4">🏆 Advanced Challenges Leaderboard</div>
                  
                  {leaderboard.length > 0 ? (
                    <div className="space-y-2">
                      {leaderboard.map((entry, index) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-black/30 rounded border border-green-500/20">
                          <div className="flex items-center space-x-3">
                            <div className={`text-lg font-bold ${
                              entry.rank === 1 ? 'text-yellow-400' :
                              entry.rank === 2 ? 'text-gray-300' :
                              entry.rank === 3 ? 'text-orange-400' : 'text-green-400'
                            }`}>
                              #{entry.rank}
                            </div>
                            <div>
                              <div className="text-green-400">User {entry.token}</div>
                              <div className="text-green-400/60 text-xs">
                                {entry.completedChallenges}/5 challenges
                              </div>
                            </div>
                          </div>
                          <div className="text-green-400 font-semibold">
                            {entry.totalPoints} pts
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-green-400/70 text-center py-8">
                      No entries in leaderboard yet
                    </div>
                  )}
                </div>
                
                <button
                  onClick={() => setShowLeaderboard(false)}
                  className="mt-6 bg-red-500/20 border border-red-500 text-red-400 px-4 py-2 rounded hover:bg-red-500/30 transition-all duration-300"
                >
                  Close
                </button>
              </div>
            </TerminalWindow>
          </div>
        </div>
      )}
    </div>
  );
}
