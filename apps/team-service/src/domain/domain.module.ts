import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { MongooseModule } from '@nestjs/mongoose';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { EventBusService } from '../events/event-bus.service';
import { TeamController } from './controllers/team.controller';
import { ResponseTeam, ResponseTeamSchema } from './schemas/response-team.schema';
import { TeamMember, TeamMemberSchema } from './schemas/team-member.schema';
import { TeamShift, TeamShiftSchema } from './schemas/team-shift.schema';
import { TeamStatusHistory, TeamStatusHistorySchema } from './schemas/team-status-history.schema';
import { TeamService } from './services/team.service';

@Module({
  imports: [
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({ secret: config.getOrThrow<string>('JWT_SECRET') }),
    }),
    MongooseModule.forFeature([
      { name: ResponseTeam.name, schema: ResponseTeamSchema },
      { name: TeamMember.name, schema: TeamMemberSchema },
      { name: TeamShift.name, schema: TeamShiftSchema },
      { name: TeamStatusHistory.name, schema: TeamStatusHistorySchema },
    ]),
  ],
  controllers: [TeamController],
  providers: [TeamService, EventBusService, JwtAuthGuard, RolesGuard],
  exports: [TeamService],
})
export class DomainModule {}
