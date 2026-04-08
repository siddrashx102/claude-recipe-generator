import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db/prisma'
import { createApiError, sendApiError } from '@/lib/utils/api';
import { requireUser } from '@/lib/auth/require-user';

export async function GET(request: NextRequest) {
    // const authHeader = request.headers.get('authorization')
    // if (!authHeader) {
    //     return sendApiError(
    //         createApiError('UNAUTHORIZED', 'Missing token', 401)
    //     )
    // }
    try {
        // authenticating user
        const user = await requireUser(request)

        const { searchParams } = new URL(request.url)

        const page = Math.max((Number(searchParams.get('page') ?? '1')), 1)
        const limit = Math.min(Math.max(Number(searchParams.get('limit') ?? '10'), 1), 50)
        const skip = (page - 1) * limit

        // const recipe = await prisma.recipe.findMany();

        const [recipes, total] = await Promise.all(
            [
                prisma.recipe.findMany({
                    where: { userId: user.id },
                    orderBy: { createdAt: 'desc' },
                    skip,
                    take: limit
                }),
                prisma.recipe.count({
                    where: { userId: user.id }
                })
            ]
        )

        return NextResponse.json(
            {
                data: recipes,
                meta: {
                    page,
                    limit,
                    total,
                    hasMore: skip + recipes.length < total
                }
            },
            {
                status: 200
            }
        );
    } catch (err: unknown) {
        if (
            typeof err === 'object' &&
            err !== null &&
            'code' in err &&
            'message' in err &&
            'statusCode' in err &&
            (err as { code?: string }).code === 'UNAUTHORIZED'
        ) {
            return sendApiError(err as { code: string; message: string; statusCode: number })
        }
        return sendApiError(
            createApiError(
                'FETCH_RECIPES_ERROR',
                err instanceof Error ? err.message : 'Failed to fetch recipes.',
                500
            )
        )
    }
}