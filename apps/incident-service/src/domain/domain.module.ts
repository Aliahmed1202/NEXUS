import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { MongooseModule } from '@nestjs/mongoose';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { EventBusService } from '../events/event-bus.service';
import { RiskClient } from '../integrations/risk.client';
import { IncidentController } from './controllers/incident.controller';
import { IncidentNote, IncidentNoteSchema } from './schemas/incident-note.schema';
import { IncidentTimeline, IncidentTimelineSchema } from './schemas/incident-timeline.schema';
import { Incident, IncidentSchema } from './schemas/incident.schema';
import { IncidentService } from './services/incident.service';

@Module({
  imports: [
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.getOrThrow<string>('JWT_SECRET'),
      }),
    }),
    MongooseModule.forFeature([
      { name: Incident.name, schema: IncidentSchema },
      { name: IncidentTimeline.name, schema: IncidentTimelineSchema },
      { name: IncidentNote.name, schema: IncidentNoteSchema },
    ]),
  ],
  controllers: [IncidentController],
  providers: [IncidentService, EventBusService, RiskClient, JwtAuthGuard, RolesGuard],
  exports: [IncidentService],
})
export class DomainModule {}
