import { validateEnv } from './env.validation';

const requiredConfig = {
  MONGO_URI: 'mongodb://localhost:27017/test',
  JWT_ACCESS_SECRET: 'test-only-access-secret',
  JWT_REFRESH_SECRET: 'test-only-refresh-secret',
};

describe('validateEnv', () => {
  it('sets default ports and booleans when omitted', () => {
    const env = validateEnv(requiredConfig);
    expect(env.PORT).toBe(5000);
    expect(env.MAIL_SECURE).toBe(false);
    expect(env.COOKIE_SECURE).toBe(false);
  });

  it('correctly interprets false and true strings', () => {
    const env = validateEnv({ ...requiredConfig, COOKIE_SECURE: 'true', MAIL_SECURE: 'false', PORT: '5100' });
    expect(env.COOKIE_SECURE).toBe(true);
    expect(env.MAIL_SECURE).toBe(false);
    expect(env.PORT).toBe(5100);
  });

  it('rejects invalid booleans', () => {
    expect(() => validateEnv({ ...requiredConfig, MAIL_SECURE: 'yes' })).toThrow(/MAIL_SECURE/);
  });

  it('rejects missing configuration required for authentication', () => {
    expect(() => validateEnv({ ...requiredConfig, JWT_ACCESS_SECRET: '' })).toThrow(/JWT_ACCESS_SECRET/);
  });
});
