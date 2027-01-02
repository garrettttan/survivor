
interface CastawayState {
    isActive: boolean;
    tribeId: number | null;   // null: not on a tribe
}

interface AdvantageState {
    name: string;
    holderId: number | null;   // null: played or expired
}

export class GameState {

    private readonly castaways: Map<number, CastawayState>;
    private readonly tribeIds: Set<number>;
    private readonly criedIds: Set<number>;
    private readonly advantages: Map<string, AdvantageState>;

    constructor(castawayIds: number[], tribeIds: number[]) {
        this.castaways = new Map(castawayIds.map(id => [id, { isActive: true, tribeId: null }]));
        this.tribeIds = new Set(tribeIds);
        this.criedIds = new Set();
        this.advantages = new Map();
    }

    /** A separate copy, for trying out events without changing this one. */
    clone(): GameState {
        const copy = new GameState([], [...this.tribeIds]);
        this.castaways.forEach((castaway, id) => copy.castaways.set(id, { ...castaway }));
        this.criedIds.forEach(id => copy.criedIds.add(id));
        this.advantages.forEach((advantage, id) => copy.advantages.set(id, { ...advantage }));
        return copy;
    }

    // Checks

    isActive(castawayId: number): boolean {
        return this.castaways.get(castawayId)?.isActive ?? false;
    }

    activeIds(): number[] {
        const activeIds: number[] = [];
        for (const [id, { isActive }] of this.castaways) {
            if (isActive) {
                activeIds.push(id);
            }
        }
        return activeIds;
    }

    hasTribe(tribeId: number): boolean {
        return this.tribeIds.has(tribeId);
    }

    tribeOf(castawayId: number): number | null {
        return this.getCastaway(castawayId).tribeId;
    }

    /** Only those still in the game. */
    membersOf(tribeId: number): number[] {
        return this.activeIds().filter(id => this.tribeOf(id) === tribeId);
    }

    hasCried(castawayId: number): boolean {
        return this.criedIds.has(castawayId);
    }

    /** Null when nobody holds it, including when it hasn't been found. */
    holderOf(advantageId: string): number | null {
        return this.advantages.get(advantageId)?.holderId ?? null;
    }

    advantageName(advantageId: string): string {
        return this.getAdvantage(advantageId).name;
    }

    /** Every advantage found so far, including those already played or expired. */
    allAdvantages(): (AdvantageState & { id: string })[] {
        return [...this.advantages].map(([id, advantage]) => ({ id, ...advantage }));
    }

    /** Whether a different advantage already has this name, ignoring case. */
    isAdvantageNameTaken(name: string, advantageId: string): boolean {
        return [...this.advantages].some(
            ([id, advantage]) => id !== advantageId && advantage.name.toLowerCase() === name.toLowerCase(),
        );
    }

    // Actions

    startEpisode(): void {
        this.criedIds.clear();
    }

    eliminate(castawayId: number): void {
        this.getCastaway(castawayId).isActive = false;
    }

    moveToTribe(castawayId: number, tribeId: number | null): void {
        this.getCastaway(castawayId).tribeId = tribeId;
    }

    moveAllToTribe(castawayIds: number[], tribeId: number | null): void {
        castawayIds.forEach(castawayId => this.moveToTribe(castawayId, tribeId));
    }

    markCried(castawayId: number): void {
        this.criedIds.add(castawayId);
    }

    addAdvantage(advantageId: string, name: string, holderId: number): void {
        this.advantages.set(advantageId, { name, holderId });
    }

    setAdvantageHolder(advantageId: string, holderId: number | null): void {
        this.getAdvantage(advantageId).holderId = holderId;
    }

    // Private methods

    private getAdvantage(advantageId: string): AdvantageState {
        const advantage = this.advantages.get(advantageId);
        if (!advantage) throw new Error(`Advantage ${advantageId} hasn't been found`);
        return advantage;
    }

    private getCastaway(castawayId: number): CastawayState {
        const castaway = this.castaways.get(castawayId);
        if (!castaway) throw new Error(`Castaway ${castawayId} isn't in this season`);
        return castaway;
    }
}
