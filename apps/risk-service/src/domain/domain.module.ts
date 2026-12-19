import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { MongooseModule } from '@nestjs/mongoose';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { EventBusService } from '../events/event-bus.service';
import { RiskController } from './controllers/risk.controller';
import { RiskAssessment, RiskAssessmentSchema } from './schemas/risk-assessment.schema';
import { RiskHistory, RiskHistorySchema } from './schemas/risk-history.schema';
import { RiskRule, RiskRuleSchema } from './schemas/risk-rule.schema';
import { RiskThreshold, RiskThresholdSchema } from './schemas/risk-threshold.schema';
import { RiskService } from './services/risk.service';

@Module({
  imports: [
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({ secret: config.getOrThrow<string>('JWT_SECRET') }),
    }),
    MongooseModule.forFeature([
      { name: RiskAssessment.name, schema: RiskAssessmentSchema },
      { name: RiskRule.name, schema: RiskRuleSchema },
      { name: RiskThreshold.name, schema: RiskThresholdSchema },
      { name: RiskHistory.name, schema: RiskHistorySchema },
    ]),
  ],
  controllers: [RiskController],
  providers: [RiskService, EventBusService, JwtAuthGuard, RolesGuard],
  exports: [RiskService],
})
export class DomainModule {}
