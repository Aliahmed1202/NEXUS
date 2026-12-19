import { Injectable, Logger, NotFoundException, OnModuleInit, Optional } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { EventType } from '@nexus/event-contracts';
import { IncidentSeverity, RiskLevel } from '@nexus/shared-types';
import { randomUUID } from 'crypto';
import { Model } from 'mongoose';
import { EventBusService } from '../../events/event-bus.service';
import { AssessRiskDto, UpdateRiskRuleDto } from '../dto/risk.dto';
import { RiskAssessment, RiskAssessmentDocument } from '../schemas/risk-assessment.schema';
import { RiskHistory, RiskHistoryDocument } from '../schemas/risk-history.schema';
import { RiskRule, RiskRuleDocument } from '../schemas/risk-rule.schema';
import { RiskThreshold, RiskThresholdDocument } from '../schemas/risk-threshold.schema';

const SEVERITY_BASE_SCORE: Record<IncidentSeverity, number> = {
  [IncidentSeverity.LOW]: 20,
  [IncidentSeverity.MODERATE]: 45,
  [IncidentSeverity.HIGH]: 75,
  [IncidentSeverity.CRITICAL]: 95,
};

@Injectable()
export class RiskService implements OnModuleInit {
  private readonly logger = new Logger(RiskService.name);

  constructor(
    @InjectModel(RiskAssessment.name) private readonly assessmentModel: Model<RiskAssessmentDocument>,
    @InjectModel(RiskRule.name) private readonly ruleModel: Model<RiskRuleDocument>,
    @InjectModel(RiskThreshold.name) private readonly thresholdModel: Model<RiskThresholdDocument>,
    @InjectModel(RiskHistory.name) private readonly historyModel: Model<RiskHistoryDocument>,
    @Optional() private readonly eventBus?: EventBusService,
  ) {}

  async onModuleInit(): Promise<void> {
    try {
      const defaults = [
        { ruleId: 'RULE-SENSOR', name: 'Sensor deviation', weight: 0.4, enabled: true },
        { ruleId: 'RULE-ZONE', name: 'Affected zone', weight: 0.3, enabled: true },
        { ruleId: 'RULE-SEVERITY', name: 'Incident severity', weight: 0.3, enabled: true },
      ];
      for (const r of defaults) {
        await this.ruleModel.updateOne({ ruleId: r.ruleId }, { $setOnInsert: r }, { upsert: true });
      }
    } catch (err) {
      this.logger.warn(`Skipping risk rule seed: ${(err as Error).message}`);
    }
  }

  async assess(dto: AssessRiskDto, actorId?: string): Promise<RiskAssessment> {
    const sensorContribution = Math.round(dto.sensorDeviation * 0.4);
    const zoneContribution = Math.round(dto.zoneRiskWeight * 0.3);
    const severityContribution = Math.round(SEVERITY_BASE_SCORE[dto.severity] * 0.3);

    const riskScore = Math.min(100, sensorContribution + zoneContribution + severityContribution);
    const riskLevel = this.classifyRiskLevel(riskScore);
    const requiresHumanReview = riskScore >= 60;

    const recommendation =
      riskLevel === RiskLevel.CRITICAL
        ? 'Immediate emergency dispatch and operator escalation required.'
        : riskLevel === RiskLevel.HIGH
          ? 'Assign response team and allocate standby resources.'
          : riskLevel === RiskLevel.MODERATE
            ? 'Monitor sensor telemetry and schedule inspection.'
            : 'Log incident and continue automated monitoring.';

    const assessmentId = `RSK-${randomUUID().slice(0, 8).toUpperCase()}`;
    const created = await this.assessmentModel.create({
      assessmentId,
      incidentId: dto.incidentId,
      riskScore,
      riskLevel,
      modelVersion: 'risk-baseline-v1',
      factors: [
        { name: 'Sensor deviation', contribution: sensorContribution },
        { name: 'Affected zone', contribution: zoneContribution },
        { name: 'Incident severity', contribution: severityContribution },
      ],
      requiresHumanReview,
      recommendation,
      assessedBy: actorId,
    });

    await this.historyModel.create({
      incidentId: dto.incidentId,
      assessmentId,
      riskScore,
      riskLevel,
      recordedAt: new Date(),
    });

    await this.eventBus?.publish(EventType.RISK_ASSESSMENT_COMPLETED, {
      assessmentId,
      incidentId: dto.incidentId,
      riskScore,
      riskLevel,
      requiresHumanReview,
    });

    return created;
  }

  async findAll(): Promise<RiskAssessment[]> {
    return this.assessmentModel.find().sort({ createdAt: -1 }).limit(100).lean();
  }

  async findOne(assessmentId: string): Promise<RiskAssessment> {
    const item = await this.assessmentModel.findOne({ assessmentId }).lean();
    if (!item) {
      throw new NotFoundException({ code: 'RISK_ASSESSMENT_NOT_FOUND', message: `Assessment '${assessmentId}' not found.` });
    }
    return item;
  }

  async findByIncident(incidentId: string): Promise<RiskAssessment[]> {
    return this.assessmentModel.find({ incidentId }).sort({ createdAt: -1 }).lean();
  }

  async getHistory(incidentId: string): Promise<RiskHistory[]> {
    return this.historyModel.find({ incidentId }).sort({ recordedAt: -1 }).lean();
  }

  async getRules(): Promise<RiskRule[]> {
    return this.ruleModel.find().lean();
  }

  async updateRule(ruleId: string, dto: UpdateRiskRuleDto): Promise<RiskRule> {
    const updated = await this.ruleModel.findOneAndUpdate({ ruleId }, { $set: dto }, { new: true }).lean();
    if (!updated) {
      throw new NotFoundException({ code: 'RISK_RULE_NOT_FOUND', message: `Rule '${ruleId}' not found.` });
    }
    return updated;
  }

  private classifyRiskLevel(score: number): RiskLevel {
    if (score >= 80) return RiskLevel.CRITICAL;
    if (score >= 60) return RiskLevel.HIGH;
    if (score >= 35) return RiskLevel.MODERATE;
    return RiskLevel.LOW;
  }
}
