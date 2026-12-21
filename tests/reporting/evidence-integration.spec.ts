import { test, expect } from '@playwright/test';

test(
    'should attach evidence for reporter validation',
    {
        annotation: [
            { type: 'requirement', description: 'TO-REPORT-001' },
            { type: 'feature', description: 'Evidence Management' },
            { type: 'priority', description: 'Medium' },
        ],
    },
    async ({}, testInfo) => {
        const evidenceContent = JSON.stringify(
            {
                scenario: 'evidence-integration',
                status: 'passed',
                timestamp: new Date().toISOString(),
            },
            null,
            2,
        );

        const evidencePath = testInfo.outputPath('sample-evidence.json');

        const fs = await import('node:fs/promises');

        await fs.writeFile(evidencePath, evidenceContent, 'utf-8');

        await testInfo.attach('sample-evidence.json', {
            path: evidencePath,
            contentType: 'application/json',
        });

        expect(evidenceContent).toContain('evidence-integration');
    },
);
