import { RouteService } from '../src/domain/services/route.service';

describe('RouteService', () => {
  it('calculates deterministic Haversine distance, ETA, and alternative routes', async () => {
    const routeModel = { create: jest.fn(async (d) => d) };
    const restrictionModel = { countDocuments: jest.fn().mockResolvedValue(1) };
    const historyModel = { create: jest.fn() };

    const service = new RouteService(
      routeModel as never,
      {} as never,
      restrictionModel as never,
      historyModel as never,
    );

    const res = await service.calculateAlternatives({
      origin: [31.2357, 30.0444],
      destination: [31.2857, 30.0944],
    });

    expect(res.primary.distanceKm).toBeGreaterThan(0);
    expect(res.primary.routingMode).toBe('SIMULATED_DETERMINISTIC');
    expect(res.alternatives).toHaveLength(1);
    expect(res.alternatives[0].geometry.coordinates).toHaveLength(3);
  });
});
