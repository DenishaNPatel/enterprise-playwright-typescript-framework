document.addEventListener('DOMContentLoaded', async () => {
    try {
        const response = await fetch('./historical-dashboard-data.json');

        if (!response.ok) {
            throw new Error('Unable to load historical analytics data.');
        }

        const data = await response.json();

        renderHistoricalKpis(data);
        renderPassRateTrend(data.passRateTrend);
        renderFailureTrend(data.failureTrend);
        renderFlakyTrend(data.flakyTestTrend);
        renderDurationTrend(data.executionDurationTrend);

        document.getElementById('historical-generated-at').textContent =
            `Generated: ${new Date(data.generatedAt).toLocaleString()}`;
    } catch (error) {
        console.error('Historical dashboard error:', error);
    }
});

function renderHistoricalKpis(data) {
    const container = document.getElementById('historical-kpi-container');

    const metrics = [
        { label: 'Total Runs', value: data.totalRuns },
        { label: 'Average Pass Rate', value: `${data.averagePassRate.toFixed(2)}%` },
        { label: 'Average Failure Rate', value: `${data.averageFailureRate.toFixed(2)}%` },
        { label: 'Average Flaky Rate', value: `${data.averageFlakyRate.toFixed(2)}%` },
        {
            label: 'Average Execution Duration',
            value: formatDuration(data.averageExecutionDurationMs),
        },
    ];

    container.replaceChildren();

    metrics.forEach((metric) => {
        const card = document.createElement('div');
        card.className = 'kpi-card';

        const label = document.createElement('h3');
        label.textContent = metric.label;

        const value = document.createElement('p');
        value.textContent = String(metric.value);

        card.append(label, value);
        container.appendChild(card);
    });
}

function createTrendChart(canvasId, label, trend, valueKey, suffix = '%') {
    const canvas = document.getElementById(canvasId);

    if (!canvas || typeof Chart === 'undefined') {
        throw new Error(`Chart unavailable: ${canvasId}`);
    }

    const labels = trend.map((item) => new Date(item.executionDate).toLocaleString());

    const values = trend.map((item) => item[valueKey]);

    new Chart(canvas, {
        type: 'line',
        data: {
            labels,
            datasets: [
                {
                    label,
                    data: values,
                    tension: 0.3,
                    fill: false,
                },
            ],
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: true },
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: (value) => `${value}${suffix}`,
                    },
                },
            },
        },
    });
}

function renderPassRateTrend(trend) {
    createTrendChart('historical-pass-chart', 'Pass Rate', trend, 'passRate');
}

function renderFailureTrend(trend) {
    createTrendChart('historical-failure-chart', 'Failure Rate', trend, 'failureRate');
}

function renderFlakyTrend(trend) {
    createTrendChart('historical-flaky-chart', 'Flaky Rate', trend, 'flakyRate');
}

function renderDurationTrend(trend) {
    const canvas = document.getElementById('historical-duration-chart');

    if (!canvas || typeof Chart === 'undefined') {
        throw new Error('Execution duration chart unavailable.');
    }

    new Chart(canvas, {
        type: 'line',
        data: {
            labels: trend.map((item) => new Date(item.executionDate).toLocaleString()),
            datasets: [
                {
                    label: 'Execution Duration (seconds)',
                    data: trend.map((item) => item.durationMs / 1000),
                    tension: 0.3,
                    fill: false,
                },
            ],
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: 'Seconds',
                    },
                },
            },
        },
    });
}

function formatDuration(durationMs) {
    const totalSeconds = Math.round(durationMs / 1000);

    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;

    return `${minutes}m ${seconds}s`;
}
