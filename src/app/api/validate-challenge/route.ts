import { NextRequest, NextResponse } from 'next/server';
import { CHALLENGE_CONFIG, VALIDATORS } from '@/lib/challenge-config';

// In-memory storage for user progress (in production, use a real database)
const userProgressStore = new Map<string, {
  userId: string;
  completedChallenges: string[];
  totalPoints: number;
  startedAt: string;
  lastActivity: string;
  flags: { [challengeId: string]: string };
}>();

// Generate a unique user ID if not provided
function generateUserId(): string {
  return 'user_' + Math.random().toString(36).substring(2, 11);
}

// Generate advanced access token
function generateAdvancedToken(userId: string): string {
  return 'adv_' + userId + '_' + Math.random().toString(36).substring(2, 8);
}

// Save progress to backend and return updated progress
function saveProgress(userId: string, challengeId: string, flag: string, points: number = 100) {
  let userProgress = userProgressStore.get(userId);

  if (!userProgress) {
    userProgress = {
      userId,
      completedChallenges: [],
      totalPoints: 0,
      startedAt: new Date().toISOString(),
      lastActivity: new Date().toISOString(),
      flags: {}
    };
  }

  // Only add if not already completed
  if (!userProgress.completedChallenges.includes(challengeId)) {
    userProgress.completedChallenges.push(challengeId);
    userProgress.totalPoints += points;
    userProgress.flags[challengeId] = flag;
  }

  userProgress.lastActivity = new Date().toISOString();
  userProgressStore.set(userId, userProgress);

  return userProgress;
}

export async function POST(request: NextRequest) {
  try {
    const { challenge, payload, userId: providedUserId } = await request.json();

    // Generate or use provided user ID
    const userId = providedUserId || generateUserId();

    switch (challenge) {
      case 'xss':
        if (VALIDATORS.validateXSS(payload)) {
          const userProgress = saveProgress(userId, 'xss', CHALLENGE_CONFIG.xss.fragment(), 100);

          return NextResponse.json({
            success: true,
            message: 'Challenge completed successfully!',
            hashFragment: CHALLENGE_CONFIG.xss.fragment(),
            challengeId: 'xss',
            userId,
            progress: userProgress,
            shouldCleanup: userProgress.completedChallenges.length >= 6,
            advancedPortalAccess: userProgress.completedChallenges.length >= 6
          });
        }
        break;

      case 'sqli':
        if (VALIDATORS.validateSQLI(payload)) {
          const userProgress = saveProgress(userId, 'sqli', CHALLENGE_CONFIG.sqli.fragment(), 100);

          return NextResponse.json({
            success: true,
            message: 'Challenge completed successfully!',
            hashFragment: CHALLENGE_CONFIG.sqli.fragment(),
            challengeId: 'sqli',
            userId,
            progress: userProgress,
            shouldCleanup: userProgress.completedChallenges.length >= 6,
            advancedPortalAccess: userProgress.completedChallenges.length >= 6
          });
        }
        break;

      case 'access_control':
        // This challenge is completed by accessing the secret file directly
        const userProgress1 = saveProgress(userId, 'access_control', CHALLENGE_CONFIG.accessControl.fragment(), 100);

        return NextResponse.json({
          success: true,
          message: 'Controle de Acesso Quebrado explorado!',
          hashFragment: CHALLENGE_CONFIG.accessControl.fragment(),
          challengeId: 'access_control',
          userId,
          progress: userProgress1,
          shouldCleanup: userProgress1.completedChallenges.length >= 6,
          advancedPortalAccess: userProgress1.completedChallenges.length >= 6
        });

      case 'deserialization':
        if (VALIDATORS.validateDeserialization(payload)) {
          const userProgress = saveProgress(userId, 'deserialization', CHALLENGE_CONFIG.deserialization.fragment(), 100);

          return NextResponse.json({
            success: true,
            message: 'Deserialização Insegura explorada! Acesso de admin concedido.',
            hashFragment: CHALLENGE_CONFIG.deserialization.fragment(),
            challengeId: 'deserialization',
            userId,
            progress: userProgress,
            shouldCleanup: userProgress.completedChallenges.length >= 6,
            advancedPortalAccess: userProgress.completedChallenges.length >= 6
          });
        }
        break;

      case 'steganography':
        // Validate that user cracked the MD5 hash correctly
        if (payload && payload.toLowerCase() === 'security') {
          const userProgress2 = saveProgress(userId, 'steganography', CHALLENGE_CONFIG.steganography.fragment(), 100);

          return NextResponse.json({
            success: true,
            message: 'Hash MD5 quebrada com sucesso! A palavra era "security".',
            hashFragment: CHALLENGE_CONFIG.steganography.fragment(),
            challengeId: 'steganography',
            userId,
            progress: userProgress2,
            shouldCleanup: userProgress2.completedChallenges.length >= 6,
            advancedPortalAccess: userProgress2.completedChallenges.length >= 6
          });
        }
        break;

      case 'cookie_manipulation':
        // Validate cookie manipulation challenge
        if (VALIDATORS.validateCookieManipulation(payload)) {
          const userProgress = saveProgress(userId, 'cookie_manipulation', CHALLENGE_CONFIG.cookieManipulation.fragment(), 100);

          return NextResponse.json({
            success: true,
            message: 'Cookie manipulado com sucesso! Acesso de admin concedido.',
            hashFragment: CHALLENGE_CONFIG.cookieManipulation.fragment(),
            challengeId: 'cookie_manipulation',
            userId,
            progress: userProgress,
            shouldCleanup: userProgress.completedChallenges.length >= 6,
            advancedPortalAccess: userProgress.completedChallenges.length >= 6
          });
        }
        break;

      case 'hash_crack':
        if (VALIDATORS.validateHashCrack(payload)) {
          const userProgress = saveProgress(userId, 'hash_crack', 'FINAL', 200);

          return NextResponse.json({
            success: true,
            message: 'Hash crackeada com sucesso!',
            finalLink: CHALLENGE_CONFIG.hashCrack.finalUrl,
            challengeId: 'hash_crack',
            userId,
            progress: userProgress,
            shouldCleanup: true, // Always cleanup after final challenge
            advancedPortalAccess: true,
            accessToken: generateAdvancedToken(userId)
          });
        }
        break;

      default:
        return NextResponse.json({
          success: false,
          message: 'Unknown challenge type'
        }, { status: 400 });
    }

    return NextResponse.json({
      success: false,
      message: 'Challenge not completed. Try a different approach.'
    });

  } catch (error) {
    console.error('Challenge validation error:', error);
    return NextResponse.json({
      success: false,
      message: 'Server error during challenge validation'
    }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get('userId');
  const action = searchParams.get('action');

  if (action === 'get_progress' && userId) {
    const userProgress = userProgressStore.get(userId);

    if (userProgress) {
      return NextResponse.json({
        success: true,
        progress: userProgress,
        shouldCleanup: userProgress.completedChallenges.length >= 6,
        advancedPortalAccess: userProgress.completedChallenges.length >= 6
      });
    } else {
      return NextResponse.json({
        success: false,
        message: 'User progress not found'
      }, { status: 404 });
    }
  }

  return NextResponse.json({
    message: 'Challenge validation endpoint',
    availableChallenges: [
      'xss',
      'sqli',
      'access_control',
      'deserialization',
      'cookie_manipulation',
      'steganography',
      'hash_crack'
    ]
  });
}
