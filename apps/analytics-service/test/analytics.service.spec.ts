import { AnalyticsService } from '../src/domain/services/analytics.service';

describe('AnalyticsService', () => {
  it('computes overview KPIs and generates operational reports', async () => {
    const eventModel = { countDocuments: jest.fn().mockResolvedValue(42) };
    const dailyModel = {
      findOne: jest.fn().mockReturnValue({
        sort: jest.fn().mockReturnValue({
          lean: jest.fn().mockResolvedValue({
            incidentCount: 5,
            resolvedCount: 3,
            anomalyCount: 2,
            avgResponseTimeMinutes: 6.5,
          }),
        }),
      }),
    };
    const reportModel = { create: jest.fn(async (d) => d) };

    const service = new AnalyticsService(
      eventModel as never,
      dailyModel as never,
      {} as never,
      {} as never,
      {} as never,
      {} as never,
      reportModel as never,
    );

    const overview = await service.getOverview();
    expect(overview.totalEventsProcessed).toBe(42);
    expect(overview.activeIncidents).toBe(5);

    const report = await service.generateReport({ reportType: 'DAILY_OPERATIONAL' }, 'analyst-1');
    expect(report.reportType).toBe('DAILY_OPERATIONAL');
    expect(report.summaryData).toBeDefined();
  });
});
