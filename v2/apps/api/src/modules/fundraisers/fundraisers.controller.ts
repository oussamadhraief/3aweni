import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import type { Request, Response } from 'express';
import {
  createFundraiserSchema,
  createFundraiserWithRegisterSchema,
  searchFundraisersSchema,
  tunisianStateSchema,
  updateFundraiserImageSchema,
  updateFundraiserMediaSchema,
  updateFundraiserSchema,
  type CreateFundraiserInput,
  type CreateFundraiserWithRegisterInput,
  type SearchFundraisersInput,
  type UpdateFundraiserImageInput,
  type UpdateFundraiserInput,
  type UpdateFundraiserMediaInput,
} from '@3aweni/shared';
import { z } from 'zod';
import { Public } from '@/common/decorators/public.decorator';
import { JwtAuthGuard } from '@/modules/auth/guards/jwt-auth.guard';
import { ZodValidationPipe } from '@/common/pipes/zod-validation.pipe';
import { CurrentUser, JwtUser } from '@/common/decorators/current-user.decorator';
import { FundraisersService } from './fundraisers.service';
import { AuthService } from '@/modules/auth/auth.service';
import { UsersService } from '@/modules/users/users.service';

@ApiTags('fundraisers')
@Controller()
export class FundraisersController {
  constructor(
    private readonly fundraisers: FundraisersService,
    private readonly auth: AuthService,
    private readonly users: UsersService,
  ) {}

  @Public()
  @Get('fundraisers/trending')
  trending() {
    return this.fundraisers.trending();
  }

  @Public()
  @Post('fundraisers/close')
  close(
    @Body(new ZodValidationPipe(z.object({ state: tunisianStateSchema })))
    body: { state: string },
  ) {
    return this.fundraisers.close(body.state);
  }

  @Public()
  @Get('fundraisers/search')
  search(
    @Query(new ZodValidationPipe(searchFundraisersSchema)) query: SearchFundraisersInput,
  ) {
    return this.fundraisers.search(query);
  }

  @Public()
  @Get('fundraisers/category/:category')
  async byCategory(@Param('category') category: string) {
    const docs = await this.fundraisers.listByCategory(category);
    return { items: await this.fundraisers.withStats(docs) };
  }

  @Public()
  @Get('fundraisers/:id')
  async byId(@Param('id') id: string) {
    const doc = await this.fundraisers.findById(id);
    return { fundraiser: doc };
  }

  @Public()
  @Get('fundraisers/:id/view')
  async singleView(@Param('id') id: string) {
    return this.fundraisers.singleView(id);
  }

  @UseGuards(JwtAuthGuard)
  @Get('me/fundraisers')
  async mine(@CurrentUser() user: JwtUser) {
    const docs = await this.fundraisers.listByOwner(user.sub);
    return { items: await this.fundraisers.withStats(docs) };
  }

  @UseGuards(JwtAuthGuard)
  @Post('fundraisers')
  async create(
    @CurrentUser() user: JwtUser,
    @Body(new ZodValidationPipe(createFundraiserSchema)) body: CreateFundraiserInput,
  ) {
    const doc = await this.fundraisers.create(user.sub, body);
    return { fundraiser: doc };
  }

  @Public()
  @Post('fundraisers/register-and-create')
  async registerAndCreate(
    @Body(new ZodValidationPipe(createFundraiserWithRegisterSchema))
    body: CreateFundraiserWithRegisterInput,
    @Res({ passthrough: true }) res: Response,
  ) {
    const user = await this.auth.register({
      name: body.name,
      email: body.email,
      password: body.password,
      phone: body.phone,
    });
    const fundraiser = await this.fundraisers.create(user.id, body);
    const tokens = await this.auth.issueTokens(user);
    this.auth.applyAuthCookies(res, tokens);
    return { user: this.users.toPublic(user), fundraiser };
  }

  @UseGuards(JwtAuthGuard)
  @Patch('fundraisers/:id')
  async update(
    @CurrentUser() user: JwtUser,
    @Param('id') id: string,
    @Body(new ZodValidationPipe(updateFundraiserSchema)) body: UpdateFundraiserInput,
  ) {
    const doc = await this.fundraisers.update(user.sub, id, body);
    return { fundraiser: doc };
  }

  @UseGuards(JwtAuthGuard)
  @Patch('fundraisers/:id/image')
  async updateImage(
    @CurrentUser() user: JwtUser,
    @Param('id') id: string,
    @Body(new ZodValidationPipe(updateFundraiserImageSchema)) body: UpdateFundraiserImageInput,
  ) {
    const doc = await this.fundraisers.updateImage(user.sub, id, body.image);
    return { fundraiser: doc };
  }

  @UseGuards(JwtAuthGuard)
  @Patch('fundraisers/:id/media')
  async updateMedia(
    @CurrentUser() user: JwtUser,
    @Param('id') id: string,
    @Body(new ZodValidationPipe(updateFundraiserMediaSchema)) body: UpdateFundraiserMediaInput,
  ) {
    const doc = await this.fundraisers.updateMedia(user.sub, id, body);
    return { fundraiser: doc };
  }

  @UseGuards(JwtAuthGuard)
  @Delete('fundraisers/:id')
  async archive(@CurrentUser() user: JwtUser, @Param('id') id: string) {
    await this.fundraisers.archive(user.sub, id);
    return { success: true };
  }
}
