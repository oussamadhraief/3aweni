import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcryptjs';
import { randomBytes, createHash } from 'node:crypto';
import type { Response } from 'express';
import type {
  LoginInput,
  RegisterInput,
  ResetPasswordInput,
  RequestPasswordResetInput,
} from '@3aweni/shared';
import { UsersService } from '@/modules/users/users.service';
import { MailService } from '@/modules/mail/mail.service';
import type { UserDocument } from '@/modules/users/user.schema';

type TokenPair = { accessToken: string; refreshToken: string };

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UsersService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
    private readonly mail: MailService,
  ) {}

  async register(input: RegisterInput): Promise<UserDocument> {
    const user = await this.users.create(input);
    const token = this.issueVerifyToken(user);
    await user.save();
    await this.mail.sendVerificationEmail(user.email, user.name, user.id, token);
    return user;
  }

  async validateCredentials(input: LoginInput): Promise<UserDocument> {
    const user = await this.users.findByEmail(input.email);
    if (!user) throw new UnauthorizedException('Invalid credentials');
    const match = await bcrypt.compare(input.password, user.password);
    if (!match) throw new UnauthorizedException('Invalid credentials');
    return user;
  }

  async issueTokens(user: UserDocument): Promise<TokenPair> {
    const payload = { sub: user.id, email: user.email, role: user.role };
    const accessToken = await this.jwt.signAsync(payload);
    const refreshToken = await this.jwt.signAsync(payload, {
      secret: this.config.get<string>('JWT_REFRESH_SECRET'),
      expiresIn: this.config.get<string>('JWT_REFRESH_TTL'),
    });
    const hash = await bcrypt.hash(refreshToken, 10);
    await this.users.setRefreshTokenHash(user.id, hash);
    return { accessToken, refreshToken };
  }

  async rotateRefresh(userId: string, presentedRefresh: string): Promise<TokenPair> {
    const user = await this.users.findById(userId);
    if (!user.refreshTokenHash) throw new UnauthorizedException('No refresh on file');
    const match = await bcrypt.compare(presentedRefresh, user.refreshTokenHash);
    if (!match) throw new UnauthorizedException('Refresh token mismatch');
    return this.issueTokens(user);
  }

  async logout(userId: string): Promise<void> {
    await this.users.setRefreshTokenHash(userId, null);
  }

  applyAuthCookies(res: Response, tokens: TokenPair): void {
    const secure = this.config.get<string>('COOKIE_SECURE') === 'true';
    const domain = this.config.get<string>('COOKIE_DOMAIN') || undefined;
    res.cookie('access_token', tokens.accessToken, {
      httpOnly: true,
      sameSite: 'lax',
      secure,
      domain,
      maxAge: 1000 * 60 * 60,
      path: '/',
    });
    res.cookie('refresh_token', tokens.refreshToken, {
      httpOnly: true,
      sameSite: 'lax',
      secure,
      domain,
      maxAge: 1000 * 60 * 60 * 24 * 7,
      path: '/api/auth',
    });
  }

  clearAuthCookies(res: Response): void {
    const domain = this.config.get<string>('COOKIE_DOMAIN') || undefined;
    res.clearCookie('access_token', { path: '/', domain });
    res.clearCookie('refresh_token', { path: '/api/auth', domain });
  }

  verifyRefresh(token: string): { sub: string; email: string; role: 'user' | 'admin' } {
    try {
      return this.jwt.verify(token, {
        secret: this.config.get<string>('JWT_REFRESH_SECRET'),
      });
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  async requestPasswordReset(input: RequestPasswordResetInput): Promise<void> {
    const user = await this.users.findByEmail(input.email);
    if (!user) return; // silent to avoid enumeration
    const raw = randomBytes(32).toString('hex');
    const hashed = createHash('sha256').update(raw).digest('hex');
    user.passwordResetToken = hashed;
    user.passwordResetExpires = new Date(Date.now() + 1000 * 60 * 30);
    await user.save();
    await this.mail.sendPasswordResetEmail(user.email, user.name, user.id, raw);
  }

  async resetPassword(input: ResetPasswordInput): Promise<void> {
    const user = await this.users.findById(input.userId);
    const hashed = createHash('sha256').update(input.token).digest('hex');
    if (
      user.passwordResetToken !== hashed ||
      !user.passwordResetExpires ||
      user.passwordResetExpires.getTime() < Date.now()
    ) {
      throw new BadRequestException('Invalid or expired token');
    }
    await this.users.updatePasswordByReset(user.id, input.password);
  }

  async verifyEmail(userId: string, token: string): Promise<void> {
    const user = await this.users.findById(userId);
    const hashed = createHash('sha256').update(token).digest('hex');
    if (
      user.emailVerifyToken !== hashed ||
      !user.emailVerifyTokenExpires ||
      user.emailVerifyTokenExpires.getTime() < Date.now()
    ) {
      throw new BadRequestException('Invalid or expired verification token');
    }
    user.emailVerified = true;
    user.emailVerifyToken = undefined;
    user.emailVerifyTokenExpires = undefined;
    await user.save();
  }

  private issueVerifyToken(user: UserDocument): string {
    const raw = randomBytes(32).toString('hex');
    user.emailVerifyToken = createHash('sha256').update(raw).digest('hex');
    user.emailVerifyTokenExpires = new Date(Date.now() + 1000 * 60 * 60 * 24);
    return raw;
  }
}
