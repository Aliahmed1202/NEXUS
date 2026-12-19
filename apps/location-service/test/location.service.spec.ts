import { LocationService } from '../src/domain/services/location.service';

describe('LocationService', () => {
  it('creates GeoJSON Point in [lng, lat] order and exports FeatureCollection', async () => {
    const stored = {
      locationId: 'LOC-1',
      name: 'Sector 1 Hub',
      zoneId: 'ZONE-01',
      coordinates: { type: 'Point', coordinates: [31.2357, 30.0444] },
      riskWeight: 0.4,
    };

    const locationModel = {
      create: jest.fn(async (d) => d),
      find: jest.fn().mockReturnValue({ lean: jest.fn().mockResolvedValue([stored]) }),
    };

    const service = new LocationService(locationModel as never, {} as never, {} as never, {} as never);
    const created = await service.create({
      name: 'Sector 1 Hub',
      zoneId: 'ZONE-01',
      longitude: 31.2357,
      latitude: 30.0444,
      riskWeight: 0.4,
    });
    expect(created.coordinates.coordinates).toEqual([31.2357, 30.0444]);

    const geojson = await service.getGeoJson();
    expect(geojson.type).toBe('FeatureCollection');
    expect(geojson.features).toHaveLength(1);
    expect(geojson.features[0].geometry.coordinates).toEqual([31.2357, 30.0444]);
  });
});
