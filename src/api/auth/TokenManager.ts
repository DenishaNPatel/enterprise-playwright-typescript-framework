import { AccessToken, TokenProvider } from './TokenProvider';

export class TokenManager {
    private cachedToken?: AccessToken;
    private refreshPromise?: Promise<AccessToken>;

    constructor(
        private readonly provider: TokenProvider,
        private readonly expiryBufferMs = 30_000,
    ) {}

    async getAccessToken(): Promise<string> {
        if (this.isTokenValid(this.cachedToken)) {
            return this.cachedToken!.value;
        }

        // Reuse an in-progress refresh rather than refreshing
        // separately for every parallel request.
        if (!this.refreshPromise) {
            this.refreshPromise = this.provider.getToken();
        }

        try {
            this.cachedToken = await this.refreshPromise;

            if (!this.isTokenValid(this.cachedToken)) {
                throw new Error('Token provider returned an expired token.');
            }

            return this.cachedToken.value;
        } finally {
            this.refreshPromise = undefined;
        }
    }

    clearToken(): void {
        this.cachedToken = undefined;
    }

    private isTokenValid(token?: AccessToken): token is AccessToken {
        return Boolean(token && token.value && token.expiresAt - this.expiryBufferMs > Date.now());
    }
}
