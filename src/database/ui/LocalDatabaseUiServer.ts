import {
    createServer,
    request as httpRequest,
    type IncomingMessage,
    type Server,
    type ServerResponse,
} from 'node:http';
import type { AddressInfo } from 'node:net';

const USER_MANAGEMENT_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Database User Management</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            max-width: 900px;
            margin: 40px auto;
            padding: 0 20px;
            color: #222;
        }
        form {
            display: grid;
            gap: 12px;
            max-width: 420px;
            margin-bottom: 24px;
        }
        input, select, button {
            padding: 10px;
            font-size: 14px;
        }
        button { cursor: pointer; }
        table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 16px;
        }
        th, td {
            border: 1px solid #ddd;
            padding: 10px;
            text-align: left;
        }
        th { background: #f2f2f2; }
        #status-message {
            min-height: 20px;
            margin: 12px 0;
        }
        .actions { display: flex; gap: 8px; }
    </style>
</head>
<body>
    <main>
        <h1>Database User Management</h1>

        <form id="user-form" novalidate>
            <input id="name" name="name" placeholder="Name" data-testid="user-name">
            <input id="email" name="email" type="email" placeholder="Email" data-testid="user-email">

            <select id="role" name="role" data-testid="user-role">
                <option value="user">User</option>
                <option value="admin">Admin</option>
                <option value="tester">Tester</option>
            </select>

            <button id="submit-button" type="submit" data-testid="save-user">
                Create User
            </button>

            <button id="cancel-edit" type="button" data-testid="cancel-edit" hidden>
                Cancel Edit
            </button>
        </form>

        <p id="status-message" role="status" aria-live="polite"
           data-testid="status-message"></p>

        <h2>Users</h2>

        <button id="refresh-button" type="button" data-testid="refresh-users">
            Refresh Users
        </button>

        <table>
            <thead>
                <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody id="users-table-body" data-testid="users-list"></tbody>
        </table>
    </main>

    <script>
        const form = document.getElementById('user-form');
        const nameInput = document.getElementById('name');
        const emailInput = document.getElementById('email');
        const roleInput = document.getElementById('role');
        const submitButton = document.getElementById('submit-button');
        const cancelButton = document.getElementById('cancel-edit');
        const statusMessage = document.getElementById('status-message');
        const usersTableBody = document.getElementById('users-table-body');

        let editingUserId = null;

        function showStatus(message) {
            statusMessage.textContent = message;
        }

        function resetForm() {
            form.reset();
            editingUserId = null;
            submitButton.textContent = 'Create User';
            cancelButton.hidden = true;
        }

        async function loadUsers() {
            try {
                const response = await fetch('/api/users');

                if (!response.ok) {
                    throw new Error('Unable to load users.');
                }

                const users = await response.json();
                usersTableBody.replaceChildren();

                for (const user of users) {
                    const row = document.createElement('tr');
                    row.dataset.testid = 'user-row';
                    row.dataset.userId = String(user.id);

                    for (const value of [user.name, user.email, user.role]) {
                        const cell = document.createElement('td');
                        cell.textContent = value;
                        row.appendChild(cell);
                    }

                    const actionsCell = document.createElement('td');
                    actionsCell.className = 'actions';

                    const editButton = document.createElement('button');
                    editButton.textContent = 'Edit';
                    editButton.dataset.testid = 'edit-user-' + user.id;
                    editButton.addEventListener('click', () => {
                        editingUserId = user.id;
                        nameInput.value = user.name;
                        emailInput.value = user.email;
                        roleInput.value = user.role;
                        submitButton.textContent = 'Update User';
                        cancelButton.hidden = false;
                        showStatus('Editing user.');
                    });

                    const deleteButton = document.createElement('button');
                    deleteButton.textContent = 'Delete';
                    deleteButton.dataset.testid = 'delete-user-' + user.id;
                    deleteButton.addEventListener('click', async () => {
                        await deleteUser(user.id);
                    });

                    actionsCell.append(editButton, deleteButton);
                    row.appendChild(actionsCell);
                    usersTableBody.appendChild(row);
                }
            } catch (error) {
                showStatus(error.message || 'Unable to load users.');
            }
        }

        async function deleteUser(id) {
            try {
                const response = await fetch('/api/users/' + id, {
                    method: 'DELETE'
                });

                if (!response.ok) {
                    const result = await response.json();
                    showStatus(result.error || 'Unable to delete user.');
                    return;
                }

                resetForm();
                showStatus('User deleted successfully.');
                await loadUsers();
            } catch (error) {
                showStatus(error.message || 'Unable to delete user.');
            }
        }

        form.addEventListener('submit', async (event) => {
            event.preventDefault();

            const payload = {
                name: nameInput.value,
                email: emailInput.value,
                role: roleInput.value
            };

            const isEditing = editingUserId !== null;
            const url = isEditing
                ? '/api/users/' + editingUserId
                : '/api/users';

            try {
                const response = await fetch(url, {
                    method: isEditing ? 'PUT' : 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(payload)
                });

                const result = response.status === 204
                    ? null
                    : await response.json();

                if (!response.ok) {
                    showStatus(result.error || 'Request failed.');
                    return;
                }

                resetForm();
                showStatus(
                    isEditing
                        ? 'User updated successfully.'
                        : 'User created successfully.'
                );

                await loadUsers();
            } catch (error) {
                showStatus(error.message || 'Request failed.');
            }
        });

        cancelButton.addEventListener('click', () => {
            resetForm();
            showStatus('Edit cancelled.');
        });

        document.getElementById('refresh-button').addEventListener(
            'click',
            loadUsers
        );

        loadUsers();
    </script>
</body>
</html>`;

export class LocalDatabaseUiServer {
    private server: Server | undefined;

    constructor(private readonly apiBaseUrl: string) {}

    async start(): Promise<string> {
        if (this.server) {
            throw new Error('Local database UI server is already running.');
        }

        const server = createServer((request, response) => {
            if (request.url?.startsWith('/api/')) {
                this.proxyApiRequest(request, response);
                return;
            }

            if (
                request.method === 'GET' &&
                (request.url === '/' || request.url === '/index.html')
            ) {
                response.writeHead(200, {
                    'Content-Type': 'text/html; charset=utf-8',
                    'Cache-Control': 'no-store',
                });
                response.end(USER_MANAGEMENT_HTML);
                return;
            }

            response.writeHead(404, {
                'Content-Type': 'application/json',
            });
            response.end(JSON.stringify({ error: 'Route not found.' }));
        });

        this.server = server;

        try {
            await new Promise<void>((resolve, reject) => {
                server.once('error', reject);
                server.listen(0, '127.0.0.1', resolve);
            });

            const address = server.address() as AddressInfo | null;

            if (!address) {
                throw new Error('Unable to determine local UI server address.');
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

    private proxyApiRequest(request: IncomingMessage, response: ServerResponse): void {
        const targetUrl = new URL(request.url ?? '/', this.apiBaseUrl);

        const proxyRequest = httpRequest(
            targetUrl,
            {
                method: request.method,
                headers: {
                    'content-type': request.headers['content-type'] ?? 'application/json',
                },
            },
            (proxyResponse) => {
                response.writeHead(proxyResponse.statusCode ?? 502, {
                    'Content-Type': proxyResponse.headers['content-type'] ?? 'application/json',
                });

                proxyResponse.pipe(response);
            },
        );

        proxyRequest.on('error', () => {
            if (!response.headersSent && !response.destroyed) {
                response.writeHead(502, {
                    'Content-Type': 'application/json',
                });
                response.end(JSON.stringify({ error: 'Database API is unavailable.' }));
            }
        });

        request.pipe(proxyRequest);
    }
}
