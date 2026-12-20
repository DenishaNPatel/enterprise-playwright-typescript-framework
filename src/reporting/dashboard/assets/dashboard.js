/* =========================================
   1. Dashboard Initialization
========================================= */

let dashboardData = null;
const dashboardCharts = {};

document.addEventListener('DOMContentLoaded', async () => {
    try {
        dashboardData = await loadDashboardData();

        renderExecutionMetadata(dashboardData);
        renderKpis(dashboardData);
        renderStatusChart(dashboardData);
        renderProjectChart(dashboardData);
        renderFailureChart(dashboardData);
        renderEvidenceChart(dashboardData);
        renderSlowestTests(dashboardData);
        renderFailureCategories(dashboardData);
        renderEvidenceSummary(dashboardData);
    } catch (error) {
        console.error('Dashboard initialization failed:', error);
        showDashboardError(error.message);
    }
});

/* =========================================
   2. Load Dashboard Data
========================================= */

async function loadDashboardData() {
    const response = await fetch('./dashboard-data.json');

    if (!response.ok) {
        throw new Error(`Unable to load dashboard data: ${response.status}`);
    }

    return await response.json();
}

/* =========================================
   3. Execution Metadata
========================================= */

function renderExecutionMetadata(data) {
    setText('framework-name', data.framework);
    setText('report-version', data.reportVersion);
    setText('start-time', formatDate(data.startTime));
    setText('end-time', formatDate(data.endTime));

    setText('execution-duration', formatDuration(data.durationMs));

    setText('generated-at', `Generated: ${formatDate(data.generatedAt)}`);

    setText('footer-report-version', `Report Version: ${data.reportVersion}`);

    const statusElement = document.getElementById('overall-status');

    if (statusElement) {
        statusElement.textContent = data.overallStatus;

        statusElement.className = 'status-badge';

        if (data.overallStatus === 'passed') {
            statusElement.classList.add('passed');
        } else if (data.overallStatus === 'failed' || data.overallStatus === 'timedout') {
            statusElement.classList.add('failed');
        }
    }
}

/* =========================================
   4. KPI Cards
========================================= */

function renderKpis(data) {
    const container = document.getElementById('kpi-container');

    if (!container) return;

    container.innerHTML = '';

    const kpiStyles = {
        'Total Tests': '',
        Passed: 'success',
        Failed: 'danger',
        Skipped: 'warning',
        Flaky: 'purple',
        'Pass Rate': 'success',
        'Failure Rate': 'danger',
        'Total Retries': 'warning',
    };

    data.kpis.forEach((kpi) => {
        const card = document.createElement('div');
        card.className = `kpi-card ${kpiStyles[kpi.label] ?? ''}`;

        const label = document.createElement('div');
        label.className = 'kpi-label';
        label.textContent = kpi.label;

        const value = document.createElement('div');
        value.className = 'kpi-value';

        value.textContent =
            kpi.percentage !== undefined
                ? `${Number(kpi.percentage).toFixed(2)}%`
                : String(kpi.value);

        card.append(label, value);

        if (kpi.percentage !== undefined) {
            const percentage = document.createElement('div');
            percentage.className = 'kpi-percentage';
            percentage.textContent = 'Execution percentage';

            card.appendChild(percentage);
        }

        container.appendChild(card);
    });
}

/* =========================================
   5. Test Status Doughnut Chart
========================================= */

function renderStatusChart(data) {
    const canvas = document.getElementById('status-chart');

    if (!canvas) return;

    dashboardCharts.status = new Chart(canvas, {
        type: 'doughnut',

        data: {
            labels: data.statusDistribution.labels,

            datasets: [
                {
                    data: data.statusDistribution.values,

                    backgroundColor: ['#16a34a', '#dc2626', '#d97706', '#7c3aed', '#64748b'],

                    borderWidth: 2,
                    borderColor: '#ffffff',
                },
            ],
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            plugins: {
                legend: {
                    position: 'bottom',
                },
            },
        },
    });
}

/* =========================================
   6. Project Execution Bar Chart
========================================= */

function renderProjectChart(data) {
    const canvas = document.getElementById('project-chart');

    if (!canvas) return;

    dashboardCharts.project = new Chart(canvas, {
        type: 'bar',

        data: {
            labels: data.projectMetrics.map((project) => project.project),

            datasets: [
                {
                    label: 'Passed',
                    data: data.projectMetrics.map((project) => project.passed),
                    backgroundColor: '#16a34a',
                },
                {
                    label: 'Failed',
                    data: data.projectMetrics.map((project) => project.failed),
                    backgroundColor: '#dc2626',
                },
                {
                    label: 'Skipped',
                    data: data.projectMetrics.map((project) => project.skipped),
                    backgroundColor: '#d97706',
                },
                {
                    label: 'Flaky',
                    data: data.projectMetrics.map((project) => project.flaky),
                    backgroundColor: '#7c3aed',
                },
            ],
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            scales: {
                x: {
                    stacked: true,
                },
                y: {
                    stacked: true,
                    beginAtZero: true,
                    ticks: {
                        precision: 0,
                    },
                },
            },

            plugins: {
                legend: {
                    position: 'bottom',
                },
            },
        },
    });
}

/* =========================================
   7. Failure Category Chart
========================================= */

function renderFailureChart(data) {
    const canvas = document.getElementById('failure-chart');

    if (!canvas) return;

    dashboardCharts.failure = new Chart(canvas, {
        type: 'bar',

        data: {
            labels: data.failureCategories.map((failure) => failure.category),

            datasets: [
                {
                    label: 'Failure Count',

                    data: data.failureCategories.map((failure) => failure.count),

                    backgroundColor: '#dc2626',
                    borderRadius: 5,
                },
            ],
        },

        options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,

            scales: {
                x: {
                    beginAtZero: true,
                    ticks: {
                        precision: 0,
                    },
                },
            },

            plugins: {
                legend: {
                    display: false,
                },
            },
        },
    });
}

/* =========================================
   8. Evidence Availability Chart
========================================= */

function renderEvidenceChart(data) {
    const canvas = document.getElementById('evidence-chart');

    if (!canvas) return;

    const evidence = data.evidenceSummary;

    dashboardCharts.evidence = new Chart(canvas, {
        type: 'doughnut',

        data: {
            labels: ['Available', 'Missing', 'Unavailable'],

            datasets: [
                {
                    data: [evidence.available, evidence.missing, evidence.unavailable],

                    backgroundColor: ['#16a34a', '#dc2626', '#d97706'],

                    borderWidth: 2,
                    borderColor: '#ffffff',
                },
            ],
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            plugins: {
                legend: {
                    position: 'bottom',
                },
            },
        },
    });
}

/* =========================================
   9. Slowest Tests Table
========================================= */

function renderSlowestTests(data) {
    const tbody = document.getElementById('slow-tests-body');

    if (!tbody) return;

    tbody.replaceChildren();

    if (data.slowestTests.length === 0) {
        const row = tbody.insertRow();
        const cell = row.insertCell();

        cell.colSpan = 4;
        cell.textContent = 'No test data available';

        return;
    }

    data.slowestTests.forEach((test) => {
        const row = tbody.insertRow();

        [test.title, test.project, test.file, formatDuration(test.durationMs)].forEach((value) => {
            const cell = row.insertCell();
            cell.textContent = String(value);
        });
    });
}

/* =========================================
   10. Failure Categories Table
========================================= */

function renderFailureCategories(data) {
    const tbody = document.getElementById('failure-categories-body');

    if (!tbody) return;

    tbody.replaceChildren();

    if (data.failureCategories.length === 0) {
        const row = tbody.insertRow();
        const cell = row.insertCell();

        cell.colSpan = 2;
        cell.textContent = 'No failures detected';

        return;
    }

    data.failureCategories.forEach((failure) => {
        const row = tbody.insertRow();

        const categoryCell = row.insertCell();
        categoryCell.textContent = failure.category;

        const countCell = row.insertCell();
        countCell.textContent = String(failure.count);
    });
}

/* =========================================
   11. Evidence Summary Cards
========================================= */

function renderEvidenceSummary(data) {
    const container = document.getElementById('evidence-summary');

    if (!container) return;

    container.replaceChildren();

    const evidence = data.evidenceSummary;

    const cards = [
        {
            label: 'Total Evidence',
            value: evidence.totalEvidence,
            className: '',
        },
        {
            label: 'Available',
            value: evidence.available,
            className: 'available',
        },
        {
            label: 'Missing',
            value: evidence.missing,
            className: 'missing',
        },
        {
            label: 'Unavailable',
            value: evidence.unavailable,
            className: 'unavailable',
        },
    ];

    cards.forEach((item) => {
        const card = document.createElement('div');
        card.className = `evidence-card ${item.className}`;

        const label = document.createElement('span');
        label.textContent = item.label;

        const value = document.createElement('strong');
        value.textContent = String(item.value);

        card.append(label, value);
        container.appendChild(card);
    });
}

/* =========================================
   12. Utility Functions
========================================= */

function setText(elementId, value) {
    const element = document.getElementById(elementId);

    if (element) {
        element.textContent = value ?? '--';
    }
}

function formatDate(value) {
    if (!value) return '--';

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return '--';
    }

    return date.toLocaleString();
}

function formatDuration(durationMs) {
    if (!Number.isFinite(durationMs) || durationMs < 0) {
        return '--';
    }

    if (durationMs < 1000) {
        return `${Math.round(durationMs)} ms`;
    }

    const totalSeconds = Math.floor(durationMs / 1000);

    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;

    if (minutes > 0) {
        return `${minutes}m ${seconds}s`;
    }

    return `${seconds}s`;
}

/* =========================================
   13. Dashboard Error Handling
========================================= */

function showDashboardError(message) {
    const container = document.querySelector('.dashboard-container');

    if (!container) return;

    const errorElement = document.createElement('div');

    errorElement.className = 'dashboard-error';
    errorElement.textContent = `Dashboard could not be loaded: ${message}`;

    container.prepend(errorElement);
}
