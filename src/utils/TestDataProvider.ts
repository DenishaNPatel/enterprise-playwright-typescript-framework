export class TestDataProvider<T> {
    constructor(private readonly data: readonly T[]) {
        if (data.length === 0) {
            throw new Error('Test data provider requires at least one dataset record.');
        }
    }

    all(): T[] {
        return [...this.data];
    }

    filter(predicate: (item: T) => boolean): T[] {
        return this.data.filter(predicate);
    }

    find(predicate: (item: T) => boolean): T | undefined {
        return this.data.find(predicate);
    }

    groupBy<K extends string | number>(keySelector: (item: T) => K): Map<K, T[]> {
        const groups = new Map<K, T[]>();

        for (const item of this.data) {
            const key = keySelector(item);
            const group = groups.get(key) ?? [];

            group.push(item);
            groups.set(key, group);
        }

        return groups;
    }

    count(): number {
        return this.data.length;
    }
}
