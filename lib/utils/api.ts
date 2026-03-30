import { ApiError } from "@/types";

export function createApiResponse<T>(data: T, statusCode = 200) {
    return {
        status: 'success' as const,
        data,
        statusCode
    }
}

export function createApiError(code: string, message: string, statusCode = 400): ApiError {
    return { code, message, statusCode }
}

export function sendApiError(error: ApiError) {
    return new Response(JSON.stringify(error), {
        status: error.statusCode,
        headers: { 'Content-Type': 'application/json' }
    })
}