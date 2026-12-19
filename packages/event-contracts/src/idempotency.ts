export class IdempotencyStore {
  private readonly seen = new Set<string>();
  private readonly order: string[] = [];

  constructor(private readonly maxEntries = 10000) {}

  has(eventId: string): boolean {
    return this.seen.has(eventId);
  }

  mark(eventId: string): void {
    if (this.seen.has(eventId)) return;
    this.seen.add(eventId);
    this.order.push(eventId);
    if (this.order.length > this.maxEntries) {
      const oldest = this.order.shift();
      if (oldest) this.seen.delete(oldest);
    }
  }

  size(): number {
    return this.seen.size;
  }
}
