import type { FailureCategory, FailureConfidence, FailureSeverity } from '../types/ReportTypes';

export interface FailureRule {
    id: string;
    category: FailureCategory;
    pattern: RegExp;
    severity: FailureSeverity;
    confidence: FailureConfidence;
    summary: string;
    probableCauses: string[];
    recommendedActions: string[];
}

/**
 * Diagnostic rules are ordered from specific to general.
 *
 * Keep locator-specific timeout patterns before generic timeout patterns
 * to prevent incorrect classification.
 */
export const FAILURE_RULES: FailureRule[] = [
    {
        id: 'LOCATOR_NOT_FOUND',
        category: 'locator',
        pattern:
            /locator.*(not found|not resolved)|no element found|strict mode violation|element(s)? not found/i,
        severity: 'high',
        confidence: 'high',
        summary: 'Playwright could not identify the expected element.',
        probableCauses: [
            'The locator selector may be incorrect.',
            'The element may not exist in the current DOM.',
            'The application DOM structure may have changed.',
        ],
        recommendedActions: [
            'Verify the locator against the current DOM.',
            'Inspect the element using Playwright Inspector.',
            'Check the failure screenshot and trace.',
        ],
    },
    {
        id: 'LOCATOR_TIMEOUT',
        category: 'locator',
        pattern:
            /(locator|waiting for locator|waiting for selector).*(timeout|timed out)|timeout.*(locator|selector|element)/i,
        severity: 'high',
        confidence: 'high',
        summary: 'Playwright timed out while waiting for an element.',
        probableCauses: [
            'The element may not have become visible or actionable.',
            'The page may not have finished rendering.',
            'The locator may target an outdated element.',
        ],
        recommendedActions: [
            'Inspect the locator and its matching element count.',
            'Verify visibility and enabled state.',
            'Review the trace to identify which action timed out.',
        ],
    },
    {
        id: 'ASSERTION_FAILED',
        category: 'assertion',
        pattern:
            /expect\(.*\)|expect.*(toBe|toHave|toContain|toEqual|toMatch|toBeVisible)|assertion.*failed|expected .*received/i,
        severity: 'high',
        confidence: 'high',
        summary: 'A test assertion did not match the actual application behavior.',
        probableCauses: [
            'The actual application state differs from the expected state.',
            'The expected test data may be incorrect.',
            'The application may contain a functional defect.',
        ],
        recommendedActions: [
            'Compare expected and actual values.',
            'Verify the application state before the assertion.',
            'Check whether the test data and requirements are correct.',
        ],
    },
    {
        id: 'NAVIGATION_FAILED',
        category: 'navigation',
        pattern:
            /(page\.goto|page\.reload|navigation).*(failed|timeout|timed out)|navigation.*failed/i,
        severity: 'high',
        confidence: 'high',
        summary: 'The browser failed to complete the expected navigation.',
        probableCauses: [
            'The destination URL may be incorrect or unavailable.',
            'The application server may be unreachable.',
            'A redirect or navigation condition may not have completed.',
        ],
        recommendedActions: [
            'Verify the destination URL and baseURL configuration.',
            'Check application server availability.',
            'Inspect browser trace and navigation logs.',
        ],
    },
    {
        id: 'NETWORK_ERROR',
        category: 'network',
        pattern:
            /net::err_|ECONNREFUSED|ECONNRESET|ENOTFOUND|ERR_NAME_NOT_RESOLVED|socket hang up|network error/i,
        severity: 'high',
        confidence: 'high',
        summary: 'A network communication failure occurred during test execution.',
        probableCauses: [
            'The target server may be unavailable.',
            'Network connectivity may be unstable.',
            'DNS resolution or connection establishment may have failed.',
        ],
        recommendedActions: [
            'Check target server availability.',
            'Verify network and DNS connectivity.',
            'Review browser and application network logs.',
        ],
    },
    {
        id: 'API_FAILURE',
        category: 'api',
        pattern:
            /(API|request|response).*(status|failed|error)|HTTP [45]\d\d|status code [45]\d\d|request failed/i,
        severity: 'high',
        confidence: 'medium',
        summary: 'An API request or response did not meet the expected behavior.',
        probableCauses: [
            'The API may have returned an unsuccessful HTTP status.',
            'The endpoint or request payload may be incorrect.',
            'Authentication or authorization may have failed.',
        ],
        recommendedActions: [
            'Inspect the request method, endpoint, and status code.',
            'Validate request headers and payload.',
            'Review API response details without exposing sensitive data.',
        ],
    },
    {
        id: 'TEST_DATA_INVALID',
        category: 'test-data',
        pattern:
            /validation error|invalid test data|schema validation failed|zoderror|invalid_type|unexpected token.*json/i,
        severity: 'medium',
        confidence: 'high',
        summary: 'Test data failed validation or could not be parsed.',
        probableCauses: [
            'The test data may not match the expected schema.',
            'A required field may be missing.',
            'The test data file may contain invalid JSON.',
        ],
        recommendedActions: [
            'Validate the test data against its schema.',
            'Check required fields and data types.',
            'Verify the JSON file format.',
        ],
    },
    {
        id: 'CONFIGURATION_ERROR',
        category: 'configuration',
        pattern:
            /missing environment variable|configuration error|invalid configuration|baseurl.*(missing|undefined)|required.*environment variable/i,
        severity: 'critical',
        confidence: 'high',
        summary: 'The test framework encountered an invalid or missing configuration.',
        probableCauses: [
            'A required environment variable may not be configured.',
            'The selected environment may have incomplete settings.',
            'The base URL or execution configuration may be incorrect.',
        ],
        recommendedActions: [
            'Verify the required environment variables.',
            'Check the selected execution environment.',
            'Review framework configuration before rerunning tests.',
        ],
    },
    {
        id: 'BROWSER_ENVIRONMENT',
        category: 'environment',
        pattern:
            /browser.*(closed|disconnected|not installed)|browser has been closed|target closed|browserType\.launch.*failed|executable doesn't exist/i,
        severity: 'critical',
        confidence: 'high',
        summary: 'The browser execution environment encountered a problem.',
        probableCauses: [
            'The browser process may have crashed.',
            'The required browser binary may not be installed.',
            'The execution environment may lack required system dependencies.',
        ],
        recommendedActions: [
            'Verify browser installation and Playwright browser versions.',
            'Inspect CI runner resources and dependencies.',
            'Review browser launch and crash logs.',
        ],
    },
    {
        id: 'GENERIC_TIMEOUT',
        category: 'timeout',
        pattern: /timeout|timed out|exceeded.*timeout/i,
        severity: 'medium',
        confidence: 'medium',
        summary: 'An operation exceeded its configured timeout.',
        probableCauses: [
            'The application may be responding slowly.',
            'The configured timeout may be insufficient.',
            'The test may be waiting for an operation that never completes.',
        ],
        recommendedActions: [
            'Identify the operation that exceeded the timeout.',
            'Inspect the trace and execution logs.',
            'Check application performance before increasing timeouts.',
        ],
    },
];
