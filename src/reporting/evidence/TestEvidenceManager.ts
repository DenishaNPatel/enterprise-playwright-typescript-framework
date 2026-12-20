import { access, stat } from 'node:fs/promises';
import path from 'node:path';

import type {
    EvidenceStatus,
    EvidenceType,
    TestAttachmentDetails,
    TestEvidence,
    TestEvidenceSummary,
} from '../types/ReportTypes';

export interface EvidenceContext {
    testId: string;
    testTitle: string;
    project: string;
    retry: number;
}

export class TestEvidenceManager {
    /**
     * Convert Playwright attachments into structured evidence records.
     */
    async collectEvidence(
        context: EvidenceContext,
        attachments: TestAttachmentDetails[],
    ): Promise<TestEvidence[]> {
        const evidenceRecords: TestEvidence[] = [];

        for (const attachment of attachments) {
            const type = this.classifyEvidence(attachment.name, attachment.contentType);

            const filePath = attachment.path ? path.resolve(attachment.path) : undefined;

            const metadata = await this.getFileMetadata(filePath);

            const evidence: TestEvidence = {
                evidenceId: this.generateEvidenceId(context, attachment.name),
                testId: context.testId,
                testTitle: context.testTitle,
                project: context.project,
                type,
                name: attachment.name,
                contentType: attachment.contentType,
                filePath,
                sizeBytes: metadata.sizeBytes,
                status: metadata.status,
                capturedAt: new Date().toISOString(),
            };

            evidenceRecords.push(evidence);
        }

        return evidenceRecords;
    }

    /**
     * Classify evidence using its content type and filename.
     */
    private classifyEvidence(name: string, contentType: string): EvidenceType {
        const normalizedName = name.toLowerCase();
        const normalizedContentType = contentType.toLowerCase();

        if (
            normalizedContentType.startsWith('image/') ||
            /\.(png|jpe?g|webp)$/i.test(normalizedName)
        ) {
            return 'screenshot';
        }

        if (
            normalizedContentType.startsWith('video/') ||
            /\.(mp4|webm|mov)$/i.test(normalizedName)
        ) {
            return 'video';
        }

        if (
            normalizedName.includes('trace') ||
            normalizedContentType.includes('zip') ||
            /\.zip$/i.test(normalizedName)
        ) {
            return 'trace';
        }

        if (normalizedContentType.length > 0 || normalizedName.length > 0) {
            return 'attachment';
        }

        return 'other';
    }

    /**
     * Check file availability and retrieve its size.
     */
    private async getFileMetadata(filePath?: string): Promise<{
        status: EvidenceStatus;
        sizeBytes?: number;
    }> {
        if (!filePath) {
            return {
                status: 'unavailable',
            };
        }

        try {
            await access(filePath);

            const fileStats = await stat(filePath);

            if (!fileStats.isFile()) {
                return {
                    status: 'unavailable',
                };
            }

            return {
                status: 'available',
                sizeBytes: fileStats.size,
            };
        } catch {
            return {
                status: 'missing',
            };
        }
    }

    /**
     * Generate an evidence identifier.
     *
     * Including retry prevents evidence from different attempts
     * from sharing the same identifier.
     */
    private generateEvidenceId(context: EvidenceContext, attachmentName: string): string {
        const safeName = attachmentName.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 40);

        return [context.project, context.testId, `retry-${context.retry}`, safeName].join('-');
    }

    /**
     * Generate report-level evidence statistics.
     */
    generateSummary(evidence: TestEvidence[]): TestEvidenceSummary {
        const summary: TestEvidenceSummary = {
            totalEvidence: evidence.length,
            screenshots: 0,
            videos: 0,
            traces: 0,
            attachments: 0,
            other: 0,
            available: 0,
            missing: 0,
            unavailable: 0,
        };

        for (const item of evidence) {
            switch (item.type) {
                case 'screenshot':
                    summary.screenshots++;
                    break;

                case 'video':
                    summary.videos++;
                    break;

                case 'trace':
                    summary.traces++;
                    break;

                case 'attachment':
                    summary.attachments++;
                    break;

                case 'other':
                    summary.other++;
                    break;
            }

            switch (item.status) {
                case 'available':
                    summary.available++;
                    break;

                case 'missing':
                    summary.missing++;
                    break;

                case 'unavailable':
                    summary.unavailable++;
                    break;
            }
        }

        return summary;
    }
}

export const testEvidenceManager = new TestEvidenceManager();
