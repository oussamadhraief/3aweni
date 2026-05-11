import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '@/modules/auth/guards/jwt-auth.guard';
import { CurrentUser, JwtUser } from '@/common/decorators/current-user.decorator';
import { StatsService } from './stats.service';

@ApiTags('stats')
@UseGuards(JwtAuthGuard)
@Controller('me/stats')
export class StatsController {
  constructor(private readonly stats: StatsService) {}

  @Get()
  me(@CurrentUser() user: JwtUser) {
    return this.stats.forUser(user.sub);
  }
}
