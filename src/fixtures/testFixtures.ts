import { test as base, expect } from '@playwright/test';

import { LoginPage } from '../pages/LoginPage';
import { ProductsPage } from '../pages/ProductsPage';
import { CartPage } from '../pages/CartPage';

import { ApiUtils } from '../utils/ApiUtils';
import { Logger } from '../utils/Logger';
import { configManager } from '../config/ConfigManager';

import { ApiClient } from '../api/ApiClient';
import { PostsApi } from '../api/endpoints/PostsApi';
import { UsersApi } from '../api/endpoints/UsersApi';
import { CommentsApi } from '../api/endpoints/CommentsApi';

import { TokenManager } from '../api/auth/TokenManager';
import { EnvironmentTokenProvider } from '../api/auth/TokenProvider';

import { LocalDatabaseApiServer } from '../database/api/LocalDatabaseApiServer';

import { DatabaseUsersPage } from '../pages/DatabaseUsersPage';
import { LocalDatabaseUiServer } from '../database/ui/LocalDatabaseUiServer';

import { TestDataFactory } from '../utils/test-data/TestDataFactory';
import { TestDataLifecycleManager } from '../utils/test-data/TestDataLifecycleManager';
import { SeedDataManager } from '../utils/test-data/SeedDataManager';

import { ExecutionContextFactory, ResourceIsolationManager } from '../execution';
import type { ExecutionContext } from '../execution';

import {
    DatabaseConfigManager,
    DatabaseConnection,
    DatabaseValidator,
    QueryExecutor,
    TransactionManager,
    SQLiteClient,
} from '../database';

import { Span, SpanStatusCode } from '@opentelemetry/api';

import { TracingService } from '../observability/tracing';

import { TraceContext } from '../observability/tracing';

type TestFixtures = {
    loginPage: LoginPage;
    productsPage: ProductsPage;
    cartPage: CartPage;
    apiUtils: ApiUtils;

    apiClient: ApiClient;
    postsApi: PostsApi;
    usersApi: UsersApi;
    commentsApi: CommentsApi;

    database: SQLiteClient;
    queryExecutor: QueryExecutor;
    databaseValidator: DatabaseValidator;
    transactionManager: TransactionManager;
    localApiServer: { baseUrl: string };

    databaseUsersPage: DatabaseUsersPage;
    localUiServer: { baseUrl: string };

    testDataFactory: TestDataFactory;
    testDataLifecycle: TestDataLifecycleManager;
    seedDataManager: SeedDataManager;

    executionContext: ExecutionContext;
    resourceIsolation: ResourceIsolationManager;

    testTrace: Span;
};

export const test = base.extend<TestFixtures>({
    loginPage: async ({ page }, use) => {
        await use(new LoginPage(page));
    },

    productsPage: async ({ page }, use) => {
        await use(new ProductsPage(page));
    },

    cartPage: async ({ page }, use) => {
        await use(new CartPage(page));
    },

    apiUtils: async ({ request }, use) => {
        const apiUtils = new ApiUtils(request, configManager.get('apiBaseUrl'));

        await use(apiUtils);
    },

    apiClient: async ({ request }, use) => {
        const tokenManager = new TokenManager(new EnvironmentTokenProvider());

        const client = new ApiClient(request, configManager.get('apiBaseUrl'), tokenManager);

        await use(client);
    },

    postsApi: async ({ apiClient }, use) => {
        await use(new PostsApi(apiClient));
    },

    usersApi: async ({ apiClient }, use) => {
        await use(new UsersApi(apiClient));
    },

    commentsApi: async ({ apiClient }, use) => {
        await use(new CommentsApi(apiClient));
    },

    database: async ({ resourceIsolation }, use) => {
        const config = DatabaseConfigManager.getConfig();

        if (!config.enabled) {
            throw new Error('Database integration is disabled.');
        }

        const databasePath = resourceIsolation.getResourcePath('test.sqlite');

        const client = DatabaseConnection.create(databasePath);

        try {
            await use(client);
        } finally {
            client.close();
        }
    },

    queryExecutor: async ({ database }, use) => {
        await use(new QueryExecutor(database));
    },

    databaseValidator: async ({ database }, use) => {
        await use(new DatabaseValidator(database));
    },

    transactionManager: async ({ database }, use) => {
        await use(new TransactionManager(database));
    },

    localApiServer: async ({ database }, use) => {
        const server = new LocalDatabaseApiServer(database);
        const baseUrl = await server.start();

        try {
            await use({ baseUrl });
        } finally {
            await server.stop();
        }
    },

    localUiServer: async ({ localApiServer }, use) => {
        const server = new LocalDatabaseUiServer(localApiServer.baseUrl);
        const baseUrl = await server.start();

        try {
            await use({ baseUrl });
        } finally {
            await server.stop();
        }
    },

    databaseUsersPage: async ({ page, localUiServer }, use) => {
        await use(new DatabaseUsersPage(page, localUiServer.baseUrl));
    },

    testDataFactory: async ({ browserName }, use) => {
        void browserName;
        await use(new TestDataFactory());
    },

    testDataLifecycle: async ({ browserName }, use) => {
        void browserName;

        const lifecycle = new TestDataLifecycleManager();

        try {
            await use(lifecycle);
        } finally {
            await lifecycle.cleanup();
        }
    },

    seedDataManager: async ({ database }, use) => {
        const manager = new SeedDataManager(database, configManager.get('environment'));

        await use(manager);
    },

    executionContext: [
        async ({ browserName }, use, testInfo) => {
            const context = ExecutionContextFactory.create(
                `${testInfo.project.name}-${browserName}`,
                testInfo.workerIndex,
                testInfo.parallelIndex,
                testInfo.testId,
                testInfo.retry,
            );

            Logger.setActiveContext(context);

            try {
                Logger.info('Test execution context initialized', {
                    title: testInfo.title,
                    file: testInfo.file,
                });

                await use(context);
            } finally {
                try {
                    Logger.info('Test execution context completed', {
                        title: testInfo.title,
                        file: testInfo.file,
                        status: testInfo.status,
                    });
                } finally {
                    Logger.clearActiveContext(context);
                }
            }
        },
        { auto: true },
    ],

    testTrace: [
        async ({ executionContext }, use, testInfo) => {
            const span = TracingService.startTestSpan(`playwright.test: ${testInfo.title}`, {
                'test.id': executionContext.testId,
                'test.execution_id': executionContext.executionId,
                'test.run_id': executionContext.runId,
                'test.project': executionContext.projectName,
                'test.worker_index': executionContext.workerIndex,
                'test.parallel_index': executionContext.parallelIndex,
                'test.retry': executionContext.retry,
            });

            TraceContext.setTestSpan(span);

            try {
                await use(span);
            } finally {
                try {
                    span.setAttribute('test.status', testInfo.status ?? 'unknown');

                    if (testInfo.status === 'passed') {
                        span.setStatus({
                            code: SpanStatusCode.OK,
                        });
                    } else {
                        span.setStatus({
                            code: SpanStatusCode.ERROR,
                            message: 'Test did not pass',
                        });
                    }
                } finally {
                    span.end();
                    TraceContext.clearTestSpan(span);
                }
            }
        },
        { auto: true },
    ],

    resourceIsolation: async ({ executionContext }, use) => {
        const manager = new ResourceIsolationManager(
            './test-results/isolated-resources',
            executionContext,
        );

        manager.createDirectory();

        try {
            await use(manager);
        } finally {
            manager.cleanup();
        }
    },
});

export { expect };
