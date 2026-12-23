import { execFileSync } from 'node:child_process';

export class ChangeDetector {
    private executeGit(args: string[]): string {
        return execFileSync('git', args, {
            encoding: 'utf-8',
            stdio: ['ignore', 'pipe', 'pipe'],
            windowsHide: true,
        }).trim();
    }

    detectChanges(baseRef: string, headRef: string): string[] {
        if (!baseRef?.trim() || !headRef?.trim()) {
            throw new Error('Both baseRef and headRef are required.');
        }

        this.executeGit(['merge-base', baseRef, headRef]);

        const output = this.executeGit([
            'diff',
            '--name-only',
            '--diff-filter=ACMR',
            `${baseRef}...${headRef}`,
        ]);

        if (!output) {
            return [];
        }

        return [
            ...new Set(
                output
                    .split(/\r?\n/)
                    .map((file) => file.trim().replace(/\\/g, '/'))
                    .filter(Boolean),
            ),
        ].sort();
    }
}
