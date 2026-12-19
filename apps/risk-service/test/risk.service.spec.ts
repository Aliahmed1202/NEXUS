import { IncidentSeverity, RiskLevel } from '@nexus/shared-types';
import { RiskService } from '../src/domain/services/risk.service';

describe('RiskService', () => {
  it('computes weighted explainable risk score and requiresHumanReview for CRITICAL incidents', async () => {
    const assessmentModel = { create: jest.fn(async (doc) => doc) };
    const ruleModel = { updateOne: jest.fn(), find: jest.fn() };
    const thresholdModel = {};
    const historyModel = { create: jest.fn() };

    const service = new RiskService(
      assessmentModel as never,
      ruleModel as never,
      thresholdModel as never,
      historyModel as never,
    );

    const res = await service.assess({
      incidentId: 'INC-1',
      severity: IncidentSeverity.CRITICAL,
      sensorDeviation: 90,
      zoneRiskWeight: 80,
    });

    // 90*0.4 (36) + 80*0.3 (24) + 95*0.3 (29) = 89
    expect(res.riskScore).toBe(89);
    expect(res.riskLevel).toBe(RiskLevel.CRITICAL);
    expect(res.requiresHumanReview).toBe(true);
    expect(res.factors).toHaveLength(3);
    expect(historyModel.create).toHaveBeenCalled();
  });

  it('classifies low-severity low-deviation incidents as LOW without human review', async () => {
    const assessmentModel = { create: jest.fn(async (doc) => doc) };
    const service = new RiskService(
      assessmentModel as never,
      {} as never,
      {} as never,
      { create: jest.fn() } as never,
    );

    const res = await service.assess({
      incidentId: 'INC-2',
      severity: IncidentSeverity.LOW,
      sensorDeviation: 10,
      zoneRiskWeight: 20,
    });

    expect(res.riskLevel).toBe(RiskLevel.LOW);
    expect(res.requiresHumanReview).toBe(false);
  });
});
