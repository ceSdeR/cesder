// Progress Manager - Handles localStorage cache and cleanup
export interface UserProgress {
  userId: string;
  completedChallenges: string[];
  totalPoints: number;
  startedAt: string;
  lastActivity: string;
  flags: { [challengeId: string]: string };
}

export interface ChallengeResult {
  success: boolean;
  message: string;
  hashFragment?: string;
  challengeId: string;
  userId: string;
  progress: UserProgress;
  shouldCleanup: boolean;
  advancedPortalAccess: boolean;
  accessToken?: string;
}

class ProgressManager {
  private readonly STORAGE_KEYS = {
    USER_ID: 'rsa_user_id',
    PROGRESS_CACHE: 'rsa_progress_cache',
    COMPLETED_CHALLENGES: 'rsa_completed_challenges',
    HASH_FRAGMENTS: 'rsa_hash_fragments',
    DISCOVERED_CHALLENGES: 'rsa_discovered_challenges',
    ADVANCED_CHALLENGES: 'rsa_advanced_challenges',
    ACCESS_TOKEN: 'rsa_access_token'
  };

  private readonly ESSENTIAL_KEYS = [
    this.STORAGE_KEYS.USER_ID,
    this.STORAGE_KEYS.ACCESS_TOKEN
  ];

  // Get or create user ID
  getUserId(): string {
    if (typeof window === 'undefined') return '';
    
    let userId = localStorage.getItem(this.STORAGE_KEYS.USER_ID);
    if (!userId) {
      userId = 'user_' + Math.random().toString(36).substring(2, 11);
      localStorage.setItem(this.STORAGE_KEYS.USER_ID, userId);
    }
    return userId;
  }

  // Cache challenge result locally
  cacheResult(result: ChallengeResult): void {
    if (typeof window === 'undefined') return;

    // Cache user ID
    localStorage.setItem(this.STORAGE_KEYS.USER_ID, result.userId);

    // Cache progress
    localStorage.setItem(this.STORAGE_KEYS.PROGRESS_CACHE, JSON.stringify(result.progress));

    // Cache completed challenges
    const completed = JSON.parse(localStorage.getItem(this.STORAGE_KEYS.COMPLETED_CHALLENGES) || '[]');
    if (!completed.includes(result.challengeId)) {
      completed.push(result.challengeId);
      localStorage.setItem(this.STORAGE_KEYS.COMPLETED_CHALLENGES, JSON.stringify(completed));
    }

    // Cache hash fragment
    if (result.hashFragment) {
      const fragments = JSON.parse(localStorage.getItem(this.STORAGE_KEYS.HASH_FRAGMENTS) || '{}');
      fragments[result.challengeId] = result.hashFragment;
      localStorage.setItem(this.STORAGE_KEYS.HASH_FRAGMENTS, JSON.stringify(fragments));
    }

    // Cache access token if provided
    if (result.accessToken) {
      localStorage.setItem(this.STORAGE_KEYS.ACCESS_TOKEN, result.accessToken);
    }

    // Check if cleanup is needed
    if (result.shouldCleanup) {
      this.performCleanup();
    }
  }

  // Perform local cleanup - keep only essential data
  performCleanup(): void {
    if (typeof window === 'undefined') return;

    console.log('🧹 Performing local cleanup - keeping only essential data...');

    // Get essential data before cleanup
    const essentialData: { [key: string]: string | null } = {};
    this.ESSENTIAL_KEYS.forEach(key => {
      essentialData[key] = localStorage.getItem(key);
    });

    // Clear all RSA-related localStorage
    Object.values(this.STORAGE_KEYS).forEach(key => {
      localStorage.removeItem(key);
    });

    // Also clear legacy keys
    const legacyKeys = [
      'rsa_hash_part_1',
      'rsa_hash_part_2',
      'rsa_hash_part_3',
      'rsa_hash_part_4',
      'rsa_hash_part_5',
      'rsa_hash_part_6'
    ];
    legacyKeys.forEach(key => {
      localStorage.removeItem(key);
    });

    // Restore essential data
    Object.entries(essentialData).forEach(([key, value]) => {
      if (value) {
        localStorage.setItem(key, value);
      }
    });

    console.log('✅ Cleanup completed. Essential data preserved.');
  }

  // Get cached progress
  getCachedProgress(): UserProgress | null {
    if (typeof window === 'undefined') return null;

    const cached = localStorage.getItem(this.STORAGE_KEYS.PROGRESS_CACHE);
    return cached ? JSON.parse(cached) : null;
  }

  // Get completed challenges from cache
  getCompletedChallenges(): string[] {
    if (typeof window === 'undefined') return [];

    const completed = localStorage.getItem(this.STORAGE_KEYS.COMPLETED_CHALLENGES);
    return completed ? JSON.parse(completed) : [];
  }

  // Get hash fragments from cache
  getHashFragments(): { [challengeId: string]: string } {
    if (typeof window === 'undefined') return {};

    const fragments = localStorage.getItem(this.STORAGE_KEYS.HASH_FRAGMENTS);
    return fragments ? JSON.parse(fragments) : {};
  }

  // Get access token
  getAccessToken(): string | null {
    if (typeof window === 'undefined') return null;

    return localStorage.getItem(this.STORAGE_KEYS.ACCESS_TOKEN);
  }

  // Sync with backend and get latest progress
  async syncWithBackend(): Promise<UserProgress | null> {
    const userId = this.getUserId();
    if (!userId) return null;

    try {
      const response = await fetch(`/api/validate-challenge?action=get_progress&userId=${userId}`);
      const data = await response.json();

      if (data.success) {
        // Update local cache with backend data
        localStorage.setItem(this.STORAGE_KEYS.PROGRESS_CACHE, JSON.stringify(data.progress));
        
        // Check if cleanup is needed
        if (data.shouldCleanup) {
          this.performCleanup();
        }

        return data.progress;
      }
    } catch (error) {
      console.error('Failed to sync with backend:', error);
    }

    return null;
  }

  // Submit challenge result to backend
  async submitChallenge(challenge: string, payload: string): Promise<ChallengeResult | null> {
    const userId = this.getUserId();

    try {
      const response = await fetch('/api/validate-challenge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          challenge,
          payload,
          userId
        })
      });

      const result = await response.json();

      if (result.success) {
        // Cache the result locally
        this.cacheResult(result);
        return result;
      }

      return result;
    } catch (error) {
      console.error('Failed to submit challenge:', error);
      return null;
    }
  }

  // Check if user has advanced portal access
  hasAdvancedAccess(): boolean {
    const completed = this.getCompletedChallenges();
    return completed.length >= 6 || !!this.getAccessToken();
  }

  // Get advanced portal URL
  getAdvancedPortalUrl(): string {
    const token = this.getAccessToken();
    if (token) {
      return `/challenges/advanced/${token}`;
    }

    // Generate dynamic fallback token
    const generateFallbackToken = () => {
      const timestamp = Date.now().toString();
      // Simple hash function for browser compatibility
      let hash = 0;
      const str = timestamp + 'fallback';
      for (let i = 0; i < str.length; i++) {
        const char = str.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash; // Convert to 32bit integer
      }
      return Math.abs(hash).toString(16).substring(0, 8);
    };

    return `/challenges/advanced/${generateFallbackToken()}`;
  }
}

// Export singleton instance
export const progressManager = new ProgressManager();
