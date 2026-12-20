import { dashboardGenerator } from '../src/reporting/dashboard/DashboardGenerator';

async function main(): Promise<void> {
    try {
        console.log('Generating automation dashboard...');

        const dashboardPath = await dashboardGenerator.generate();

        console.log('Dashboard generated successfully.');
        console.log(`Dashboard location: ${dashboardPath}`);
    } catch (error) {
        console.error('Dashboard generation failed:', error);
        process.exitCode = 1;
    }
}

void main();
