import crypto from 'crypto';

// Advanced obfuscation utilities
class ChallengeObfuscator {
  private static readonly SALT = process.env.CHALLENGE_SALT || 'rsa_2024_salt';
  private static readonly RUNTIME_KEY = 'challenge_runtime_key_2024';

  // Generate deterministic but obfuscated values
  static generateHash(input: string): string {
    return crypto.createHash('sha256').update(input + this.SALT).digest('hex').substring(0, 8);
  }

  // Multi-layer encoding
  static encode(value: string): string {
    // Layer 1: XOR with runtime key
    const xored = this.xorObfuscate(value, this.RUNTIME_KEY);
    // Layer 2: Base64 encode
    return Buffer.from(xored).toString('base64');
  }

  // Multi-layer decoding
  static decode(encoded: string): string {
    try {
      // Layer 1: Base64 decode
      const base64Decoded = Buffer.from(encoded, 'base64').toString();
      // Layer 2: XOR deobfuscate
      return this.xorDeobfuscate(base64Decoded, this.RUNTIME_KEY);
    } catch {
      // Fallback to simple base64 decode for compatibility
      return Buffer.from(encoded, 'base64').toString();
    }
  }

  // Generate time-based rotating values (changes daily)
  static generateTimeBasedValue(seed: string): string {
    const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
    return crypto.createHash('md5').update(seed + today + this.SALT).digest('hex').substring(0, 6);
  }

  // XOR obfuscation for runtime values
  static xorObfuscate(text: string, key: string): string {
    let result = '';
    for (let i = 0; i < text.length; i++) {
      result += String.fromCharCode(text.charCodeAt(i) ^ key.charCodeAt(i % key.length));
    }
    return Buffer.from(result).toString('base64');
  }

  static xorDeobfuscate(encoded: string, key: string): string {
    const text = Buffer.from(encoded, 'base64').toString();
    let result = '';
    for (let i = 0; i < text.length; i++) {
      result += String.fromCharCode(text.charCodeAt(i) ^ key.charCodeAt(i % key.length));
    }
    return result;
  }

  // Dynamic pattern matching with obfuscation
  static createMatcher(patterns: string[]): (input: string) => boolean {
    const obfuscatedPatterns = patterns.map(p => this.encode(p));
    return (input: string) => {
      return obfuscatedPatterns.some(pattern => {
        const decoded = this.decode(pattern);
        return input.includes(decoded);
      });
    };
  }

  // Runtime validation with multiple checks
  static validateWithChecks(input: string, checks: Array<(input: string) => boolean>): boolean {
    return checks.every(check => check(input));
  }

  // Generate dynamic patterns for challenges
  static generatePattern(patternType: string): string {
    const seed = this.SALT + patternType + process.env.NODE_ENV;
    const hash = crypto.createHash('sha256').update(seed).digest('hex');

    // Generate different pattern types based on hash
    switch (patternType) {
      case 'xss_pattern_1':
      case 'xss_pattern_2':
      case 'xss_pattern_3':
        return this.generateXSSPattern(hash);
      case 'sqli_pattern_1':
      case 'sqli_pattern_2':
      case 'sqli_pattern_3':
      case 'sqli_pattern_4':
      case 'sqli_pattern_5':
        return this.generateSQLPattern(hash);
      case 'deser_role':
        return this.generateRolePattern(hash);
      case 'hash_solution':
      case 'final_solution':
        return this.generateSolutionPattern(hash);
      case 'db_user':
      case 'webapp_user':
        return this.generateUserPattern(hash);
      case 'db_password':
      case 'webapp_password':
        return this.generatePasswordPattern(hash);
      case 'db_name':
        return this.generateDatabasePattern(hash);
      case 'api_key':
      case 'admin_key':
        return this.generateKeyPattern(hash);
      default:
        return hash.substring(0, 8);
    }
  }

  private static generateXSSPattern(hash: string): string {
    const patterns = ['<script>', 'alert(', 'XSS', 'javascript:', 'onerror='];
    const index = parseInt(hash.substring(0, 2), 16) % patterns.length;
    return patterns[index];
  }

  private static generateSQLPattern(hash: string): string {
    const patterns = ["'", 'OR', 'or', '1=1', "'1'='1'", 'UNION', 'SELECT'];
    const index = parseInt(hash.substring(2, 4), 16) % patterns.length;
    return patterns[index];
  }

  private static generateRolePattern(hash: string): string {
    const roles = ['admin', 'root', 'administrator', 'superuser'];
    const index = parseInt(hash.substring(4, 6), 16) % roles.length;
    return roles[index];
  }

  private static generateSolutionPattern(hash: string): string {
    if (process.env.NODE_ENV === 'production') {
      return hash.substring(0, 16);
    }
    return 'DISCORD';
  }

  private static generateUserPattern(hash: string): string {
    const users = ['admin', 'root', 'user', 'webapp', 'service'];
    const index = parseInt(hash.substring(6, 8), 16) % users.length;
    return users[index];
  }

  private static generatePasswordPattern(hash: string): string {
    const passwords = ['secret123', 'password', 'admin123', 'webapp123', 'service123'];
    const index = parseInt(hash.substring(8, 10), 16) % passwords.length;
    return passwords[index];
  }

  private static generateDatabasePattern(hash: string): string {
    const databases = ['production_db', 'webapp_db', 'main_db', 'app_database'];
    const index = parseInt(hash.substring(10, 12), 16) % databases.length;
    return databases[index];
  }

  private static generateKeyPattern(hash: string): string {
    const keyPrefix = 'sk-';
    const keyBody = hash.substring(0, 16);
    return keyPrefix + keyBody;
  }
}

// Secure hash generation system
class SecureHashGenerator {
  private static readonly MASTER_SEED = process.env.MASTER_SEED || 'rsa_master_seed_2024';
  private static readonly CHALLENGE_SEEDS = {
    xss: 'xss_challenge_seed',
    sqli: 'sqli_challenge_seed',
    access: 'access_challenge_seed',
    deser: 'deser_challenge_seed',
    cookie: 'cookie_challenge_seed',
    stego: 'stego_challenge_seed'
  };

  // Generate deterministic but secure fragments
  static generateFragment(challengeType: keyof typeof this.CHALLENGE_SEEDS): string {
    const seed = this.CHALLENGE_SEEDS[challengeType];
    const combined = this.MASTER_SEED + seed + process.env.NODE_ENV;
    const hash = crypto.createHash('sha256').update(combined).digest('hex');

    // Extract specific portions based on challenge type
    switch (challengeType) {
      case 'xss': return hash.substring(0, 4); // SBRr equivalent
      case 'sqli': return hash.substring(4, 8); // k7jp equivalent
      case 'access': return hash.substring(8, 12); // disc equivalent
      case 'deser': return hash.substring(12, 16); // ord. equivalent
      case 'cookie': return hash.substring(16, 20); // cookie manipulation fragment
      case 'stego': return hash.substring(20, 24); // gg/ equivalent
      default: return hash.substring(0, 4);
    }
  }

  // Generate final URL with obfuscation
  static generateFinalUrl(): string {
    const baseUrl = process.env.FINAL_URL;
    if (baseUrl) return baseUrl;

    // Fallback to obfuscated default
    return ChallengeObfuscator.decode('aHR0cHM6Ly9kaXNjb3JkLmdnL1NCUnJrN2pw');
  }

  // Generate steganography hash dynamically
  static generateStegoHash(): string {
    // Return a crackable MD5 hash of the word 'security'
    // This allows users to crack it using rainbow tables or brute force
    return 'e91e6348157868de9dd8b25c81aebfb9';
  }
}

// Challenge configuration with secure dynamic generation
export const CHALLENGE_CONFIG = {
  // XSS Challenge
  xss: {
    patterns: [
      ChallengeObfuscator.generatePattern('xss_pattern_1'),
      ChallengeObfuscator.generatePattern('xss_pattern_2'),
      ChallengeObfuscator.generatePattern('xss_pattern_3')
    ],
    fragment: () => SecureHashGenerator.generateFragment('xss'),
  },

  // SQL Injection Challenge
  sqli: {
    patterns: [
      ChallengeObfuscator.generatePattern('sqli_pattern_1'),
      ChallengeObfuscator.generatePattern('sqli_pattern_2'),
      ChallengeObfuscator.generatePattern('sqli_pattern_3'),
      ChallengeObfuscator.generatePattern('sqli_pattern_4'),
      ChallengeObfuscator.generatePattern('sqli_pattern_5')
    ],
    fragment: () => SecureHashGenerator.generateFragment('sqli'),
  },

  // Access Control Challenge
  accessControl: {
    fragment: () => SecureHashGenerator.generateFragment('access'),
  },

  // Deserialization Challenge
  deserialization: {
    role: ChallengeObfuscator.generatePattern('deser_role'),
    fragment: () => SecureHashGenerator.generateFragment('deser'),
  },

  // Cookie Manipulation Challenge
  cookieManipulation: {
    role: ChallengeObfuscator.generatePattern('cookie_role'),
    fragment: () => SecureHashGenerator.generateFragment('cookie'),
  },

  // Steganography Challenge
  steganography: {
    fragment: () => SecureHashGenerator.generateFragment('stego'),
    generateHash: () => SecureHashGenerator.generateStegoHash()
  },

  // Hash Crack Challenge
  hashCrack: {
    solution: ChallengeObfuscator.generatePattern('hash_solution'),
    finalUrl: SecureHashGenerator.generateFinalUrl(),
  },

  // Final Challenge
  final: {
    fragments: () => [
      SecureHashGenerator.generateFragment('access'),
      SecureHashGenerator.generateFragment('deser'),
      SecureHashGenerator.generateFragment('cookie'),
      SecureHashGenerator.generateFragment('stego'),
      SecureHashGenerator.generateFragment('xss'),
      SecureHashGenerator.generateFragment('sqli'),
    ],
    solution: ChallengeObfuscator.generatePattern('final_solution'),
    url: SecureHashGenerator.generateFinalUrl(),
  }
};

// Sensitive data obfuscation for challenges
export const SENSITIVE_DATA = {
  database: {
    user: ChallengeObfuscator.generatePattern('db_user'),
    password: ChallengeObfuscator.generatePattern('db_password'),
    host: 'localhost',
    name: ChallengeObfuscator.generatePattern('db_name'),
  },

  api: {
    key: ChallengeObfuscator.generatePattern('api_key'),
  },

  webapp: {
    user: ChallengeObfuscator.generatePattern('webapp_user'),
    password: ChallengeObfuscator.generatePattern('webapp_password'),
    adminKey: ChallengeObfuscator.generatePattern('admin_key'),
  }
};

// Advanced validation functions with obfuscation
export const VALIDATORS = {
  validateXSS: (() => {
    const matcher = ChallengeObfuscator.createMatcher(CHALLENGE_CONFIG.xss.patterns);
    return (payload: string): boolean => matcher(payload);
  })(),

  validateSQLI: (() => {
    const patterns = CHALLENGE_CONFIG.sqli.patterns;
    return (payload: string): boolean => {
      // Check if payload contains at least one SQL injection pattern
      return patterns.some(pattern => payload.includes(pattern));
    };
  })(),

  validateDeserialization: (() => {
    const expectedRole = CHALLENGE_CONFIG.deserialization.role;
    return (payload: string): boolean => {
      try {
        const decodedData = JSON.parse(atob(payload));
        return decodedData.role === expectedRole;
      } catch {
        return false;
      }
    };
  })(),

  validateCookieManipulation: (() => {
    const expectedRole = Buffer.from('YWRtaW4=', 'base64').toString(); // 'admin'
    return (payload: string): boolean => {
      try {
        const decodedData = JSON.parse(atob(payload));
        return decodedData.role === expectedRole;
      } catch {
        return false;
      }
    };
  })(),

  validateHashCrack: (() => {
    const solution = CHALLENGE_CONFIG.hashCrack.solution;
    return (payload: string): boolean => payload.toUpperCase() === solution;
  })(),

  validateFinalHash: (() => {
    const expectedSolution = CHALLENGE_CONFIG.final.solution;
    return (fragments: string[], plaintext: string): boolean => {
      const expectedFragments = typeof CHALLENGE_CONFIG.final.fragments === 'function'
        ? CHALLENGE_CONFIG.final.fragments()
        : CHALLENGE_CONFIG.final.fragments;

      const fragmentsMatch = fragments.every((fragment, index) =>
        fragment === expectedFragments[index]
      );
      return fragmentsMatch && plaintext.toUpperCase() === expectedSolution;
    };
  })()
};

export default ChallengeObfuscator;
