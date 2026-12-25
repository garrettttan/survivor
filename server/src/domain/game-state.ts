
interface CastawayState {
    isActive: boolean;
    tribeId: number | null;   // null: not on a tribe
}

export class GameState {

    private readonly castaways: Map<number, CastawayState>;
    private readonly tribeIds: Set<number>;

    constructor(castawayIds: number[], tribeIds: number[]) {
        this.castaways = new Map(castawayIds.map(id => [id, { isActive: true, tribeId: null }]));
        this.tribeIds = new Set(tribeIds);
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

    // Actions

    eliminate(castawayId: number): void {
        this.getCastaway(castawayId).isActive = false;
    }

    moveToTribe(castawayId: number, tribeId: number | null): void {
        this.getCastaway(castawayId).tribeId = tribeId;
    }

    // Private methods

    private getCastaway(castawayId: number): CastawayState {
        const castaway = this.castaways.get(castawayId);
        if (!castaway) throw new Error(`Castaway ${castawayId} isn't in this season`);
        return castaway;
    }
}
