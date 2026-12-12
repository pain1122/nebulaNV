import Redis from 'ioredis';
import { AuthRedisService } from '../../src/auth/redis/auth-redis.service';

describe('AuthRedisService', () => {
  let redis: Redis | undefined;
  let service: AuthRedisService;
  let ready = false;

  const userId = `auth-redis-test-user-${Date.now()}`;

  beforeAll(async () => {
    const testRedisPassword = process.env.AUTH_REDIS_TEST_PASSWORD;
    const expectedRunId = process.env.AUTH_REDIS_TEST_RUN_ID;
    if (expectedRunId !== undefined && !/^[0-9a-f]{40}$/.test(expectedRunId)) {
      throw new Error('Invalid owned Redis run ID');
    }

    redis = new Redis({
      host: process.env.REDIS_HOST ?? '127.0.0.1',
      port: Number(process.env.REDIS_PORT ?? 6379),
      db: Number(process.env.AUTH_REDIS_TEST_DB ?? 15),
      ...(testRedisPassword ? { password: testRedisPassword } : {}),
      ...(expectedRunId !== undefined
        ? {
            lazyConnect: true,
            enableOfflineQueue: false,
            maxRetriesPerRequest: 0,
            retryStrategy: () => null,
          }
        : {}),
    });

    if (expectedRunId !== undefined) {
      await redis.connect();
      const info = await redis.info('server');
      const runId = /^run_id:([0-9a-f]{40})\r?$/m.exec(info)?.[1];
      if (runId !== expectedRunId) {
        throw new Error('Auth Redis test connection reached the wrong server');
      }
    }
    await redis.ping();
    service = new AuthRedisService(redis);
    ready = true;
  });

  afterAll(async () => {
    try {
      if (redis && ready) {
        await redis.flushdb();
        await redis.quit();
      }
    } finally {
      redis?.disconnect();
    }
  });

  beforeEach(async () => {
    if (!redis || !ready) {
      throw new Error('Auth Redis test setup did not complete');
    }
    await redis.flushdb();
  });

  it('initializes token version lazily', async () => {
    const version = await service.getTokenVersion(userId);

    expect(version).toBe(1);

    const stored = await redis?.get(`auth:user:tokenVersion:${userId}`);
    expect(stored).toBe('1');
  });

  it('increments token version', async () => {
    await service.getTokenVersion(userId);
    await service.bumpTokenVersion(userId);

    const version = await service.getTokenVersion(userId);

    expect(version).toBe(2);
  });

  it('disables and enables a user', async () => {
    expect(await service.isUserDisabled(userId)).toBe(false);

    await service.disableUser(userId, 60);
    expect(await service.isUserDisabled(userId)).toBe(true);

    await service.enableUser(userId);
    expect(await service.isUserDisabled(userId)).toBe(false);
  });

  it('auto-expires disabled user', async () => {
    await service.disableUser(userId, 1);

    expect(await service.isUserDisabled(userId)).toBe(true);

    await new Promise((resolve) => setTimeout(resolve, 1100));

    expect(await service.isUserDisabled(userId)).toBe(false);
  });

  it('bumps token version for logout-style invalidation', async () => {
    const versionBeforeLogout = await service.getTokenVersion(userId);

    await service.bumpTokenVersion(userId);

    const versionAfterLogout = await service.getTokenVersion(userId);

    expect(versionAfterLogout).toBe(versionBeforeLogout + 1);
  });

  it('rotates a refresh session exactly once under concurrent reuse', async () => {
    const sessionId = 'session-concurrent';
    await service.createRefreshSession({
      userId,
      sessionId,
      tokenId: 'refresh-1',
      tokenHash: 'hash-1',
      issuedTokenVersion: 1,
      ttlSeconds: 60,
    });

    const attempts = await Promise.all([
      service.rotateRefreshSession({
        userId,
        sessionId,
        expectedTokenId: 'refresh-1',
        expectedTokenHash: 'hash-1',
        nextTokenId: 'refresh-2a',
        nextTokenHash: 'hash-2a',
        issuedTokenVersion: 1,
        ttlSeconds: 60,
      }),
      service.rotateRefreshSession({
        userId,
        sessionId,
        expectedTokenId: 'refresh-1',
        expectedTokenHash: 'hash-1',
        nextTokenId: 'refresh-2b',
        nextTokenHash: 'hash-2b',
        issuedTokenVersion: 1,
        ttlSeconds: 60,
      }),
    ]);

    expect(attempts.sort()).toEqual(['replayed', 'rotated']);
    expect(await service.hasRefreshSession(userId, sessionId)).toBe(false);
  });

  it('revokes one refresh session without affecting another device', async () => {
    await service.createRefreshSession({
      userId,
      sessionId: 'session-a',
      tokenId: 'refresh-a',
      tokenHash: 'hash-a',
      issuedTokenVersion: 1,
      ttlSeconds: 60,
    });
    await service.createRefreshSession({
      userId,
      sessionId: 'session-b',
      tokenId: 'refresh-b',
      tokenHash: 'hash-b',
      issuedTokenVersion: 1,
      ttlSeconds: 60,
    });

    await service.revokeRefreshSession(userId, 'session-a');

    expect(await service.hasRefreshSession(userId, 'session-a')).toBe(false);
    expect(await service.hasRefreshSession(userId, 'session-b')).toBe(true);
  });

  it('revokes every refresh session for all-device logout', async () => {
    for (const sessionId of ['session-a', 'session-b']) {
      await service.createRefreshSession({
        userId,
        sessionId,
        tokenId: `refresh-${sessionId}`,
        tokenHash: `hash-${sessionId}`,
        issuedTokenVersion: 1,
        ttlSeconds: 60,
      });
    }

    await service.revokeAllRefreshSessions(userId);

    expect(await service.hasRefreshSession(userId, 'session-a')).toBe(false);
    expect(await service.hasRefreshSession(userId, 'session-b')).toBe(false);
  });
});
