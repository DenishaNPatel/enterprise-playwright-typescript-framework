export interface AccessToken {
    value: string;
    expiresAt: number;
}

export interface TokenProvider {
    getToken(): Promise<AccessToken>;
}

/**
 * Useful for APIs where a token is supplied externally,
 * for example through a CI/CD secret.
 *
 * This provider does not refresh the token. It treats the
 * supplied token as valid until the current process ends.
 */
export class EnvironmentTokenProvider implements TokenProvider {
    async getToken(): Promise<AccessToken> {
        const value = process.env.API_TOKEN;

        if (!value) {
            throw new Error('API_TOKEN is missing. Configure it in the environment.');
        }

        return {
            value,
            expiresAt: Number.MAX_SAFE_INTEGER,
        };
    }
}

/**
 * Use this provider when an authentication service can
 * issue and refresh tokens.
 */
export class FunctionTokenProvider implements TokenProvider {
    constructor(private readonly tokenFunction: () => Promise<AccessToken>) {}

    async getToken(): Promise<AccessToken> {
        return this.tokenFunction();
    }
}
