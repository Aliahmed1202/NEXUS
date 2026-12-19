import { Injectable, NotFoundException, Optional } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { EventType } from '@nexus/event-contracts';
import { TeamStatus } from '@nexus/shared-types';
import { randomUUID } from 'crypto';
import { Model } from 'mongoose';
import { EventBusService } from '../../events/event-bus.service';
import { CreateTeamDto, UpdateTeamDto, UpdateTeamLocationDto } from '../dto/team.dto';
import { ResponseTeam, ResponseTeamDocument } from '../schemas/response-team.schema';
import { TeamMember, TeamMemberDocument } from '../schemas/team-member.schema';
import { TeamShift, TeamShiftDocument } from '../schemas/team-shift.schema';
import { TeamStatusHistory, TeamStatusHistoryDocument } from '../schemas/team-status-history.schema';

@Injectable()
export class TeamService {
  constructor(
    @InjectModel(ResponseTeam.name) private readonly teamModel: Model<ResponseTeamDocument>,
    @InjectModel(TeamMember.name) private readonly memberModel: Model<TeamMemberDocument>,
    @InjectModel(TeamShift.name) private readonly shiftModel: Model<TeamShiftDocument>,
    @InjectModel(TeamStatusHistory.name) private readonly historyModel: Model<TeamStatusHistoryDocument>,
    @Optional() private readonly eventBus?: EventBusService,
  ) {}

  async create(dto: CreateTeamDto): Promise<ResponseTeam> {
    const teamId = `TEAM-${randomUUID().slice(0, 8).toUpperCase()}`;
    const created = await this.teamModel.create({
      teamId,
      name: dto.name.trim(),
      type: dto.type,
      status: TeamStatus.AVAILABLE,
      capabilities: dto.capabilities ?? [],
      zoneId: dto.zoneId,
    });
    await this.historyModel.create({ teamId, status: TeamStatus.AVAILABLE });
    return created;
  }

  async findAll(): Promise<ResponseTeam[]> {
    return this.teamModel.find().sort({ createdAt: -1 }).lean();
  }

  async findAvailable(): Promise<ResponseTeam[]> {
    return this.teamModel.find({ status: TeamStatus.AVAILABLE }).lean();
  }

  async findOne(teamId: string): Promise<ResponseTeam> {
    const team = await this.teamModel.findOne({ teamId }).lean();
    if (!team) {
      throw new NotFoundException({ code: 'TEAM_NOT_FOUND', message: `Team '${teamId}' not found.` });
    }
    return team;
  }

  async update(teamId: string, dto: UpdateTeamDto): Promise<ResponseTeam> {
    const updated = await this.teamModel.findOneAndUpdate({ teamId }, { $set: dto }, { new: true }).lean();
    if (!updated) {
      throw new NotFoundException({ code: 'TEAM_NOT_FOUND', message: `Team '${teamId}' not found.` });
    }
    return updated;
  }

  async updateStatus(teamId: string, status: TeamStatus): Promise<ResponseTeam> {
    const updated = await this.teamModel.findOneAndUpdate({ teamId }, { $set: { status } }, { new: true }).lean();
    if (!updated) {
      throw new NotFoundException({ code: 'TEAM_NOT_FOUND', message: `Team '${teamId}' not found.` });
    }
    await this.historyModel.create({ teamId, status });
    await this.eventBus?.publish(EventType.TEAM_AVAILABILITY_CHANGED, { teamId, status });
    return updated;
  }

  async updateLocation(teamId: string, dto: UpdateTeamLocationDto): Promise<ResponseTeam> {
    const updated = await this.teamModel.findOneAndUpdate(
      { teamId },
      { $set: { coordinates: { type: 'Point', coordinates: [dto.longitude, dto.latitude] } } },
      { new: true },
    ).lean();
    if (!updated) {
      throw new NotFoundException({ code: 'TEAM_NOT_FOUND', message: `Team '${teamId}' not found.` });
    }
    await this.eventBus?.publish(EventType.TEAM_LOCATION_UPDATED, {
      teamId,
      coordinates: [dto.longitude, dto.latitude],
    });
    return updated;
  }

  async getHistory(teamId: string): Promise<TeamStatusHistory[]> {
    await this.findOne(teamId);
    return this.historyModel.find({ teamId }).sort({ recordedAt: -1 }).limit(50).lean();
  }
}
