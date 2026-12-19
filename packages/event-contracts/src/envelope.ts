import { randomUUID } from 'crypto';

export interface DomainEventEnvelope<TPayload = Record<string, unknown>> {
  eventId: string;
  eventType: string;
  eventVersion: number;
  source: string;
  timestamp: string;
  correlationId: string;
  payload: TPayload;
}

export function createEventEnvelope<TPayload>(
  eventType: string,
  source: string,
  payload: TPayload,
  correlationId: string = randomUUID(),
  eventVersion = 1,
): DomainEventEnvelope<TPayload> {
  return {
    eventId: randomUUID(),
    eventType,
    eventVersion,
    source,
    timestamp: new Date().toISOString(),
    correlationId,
    payload,
  };
}
