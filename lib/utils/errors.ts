export function validateEnvironment(requiredVars: string[]) {
    const missing = requiredVars.filter((name) => !process.env[name])

    if (missing.length > 0) {
        throw new Error(`Missing environment variables: ${missing.join(', ')}`)
    }
}

export class RateLimitError extends Error {
    constructor(message = 'Too many requests') {
        super(message);
        this.name = 'RateLimitError'
    }
}

export class AuthError extends Error {
    constructor(message = 'Unauthorized') {
        super(message)
        this.name = 'AuthError'
    }
}