import { createEventEnvelope, EventType, IdempotencyStore } from '@nexus/event-contracts';

describe('Event Contracts & Idempotency Integration', () => {
  it('creates valid domain event envelopes and deduplicates repeated eventIds', () => {
    const store = new IdempotencyStore(3);
    const envelope = createEventEnvelope(
      EventType.INCIDENT_CREATED,
      'incident-service',
      { incidentId: 'INC-100' },
      'corr-100',
    );

    expect(envelope.eventVersion).toBe(1);
    expect(envelope.correlationId).toBe('corr-100');
    expect(store.has(envelope.eventId)).toBe(false);

    store.mark(envelope.eventId);
    expect(store.has(envelope.eventId)).toBe(true);

    // Bounded eviction check
    store.mark('e2');
    store.mark('e3');
    store.mark('e4');
    expect(store.size()).toBe(3);
    expect(store.has(envelope.eventId)).toBe(false);
  });
});
