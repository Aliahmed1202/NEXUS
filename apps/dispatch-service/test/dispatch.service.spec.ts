import { DispatchStatus, IncidentSeverity } from '@nexus/shared-types';
import { DispatchService } from '../src/domain/services/dispatch.service';

describe('DispatchService', () => {
  it('assigns team and computes response duration when ON_SITE', async () => {
    const doc: {
      dispatchId: string;
      incidentId: string;
      priority: IncidentSeverity;
      status: DispatchStatus;
      assignedTeamId?: string;
      version: number;
      createdAt: Date;
      save: jest.Mock;
    } = {
      dispatchId: 'DSP-1',
      incidentId: 'INC-1',
      priority: IncidentSeverity.HIGH,
      status: DispatchStatus.PENDING,
      version: 1,
      createdAt: new Date(Date.now() - 120000),
      save: jest.fn().mockImplementation(function (this: unknown) { return Promise.resolve(this); }),
    };

    const dispatchModel = {
      create: jest.fn().mockResolvedValue(doc),
      findOne: jest.fn().mockResolvedValue(doc),
    };
    const assignmentModel = { create: jest.fn() };
    const historyModel = { create: jest.fn() };

    const service = new DispatchService(
      dispatchModel as never,
      assignmentModel as never,
      historyModel as never,
    );

    await service.assignTeam('DSP-1', { teamId: 'TEAM-01' }, 'op-1');
    expect(doc.status).toBe(DispatchStatus.ASSIGNED);
    expect(doc.assignedTeamId).toBe('TEAM-01');

    const onSite = await service.updateStatus('DSP-1', { status: DispatchStatus.ON_SITE }, 'lead-1');
    expect(onSite.responseDurationSeconds).toBeGreaterThanOrEqual(119);
  });
});
