import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';

// Helper functions for dynamic token validation
function generateDynamicTokens(): string[] {
  const timestamp = Date.now().toString();
  const hash = crypto.createHash('md5').update(timestamp).digest('hex');

  return [
    hash.substring(0, 8),
    'dyn_' + hash.substring(8, 16),
    'sess_' + hash.substring(16, 24)
  ];
}

function isValidSessionToken(token: string): boolean {
  const tokenPattern = /^[a-zA-Z0-9_-]{8,32}$/;
  return tokenPattern.test(token) && token.length >= 8;
}

interface ChallengeProgress {
  challengeId: string;
  completed: boolean;
  completedAt: string;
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

// In a real application, this would be stored in a database
const userProgressStore = new Map<string, UserProgress>();

export async function POST(request: NextRequest) {
  try {
    const { action, token, challengeId, points, details } = await request.json();

    // Validate access token dynamically
    const validateToken = (token: string): boolean => {
      const baseTokens = ['advanced_access_granted', 'elite_hacker_verified'];
      const dynamicTokens = generateDynamicTokens();

      return baseTokens.includes(token) || dynamicTokens.includes(token) || isValidSessionToken(token);
    };

    if (!validateToken(token)) {
      return NextResponse.json({
        success: false,
        message: 'Invalid access token'
      }, { status: 401 });
    }

    switch (action) {
      case 'complete_challenge':
        return completeChallenge(token, challengeId, points, details);
      
      case 'get_progress':
        return getProgress(token);
      
      case 'reset_progress':
        return resetProgress(token);

      default:
        return NextResponse.json({
          success: false,
          message: 'Unknown action'
        }, { status: 400 });
    }

  } catch (error) {
    console.error('Progress management error:', error);
    return NextResponse.json({
      success: false,
      message: 'Server error during progress management'
    }, { status: 500 });
  }
}

function completeChallenge(token: string, challengeId: string, points: number, details: Record<string, unknown>) {
  if (!challengeId || !points) {
    return NextResponse.json({
      success: false,
      message: 'Challenge ID and points are required'
    });
  }

  // Get or create user progress
  let userProgress = userProgressStore.get(token);
  if (!userProgress) {
    userProgress = {
      token,
      totalPoints: 0,
      completedChallenges: [],
      challengeDetails: [],
      startedAt: new Date().toISOString(),
      lastActivity: new Date().toISOString()
    };
  }

  // Check if challenge is already completed
  const existingChallenge = userProgress.challengeDetails.find(c => c.challengeId === challengeId);
  
  if (existingChallenge) {
    if (existingChallenge.completed) {
      return NextResponse.json({
        success: false,
        message: 'Challenge already completed'
      });
    } else {
      // Update existing challenge
      existingChallenge.completed = true;
      existingChallenge.completedAt = new Date().toISOString();
      existingChallenge.points = points;
      existingChallenge.details = details;
      existingChallenge.attempts += 1;
    }
  } else {
    // Add new challenge
    userProgress.challengeDetails.push({
      challengeId,
      completed: true,
      completedAt: new Date().toISOString(),
      points,
      attempts: 1,
      details
    });
  }

  // Update user progress
  if (!userProgress.completedChallenges.includes(challengeId)) {
    userProgress.completedChallenges.push(challengeId);
    userProgress.totalPoints += points;
  }
  
  userProgress.lastActivity = new Date().toISOString();
  userProgressStore.set(token, userProgress);

  // Check if all challenges are completed
  const allChallenges = ['csrf', 'ssrf', 'xxe', 'rce', 'privilege_escalation'];
  const allCompleted = allChallenges.every(id => userProgress.completedChallenges.includes(id));

  return NextResponse.json({
    success: true,
    message: 'Challenge completed successfully',
    progress: userProgress,
    allChallengesCompleted: allCompleted,
    nextUnlockedChallenge: getNextUnlockedChallenge(userProgress.completedChallenges)
  });
}

function getProgress(token: string) {
  const userProgress = userProgressStore.get(token);
  
  if (!userProgress) {
    return NextResponse.json({
      success: true,
      progress: {
        token,
        totalPoints: 0,
        completedChallenges: [],
        challengeDetails: [],
        startedAt: new Date().toISOString(),
        lastActivity: new Date().toISOString()
      }
    });
  }

  const allChallenges = ['csrf', 'ssrf', 'xxe', 'rce', 'privilege_escalation'];
  const allCompleted = allChallenges.every(id => userProgress.completedChallenges.includes(id));

  return NextResponse.json({
    success: true,
    progress: userProgress,
    allChallengesCompleted: allCompleted,
    completionPercentage: Math.round((userProgress.completedChallenges.length / allChallenges.length) * 100)
  });
}

function resetProgress(token: string) {
  userProgressStore.delete(token);
  
  return NextResponse.json({
    success: true,
    message: 'Progress reset successfully'
  });
}

function getNextUnlockedChallenge(completedChallenges: string[]): string | null {
  const challengeOrder = ['csrf', 'ssrf', 'xxe', 'rce', 'privilege_escalation'];
  
  for (const challenge of challengeOrder) {
    if (!completedChallenges.includes(challenge)) {
      return challenge;
    }
  }
  
  return null; // All challenges completed
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const token = searchParams.get('token');
  
  if (!token) {
    return NextResponse.json({
      success: false,
      message: 'Token parameter is required'
    }, { status: 400 });
  }

  // Validate access token dynamically
  const validateToken = (token: string): boolean => {
    const baseTokens = ['advanced_access_granted', 'elite_hacker_verified'];
    const dynamicTokens = generateDynamicTokens();

    return baseTokens.includes(token) || dynamicTokens.includes(token) || isValidSessionToken(token);
  };

  if (!validateToken(token)) {
    return NextResponse.json({
      success: false,
      message: 'Invalid access token'
    }, { status: 401 });
  }

  return getProgress(token);
}

// Leaderboard endpoint
export async function PUT(request: NextRequest) {
  try {
    const { action } = await request.json();

    if (action === 'get_leaderboard') {
      const leaderboard = Array.from(userProgressStore.values())
        .filter(progress => progress.totalPoints > 0)
        .sort((a, b) => b.totalPoints - a.totalPoints)
        .slice(0, 10)
        .map((progress, index) => ({
          rank: index + 1,
          token: progress.token.substring(0, 8) + '***', // Anonymize token
          totalPoints: progress.totalPoints,
          completedChallenges: progress.completedChallenges.length,
          completedAt: progress.lastActivity
        }));

      return NextResponse.json({
        success: true,
        leaderboard,
        totalUsers: userProgressStore.size
      });
    }

    return NextResponse.json({
      success: false,
      message: 'Unknown action'
    }, { status: 400 });

  } catch (error) {
    console.error('Leaderboard error:', error);
    return NextResponse.json({
      success: false,
      message: 'Server error'
    }, { status: 500 });
  }
}
