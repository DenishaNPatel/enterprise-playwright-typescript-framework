import { test, expect } from '@playwright/test';
import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

import { TestEvidenceManager } from '../../src/reporting/evidence/TestEvidenceManager';

test.describe(
    'TestEvidenceManager',
    {
        annotation: [
            { type: 'requirement', description: 'TO-REPORT-002' },
            { type: 'feature', description: 'Evidence Management' },
            { type: 'priority', description: 'Medium' },
        ],
    },
    () => {
        let manager: TestEvidenceManager;
        let tempDirectory: string;

        const context = {
            testId: 'test-001',
            testTitle: 'Login should work',
            project: 'chromium',
            retry: 0,
        };

        test.beforeEach(async () => {
            manager = new TestEvidenceManager();
            tempDirectory = await mkdtemp(path.join(os.tmpdir(), 'evidence-test-'));
        });

        test.afterEach(async () => {
            await rm(tempDirectory, {
                recursive: true,
                force: true,
            });
        });

        test('should classify screenshot evidence', async () => {
            const filePath = path.join(tempDirectory, 'screenshot.png');
            await writeFile(filePath, 'fake-image-content');

            const evidence = await manager.collectEvidence(context, [
                {
                    name: 'screenshot.png',
                    contentType: 'image/png',
                    path: filePath,
                },
            ]);

            expect(evidence[0].type).toBe('screenshot');
            expect(evidence[0].status).toBe('available');
        });

        test('should classify video evidence', async () => {
            const evidence = await manager.collectEvidence(context, [
                {
                    name: 'recording.webm',
                    contentType: 'video/webm',
                },
            ]);

            expect(evidence[0].type).toBe('video');
        });

        test('should classify trace evidence', async () => {
            const evidence = await manager.collectEvidence(context, [
                {
                    name: 'trace.zip',
                    contentType: 'application/zip',
                },
            ]);

            expect(evidence[0].type).toBe('trace');
        });

        test('should classify generic attachments', async () => {
            const evidence = await manager.collectEvidence(context, [
                {
                    name: 'response.json',
                    contentType: 'application/json',
                },
            ]);

            expect(evidence[0].type).toBe('attachment');
        });

        test('should classify evidence with no name or content type as other', async () => {
            const evidence = await manager.collectEvidence(context, [
                {
                    name: '',
                    contentType: '',
                },
            ]);

            expect(evidence[0].type).toBe('other');
        });

        test('should identify missing evidence files', async () => {
            const evidence = await manager.collectEvidence(context, [
                {
                    name: 'missing.png',
                    contentType: 'image/png',
                    path: path.join(tempDirectory, 'missing.png'),
                },
            ]);

            expect(evidence[0].status).toBe('missing');
            expect(evidence[0].sizeBytes).toBeUndefined();
        });

        test('should mark evidence without a file path as unavailable', async () => {
            const evidence = await manager.collectEvidence(context, [
                {
                    name: 'screenshot.png',
                    contentType: 'image/png',
                },
            ]);

            expect(evidence[0].status).toBe('unavailable');
        });

        test('should capture file size in bytes', async () => {
            const filePath = path.join(tempDirectory, 'evidence.txt');
            const content = 'Playwright evidence';

            await writeFile(filePath, content);

            const evidence = await manager.collectEvidence(context, [
                {
                    name: 'evidence.txt',
                    contentType: 'text/plain',
                    path: filePath,
                },
            ]);

            expect(evidence[0].sizeBytes).toBe(Buffer.byteLength(content));
            expect(evidence[0].status).toBe('available');
        });

        test('should generate retry-specific evidence IDs', async () => {
            const attachment = [
                {
                    name: 'screenshot.png',
                    contentType: 'image/png',
                },
            ];

            const firstAttempt = await manager.collectEvidence(
                { ...context, retry: 0 },
                attachment,
            );

            const retryAttempt = await manager.collectEvidence(
                { ...context, retry: 1 },
                attachment,
            );

            expect(firstAttempt[0].evidenceId).not.toBe(retryAttempt[0].evidenceId);
        });

        test('should preserve test metadata', async () => {
            const evidence = await manager.collectEvidence(context, [
                {
                    name: 'screenshot.png',
                    contentType: 'image/png',
                },
            ]);

            expect(evidence[0]).toMatchObject({
                testId: context.testId,
                testTitle: context.testTitle,
                project: context.project,
                name: 'screenshot.png',
                contentType: 'image/png',
            });

            expect(Number.isNaN(Date.parse(evidence[0].capturedAt))).toBe(false);
        });

        test('should generate an accurate evidence summary', () => {
            const evidence = [
                {
                    evidenceId: '1',
                    testId: 'test-001',
                    testTitle: 'Login',
                    project: 'chromium',
                    type: 'screenshot' as const,
                    name: 'screenshot.png',
                    contentType: 'image/png',
                    status: 'available' as const,
                    capturedAt: new Date().toISOString(),
                },
                {
                    evidenceId: '2',
                    testId: 'test-001',
                    testTitle: 'Login',
                    project: 'chromium',
                    type: 'video' as const,
                    name: 'recording.webm',
                    contentType: 'video/webm',
                    status: 'missing' as const,
                    capturedAt: new Date().toISOString(),
                },
                {
                    evidenceId: '3',
                    testId: 'test-001',
                    testTitle: 'Login',
                    project: 'chromium',
                    type: 'trace' as const,
                    name: 'trace.zip',
                    contentType: 'application/zip',
                    status: 'available' as const,
                    capturedAt: new Date().toISOString(),
                },
                {
                    evidenceId: '4',
                    testId: 'test-001',
                    testTitle: 'Login',
                    project: 'chromium',
                    type: 'attachment' as const,
                    name: 'response.json',
                    contentType: 'application/json',
                    status: 'unavailable' as const,
                    capturedAt: new Date().toISOString(),
                },
                {
                    evidenceId: '5',
                    testId: 'test-001',
                    testTitle: 'Login',
                    project: 'chromium',
                    type: 'other' as const,
                    name: '',
                    contentType: '',
                    status: 'available' as const,
                    capturedAt: new Date().toISOString(),
                },
            ];

            const summary = manager.generateSummary(evidence);

            expect(summary).toEqual({
                totalEvidence: 5,
                screenshots: 1,
                videos: 1,
                traces: 1,
                attachments: 1,
                other: 1,
                available: 3,
                missing: 1,
                unavailable: 1,
            });
        });

        test('should generate an empty summary when no evidence exists', () => {
            expect(manager.generateSummary([])).toEqual({
                totalEvidence: 0,
                screenshots: 0,
                videos: 0,
                traces: 0,
                attachments: 0,
                other: 0,
                available: 0,
                missing: 0,
                unavailable: 0,
            });
        });
    },
);
