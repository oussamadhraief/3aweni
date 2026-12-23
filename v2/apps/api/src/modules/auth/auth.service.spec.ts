import { ConfigService } from '@nestjs/config';
import type { JwtService } from '@nestjs/jwt';
import type { Response } from 'express';
import type { MailService } from '@/modules/mail/mail.service';
import type { UsersService } from '@/modules/users/users.service';
import { AuthService } from './auth.service';

describe('AuthService cookies', () => {
  it.each([true, false])('sets HttpOnly cookies with secure=%s and scoped paths', (secure) => {
    const config = new ConfigService({ COOKIE_SECURE: secure });
    const auth = new AuthService(
      {} as UsersService, {} as JwtService, config, {} as MailService,
    );
    const cookie = jest.fn();
    auth.applyAuthCookies({ cookie } as unknown as Response, {
      accessToken: 'test-access', refreshToken: 'test-refresh',
    });
    expect(cookie).toHaveBeenNthCalledWith(1, 'access_token', 'test-access',
      expect.objectContaining({ httpOnly: true, sameSite: 'lax', secure, path: '/' }));
    expect(cookie).toHaveBeenNthCalledWith(2, 'refresh_token', 'test-refresh',
      expect.objectContaining({ httpOnly: true, sameSite: 'lax', secure, path: '/api/auth' }));
  });

  it('clears both cookies using their matching path and domain', () => {
    const config = new ConfigService({ COOKIE_DOMAIN: 'example.test' });
    const auth = new AuthService(
      {} as UsersService, {} as JwtService, config, {} as MailService,
    );
    const clearCookie = jest.fn();
    auth.clearAuthCookies({ clearCookie } as unknown as Response);
    expect(clearCookie).toHaveBeenNthCalledWith(1, 'access_token', { path: '/', domain: 'example.test' });
    expect(clearCookie).toHaveBeenNthCalledWith(2, 'refresh_token', { path: '/api/auth', domain: 'example.test' });
  });
});
