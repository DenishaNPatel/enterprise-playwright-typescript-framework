import type { Locator, Page } from '@playwright/test';

import { BasePage } from './BasePage';

export interface DatabaseUserForm {
    name: string;
    email: string;
    role: 'user' | 'admin' | 'tester';
}

export class DatabaseUsersPage extends BasePage {
    readonly nameInput: Locator;
    readonly emailInput: Locator;
    readonly roleSelect: Locator;
    readonly saveButton: Locator;
    readonly cancelEditButton: Locator;
    readonly statusMessage: Locator;
    readonly usersList: Locator;
    readonly userRows: Locator;
    readonly refreshButton: Locator;

    constructor(
        page: Page,
        private readonly baseUrl: string,
    ) {
        super(page);

        this.nameInput = page.getByTestId('user-name');
        this.emailInput = page.getByTestId('user-email');
        this.roleSelect = page.getByTestId('user-role');
        this.saveButton = page.getByTestId('save-user');
        this.cancelEditButton = page.getByTestId('cancel-edit');
        this.statusMessage = page.getByTestId('status-message');
        this.usersList = page.getByTestId('users-list');
        this.userRows = page.getByTestId('user-row');
        this.refreshButton = page.getByTestId('refresh-users');
    }

    async open(): Promise<void> {
        await this.goto(this.baseUrl);
    }

    async createUser(user: DatabaseUserForm): Promise<void> {
        await this.fillUserForm(user);
        await this.saveButton.click();
    }

    async updateUser(id: number, user: DatabaseUserForm): Promise<void> {
        await this.page.getByTestId(`edit-user-${id}`).click();
        await this.fillUserForm(user);
        await this.saveButton.click();
    }

    async deleteUser(id: number): Promise<void> {
        await this.page.getByTestId(`delete-user-${id}`).click();
    }

    async refreshUsers(): Promise<void> {
        await this.refreshButton.click();
    }

    async getStatusMessage(): Promise<string> {
        return (await this.statusMessage.textContent())?.trim() ?? '';
    }

    async getUserCount(): Promise<number> {
        return this.userRows.count();
    }

    getUserRowByEmail(email: string): Locator {
        return this.userRows.filter({ hasText: email });
    }

    async getUserIdByEmail(email: string): Promise<number> {
        const row = this.getUserRowByEmail(email);

        await row.waitFor({ state: 'visible' });

        const id = await row.getAttribute('data-user-id');

        if (!id) {
            throw new Error(`Unable to find user ID for email: ${email}`);
        }

        return Number(id);
    }

    async isUserVisible(email: string): Promise<boolean> {
        return (await this.getUserRowByEmail(email).count()) > 0;
    }

    async cancelEdit(): Promise<void> {
        await this.cancelEditButton.click();
    }

    private async fillUserForm(user: DatabaseUserForm): Promise<void> {
        await this.nameInput.fill(user.name);
        await this.emailInput.fill(user.email);
        await this.roleSelect.selectOption(user.role);
    }
}
