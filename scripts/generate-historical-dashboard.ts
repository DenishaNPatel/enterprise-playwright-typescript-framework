import { historicalDashboardGenerator } from '../src/reporting/dashboard/HistoricalDashboardGenerator';

async function main(): Promise<void> {
    try {
        console.log('Generating historical analytics dashboard...');

        const dashboardPath = await historicalDashboardGenerator.generate();

        console.log('Historical dashboard generated successfully.');
        console.log(`Dashboard location: ${dashboardPath}`);
    } catch (error) {
        console.error('Historical dashboard generation failed:', error);
        process.exitCode = 1;
    }
}

void main();
