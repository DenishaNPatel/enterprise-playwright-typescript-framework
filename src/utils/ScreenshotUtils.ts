
import fs from 'node:fs/promises';
import path from 'node:path';

import {
    Page,
    TestInfo,
} from '@playwright/test';

export class ScreenshotUtils {

    /**
     * Capture a screenshot and attach it to the current test report.
     */
    static async capture(
        page: Page,
        testInfo: TestInfo,
        name = 'screenshot',
        fullPage = true
    ): Promise<string> {

        const safeName = name
            .replace(/[^a-zA-Z0-9_-]/g, '_')
            .slice(0, 80);

        const screenshotDirectory = testInfo.outputPath('screenshots');

        await fs.mkdir(screenshotDirectory, {
            recursive: true,
        });

        const screenshotPath = path.join(
            screenshotDirectory,
            `${safeName}.png`
        );

        await page.screenshot({
            path: screenshotPath,
            fullPage,
            animations: 'disabled',
        });

        await testInfo.attach(safeName, {
            path: screenshotPath,
            contentType: 'image/png',
        });

        return screenshotPath;
    }
}
