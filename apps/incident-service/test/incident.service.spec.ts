import { IncidentSeverity, IncidentStatus, IncidentType } from '@nexus/shared-types';
import { IncidentService } from '../src/domain/services/incident.service';

describe('IncidentService', () => {
  let service: IncidentService;
  let incidentModel: Record<string, jest.Mock>;
  let timelineModel: Record<string, jest.Mock>;
  let noteModel: Record<string, jest.Mock>;

  beforeEach(() => {
    incidentModel = {
      findOne: jest.fn(),
      create: jest.fn(),
      find: jest.fn(),
      countDocuments: jest.fn(),
      findOneAndUpdate: jest.fn(),
    };
    timelineModel = { create: jest.fn(), find: jest.fn() };
    noteModel = { create: jest.fn() };

    service = new IncidentService(
      incidentModel as never,
      timelineModel as never,
      noteModel as never,
    );
  });

  it('creates an incident and records timeline entry', async () => {
    incidentModel.findOne.mockReturnValue({ lean: jest.fn().mockResolvedValue(null) });
    incidentModel.create.mockResolvedValue({
      incidentId: 'INC-12345678',
      title: 'Fire in Sector 1',
      type: IncidentType.FIRE,
      severity: IncidentSeverity.HIGH,
      status: IncidentStatus.REPORTED,
      version: 1,
    });

    const result = await service.create(
      {
        title: 'Fire in Sector 1',
        description: 'Smoke detected by sensor',
        type: IncidentType.FIRE,
        severity: IncidentSeverity.HIGH,
      },
      'user-1',
    );

    expect(result.possibleDuplicate).toBe(false);
    expect(result.incident.version).toBe(1);
    expect(timelineModel.create).toHaveBeenCalled();
  });

  it('returns immediately from long-poll when version is newer than sinceVersion', async () => {
    incidentModel.findOne.mockReturnValue({
      lean: jest.fn().mockResolvedValue({
        incidentId: 'INC-12345678',
        version: 3,
        status: IncidentStatus.VERIFIED,
      }),
    });

    const res = await service.waitForUpdates('INC-12345678', 2, 1000);
    expect(res.updated).toBe(true);
    expect(res.timedOut).toBe(false);
    expect(res.incident.version).toBe(3);
  });

  it('times out long-poll when no newer version arrives', async () => {
    incidentModel.findOne.mockReturnValue({
      lean: jest.fn().mockResolvedValue({
        incidentId: 'INC-12345678',
        version: 1,
        status: IncidentStatus.REPORTED,
      }),
    });

    const res = await service.waitForUpdates('INC-12345678', 1, 50);
    expect(res.updated).toBe(false);
    expect(res.timedOut).toBe(true);
  });
});
