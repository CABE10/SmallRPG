type BlinkState = {
  closed: boolean;
  timer: ReturnType<typeof setTimeout>;
};

export class BlinkAnimation {
  private readonly states = new Map<string, BlinkState>();

  constructor(
    private readonly onChange: () => void,
    private readonly random: () => number = Math.random,
  ) {}

  sync(playerIds: readonly string[]): void {
    const active = new Set(playerIds);
    for (const [id, state] of this.states) {
      if (!active.has(id)) {
        clearTimeout(state.timer);
        this.states.delete(id);
      }
    }
    for (const id of active) {
      if (!this.states.has(id)) {
        this.states.set(id, {
          closed: false,
          timer: setTimeout(() => this.closeEyes(id), this.nextDelay()),
        });
      }
    }
  }

  isBlinking(id: string): boolean {
    return this.states.get(id)?.closed ?? false;
  }

  clear(): void {
    for (const state of this.states.values()) clearTimeout(state.timer);
    this.states.clear();
  }

  private closeEyes(id: string): void {
    const state = this.states.get(id);
    if (!state) return;
    state.closed = true;
    this.onChange();
    state.timer = setTimeout(() => {
      state.closed = false;
      this.onChange();
      state.timer = setTimeout(() => this.closeEyes(id), this.nextDelay());
    }, 120);
  }

  private nextDelay(): number {
    return 3000 + Math.floor(this.random() * 2001);
  }
}
