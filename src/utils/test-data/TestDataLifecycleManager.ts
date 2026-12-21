export type CleanupAction = () => void | Promise<void>;

export class TestDataLifecycleManager {
    private readonly cleanupActions: CleanupAction[] = [];
    private cleaned = false;

    registerCleanup(action: CleanupAction): void {
        if (this.cleaned) {
            throw new Error('Cannot register cleanup after lifecycle cleanup has started.');
        }

        this.cleanupActions.push(action);
    }

    get registeredCleanupCount(): number {
        return this.cleanupActions.length;
    }

    async cleanup(): Promise<void> {
        if (this.cleaned) {
            return;
        }

        this.cleaned = true;

        const errors: Error[] = [];

        for (const action of this.cleanupActions.reverse()) {
            try {
                await action();
            } catch (error) {
                errors.push(error instanceof Error ? error : new Error(String(error)));
            }
        }

        this.cleanupActions.length = 0;

        if (errors.length > 0) {
            throw new AggregateError(errors, 'One or more test-data cleanup actions failed.');
        }
    }
}
