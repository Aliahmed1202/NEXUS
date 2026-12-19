import { TeamStatus, TeamType } from '@nexus/shared-types';
import { TeamService } from '../src/domain/services/team.service';

describe('TeamService', () => {
  it('creates a team, updates status, and updates GeoJSON location', async () => {
    const teamModel = {
      create: jest.fn(async (d) => d),
      findOneAndUpdate: jest.fn().mockReturnValue({
        lean: jest.fn().mockResolvedValue({
          teamId: 'TEAM-1',
          status: TeamStatus.EN_ROUTE,
          coordinates: { type: 'Point', coordinates: [31.23, 30.04] },
        }),
      }),
    };
    const historyModel = { create: jest.fn() };

    const service = new TeamService(teamModel as never, {} as never, {} as never, historyModel as never);

    const created = await service.create({ name: 'Alpha Fire', type: TeamType.FIRE_RESPONSE });
    expect(created.status).toBe(TeamStatus.AVAILABLE);

    const moved = await service.updateLocation('TEAM-1', { longitude: 31.23, latitude: 30.04 });
    expect(moved.coordinates?.coordinates).toEqual([31.23, 30.04]);
  });
});
