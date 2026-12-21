import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http';
import type { AddressInfo } from 'node:net';

import type { SQLiteClient } from '../clients/SQLiteClient';

interface UserRecord {
    [key: string]: unknown;
    id: number;
    name: string;
    email: string;
    role: string;
    created_at: string;
}

interface UserPayload {
    name: string;
    email: string;
    role: string;
}

export class LocalDatabaseApiServer {
    private server: Server | undefined;

    constructor(private readonly database: SQLiteClient) {
        this.database.execute(`
            CREATE TABLE IF NOT EXISTS api_users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT NOT NULL UNIQUE,
                role TEXT NOT NULL,
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            )
        `);
    }

    async start(): Promise<string> {
        if (this.server) {
            throw new Error('Local API server is already running.');
        }

        const server = createServer((request, response) => {
            void this.handleRequest(request, response);
        });

        this.server = server;

        try {
            await new Promise<void>((resolve, reject) => {
                server.once('error', reject);
                server.listen(0, '127.0.0.1', resolve);
            });

            const address = server.address() as AddressInfo | null;

            if (!address) {
                throw new Error('Unable to determine local API server address.');
            }

            return `http://127.0.0.1:${address.port}`;
        } catch (error) {
            this.server = undefined;

            if (server.listening) {
                await new Promise<void>((resolve) => {
                    server.close(() => resolve());
                });
            }

            throw error;
        }
    }

    async stop(): Promise<void> {
        if (!this.server) {
            return;
        }

        const server = this.server;
        this.server = undefined;

        await new Promise<void>((resolve, reject) => {
            server.close((error) => {
                if (error) {
                    reject(error);
                    return;
                }

                resolve();
            });
        });
    }

    private async handleRequest(request: IncomingMessage, response: ServerResponse): Promise<void> {
        try {
            const url = new URL(request.url ?? '/', 'http://127.0.0.1');
            const path = url.pathname;
            const method = request.method ?? 'GET';

            if (path === '/api/users' && method === 'GET') {
                const users = this.database.queryAll<UserRecord>(
                    'SELECT * FROM api_users ORDER BY id',
                );

                this.send(response, 200, users);
                return;
            }

            if (path === '/api/users' && method === 'POST') {
                const payload = await this.readPayload(request);

                if (!this.isValidPayload(payload)) {
                    this.send(response, 400, {
                        error: 'Invalid user payload.',
                    });
                    return;
                }

                const result = this.database.execute(
                    `INSERT INTO api_users (name, email, role)
                     VALUES (?, ?, ?)`,
                    [payload.name, payload.email, payload.role],
                );

                const user = this.findUser(Number(result.lastInsertRowid));

                this.send(response, 201, user);
                return;
            }

            const match = path.match(/^\/api\/users\/(\d+)$/);

            if (!match) {
                this.send(response, 404, {
                    error: 'Route not found.',
                });
                return;
            }

            const id = Number(match[1]);

            if (method === 'GET') {
                const user = this.findUser(id);

                if (!user) {
                    this.send(response, 404, {
                        error: 'User not found.',
                    });
                    return;
                }

                this.send(response, 200, user);
                return;
            }

            if (method === 'PUT') {
                const payload = await this.readPayload(request);

                if (!this.isValidPayload(payload)) {
                    this.send(response, 400, {
                        error: 'Invalid user payload.',
                    });
                    return;
                }

                const result = this.database.execute(
                    `UPDATE api_users
                     SET name = ?, email = ?, role = ?
                     WHERE id = ?`,
                    [payload.name, payload.email, payload.role, id],
                );

                if (result.changes === 0) {
                    this.send(response, 404, {
                        error: 'User not found.',
                    });
                    return;
                }

                this.send(response, 200, this.findUser(id));
                return;
            }

            if (method === 'DELETE') {
                const result = this.database.execute('DELETE FROM api_users WHERE id = ?', [id]);

                if (result.changes === 0) {
                    this.send(response, 404, {
                        error: 'User not found.',
                    });
                    return;
                }

                response.writeHead(204);
                response.end();
                return;
            }

            this.send(response, 405, {
                error: 'Method not allowed.',
            });
        } catch (error) {
            if (error instanceof Error && error.message.includes('UNIQUE constraint failed')) {
                this.send(response, 409, {
                    error: 'Email already exists.',
                });
                return;
            }

            this.send(response, 500, {
                error: 'Internal server error.',
            });
        }
    }

    private findUser(id: number): UserRecord | undefined {
        return this.database.queryOne<UserRecord>('SELECT * FROM api_users WHERE id = ?', [id]);
    }

    private async readPayload(request: IncomingMessage): Promise<unknown> {
        const chunks: Buffer[] = [];
        let totalSize = 0;

        for await (const chunk of request) {
            const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);

            totalSize += buffer.length;

            if (totalSize > 1_000_000) {
                throw new Error('Request payload is too large.');
            }

            chunks.push(buffer);
        }

        return JSON.parse(Buffer.concat(chunks).toString('utf-8')) as unknown;
    }

    private isValidPayload(payload: unknown): payload is UserPayload {
        if (typeof payload !== 'object' || payload === null) {
            return false;
        }

        const candidate = payload as Record<string, unknown>;

        return (
            typeof candidate.name === 'string' &&
            candidate.name.trim().length > 0 &&
            typeof candidate.email === 'string' &&
            candidate.email.trim().length > 0 &&
            typeof candidate.role === 'string' &&
            candidate.role.trim().length > 0
        );
    }

    private send(response: ServerResponse, statusCode: number, body: unknown): void {
        if (response.headersSent || response.destroyed) {
            return;
        }

        response.writeHead(statusCode, {
            'Content-Type': 'application/json',
        });

        response.end(JSON.stringify(body));
    }
}
