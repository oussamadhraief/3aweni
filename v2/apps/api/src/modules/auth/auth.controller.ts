import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import type { Request, Response } from 'express';
import {
  loginSchema,
  registerSchema,
  requestPasswordResetSchema,
  resetPasswordSchema,
  verifyEmailSchema,
  type LoginInput,
  type RegisterInput,
  type RequestPasswordResetInput,
  type ResetPasswordInput,
  type VerifyEmailInput,
} from '@3aweni/shared';
import { ZodValidationPipe } from '@/common/pipes/zod-validation.pipe';
import { Public } from '@/common/decorators/public.decorator';
import { UsersService } from '@/modules/users/users.service';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { CurrentUser, JwtUser } from '@/common/decorators/current-user.decorator';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly users: UsersService,
  ) {}

  @Public()
  @Post('register')
  async register(
    @Body(new ZodValidationPipe(registerSchema)) body: RegisterInput,
    @Res({ passthrough: true }) res: Response,
  ) {
    const user = await this.auth.register(body);
    const tokens = await this.auth.issueTokens(user);
    this.auth.applyAuthCookies(res, tokens);
    return { user: this.users.toPublic(user) };
  }

  @Public()
  @HttpCode(HttpStatus.OK)
  @Post('login')
  async login(
    @Body(new ZodValidationPipe(loginSchema)) body: LoginInput,
    @Res({ passthrough: true }) res: Response,
  ) {
    const user = await this.auth.validateCredentials(body);
    const tokens = await this.auth.issueTokens(user);
    this.auth.applyAuthCookies(res, tokens);
    return { user: this.users.toPublic(user) };
  }

  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  @Post('logout')
  async logout(@CurrentUser() user: JwtUser, @Res({ passthrough: true }) res: Response) {
    await this.auth.logout(user.sub);
    this.auth.clearAuthCookies(res);
    return { success: true };
  }

  @Public()
  @HttpCode(HttpStatus.OK)
  @Post('refresh')
  async refresh(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const refresh = (req as Request & { cookies: Record<string, string> }).cookies
      ?.refresh_token;
    if (!refresh) throw new UnauthorizedException('Missing refresh token');
    const payload = this.auth.verifyRefresh(refresh);
    const tokens = await this.auth.rotateRefresh(payload.sub, refresh);
    this.auth.applyAuthCookies(res, tokens);
    return { success: true };
  }

  @Public()
  @HttpCode(HttpStatus.NO_CONTENT)
  @Post('password-reset/request')
  async requestReset(
    @Body(new ZodValidationPipe(requestPasswordResetSchema)) body: RequestPasswordResetInput,
  ) {
    await this.auth.requestPasswordReset(body);
  }

  @Public()
  @HttpCode(HttpStatus.OK)
  @Post('password-reset/confirm')
  async confirmReset(
    @Body(new ZodValidationPipe(resetPasswordSchema)) body: ResetPasswordInput,
  ) {
    await this.auth.resetPassword(body);
    return { success: true };
  }

  @Public()
  @HttpCode(HttpStatus.OK)
  @Post('verify-email')
  async verifyEmail(
    @Body(new ZodValidationPipe(verifyEmailSchema)) body: VerifyEmailInput,
  ) {
    await this.auth.verifyEmail(body.userId, body.token);
    return { success: true };
  }
}
