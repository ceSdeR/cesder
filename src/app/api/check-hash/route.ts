import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { CHALLENGE_CONFIG, VALIDATORS } from '@/lib/challenge-config';

export async function POST(request: NextRequest) {
  try {
    const { hashFragments, plaintext } = await request.json();

    // Validate hash fragments
    if (!hashFragments || hashFragments.length !== 5) {
      return NextResponse.json({
        success: false,
        message: 'All 5 hash fragments required'
      }, { status: 400 });
    }

    // Validate using the secure dynamic configuration
    if (VALIDATORS.validateFinalHash(hashFragments, plaintext)) {
      // Generate secure access token
      const accessToken = crypto.randomBytes(32).toString('hex');
      const combinedHash = hashFragments.join('');

      // Log successful completion (in production, save to database)
      console.log(`Challenge completed by user at ${new Date().toISOString()}`);

      return NextResponse.json({
        success: true,
        message: 'Desafios completados!',
        combinedHash,
        plaintext: CHALLENGE_CONFIG.final.solution,
        accessToken,
        advancedPortalUrl: CHALLENGE_CONFIG.final.url,
        completionTime: new Date().toISOString(),
        challengesCompleted: [
          'XSS',
          'SQLi',
          'Access Control',
          'Deserialization',
          'Cookie Manipulation',
          'Steganography',
          'Hash Crack'
        ]
      });
    }

   

    return NextResponse.json({
      success: false,
      message: 'Incorrect plaintext. Keep trying!'
    });

  } catch (error) {
    console.error('Hash validation error:', error);
    return NextResponse.json({
      success: false,
      message: 'Server error during hash validation'
    }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({
    message: 'Hash validation endpoint',
    instructions: 'POST with hashFragments array and optional plaintext',
    expectedFragments: 5,
    hashType: 'Combined fragments from completed challenges'
  });
}
