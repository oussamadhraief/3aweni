import { Body, Controller, Delete, Get, Patch, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import {
  updateEmailSchema,
  updateImageSchema,
  updatePasswordSchema,
  updateUserInfoSchema,
  type UpdateEmailInput,
  type UpdateImageInput,
  type UpdatePasswordInput,
  type UpdateUserInfoInput,
} from '@3aweni/shared';
import { JwtAuthGuard } from '@/modules/auth/guards/jwt-auth.guard';
import { CurrentUser, JwtUser } from '@/common/decorators/current-user.decorator';
import { ZodValidationPipe } from '@/common/pipes/zod-validation.pipe';
import { UsersService } from './users.service';

@ApiTags('users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Get('me')
  async me(@CurrentUser() user: JwtUser) {
    const doc = await this.users.findById(user.sub);
    return { user: this.users.toPublic(doc) };
  }

  @Patch('me')
  async updateInfo(
    @CurrentUser() user: JwtUser,
    @Body(new ZodValidationPipe(updateUserInfoSchema)) body: UpdateUserInfoInput,
  ) {
    const doc = await this.users.updateInfo(user.sub, body);
    return { user: this.users.toPublic(doc) };
  }

  @Patch('me/email')
  async updateEmail(
    @CurrentUser() user: JwtUser,
    @Body(new ZodValidationPipe(updateEmailSchema)) body: UpdateEmailInput,
  ) {
    const doc = await this.users.updateEmail(user.sub, body);
    return { user: this.users.toPublic(doc) };
  }

  @Patch('me/password')
  async updatePassword(
    @CurrentUser() user: JwtUser,
    @Body(new ZodValidationPipe(updatePasswordSchema)) body: UpdatePasswordInput,
  ) {
    await this.users.updatePassword(user.sub, body);
    return { success: true };
  }

  @Patch('me/image')
  async setImage(
    @CurrentUser() user: JwtUser,
    @Body(new ZodValidationPipe(updateImageSchema)) body: UpdateImageInput,
  ) {
    const doc = await this.users.setImage(user.sub, body.image);
    return { user: this.users.toPublic(doc) };
  }

  @Delete('me/image')
  async removeImage(@CurrentUser() user: JwtUser) {
    const doc = await this.users.setImage(user.sub, null);
    return { user: this.users.toPublic(doc) };
  }
}
