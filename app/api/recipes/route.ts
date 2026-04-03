import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db/prisma'
import { createApiError, sendApiError } from '@/lib/utils/api';

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url)

        const page = Math.max((Number(searchParams.get('page') ?? '1')), 1)
        const limit = Math.min(Math.max(Number(searchParams.get('limit') ?? '10'), 1), 50)
        const skip = (page - 1) * limit

        // const recipe = await prisma.recipe.findMany();

        const [recipes, total] = await Promise.all(
            [
                prisma.recipe.findMany({
                    orderBy: { createdAt: 'desc' },
                    skip,
                    take: limit
                }),
                prisma.recipe.count()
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
    } catch (err: any) {
        return sendApiError(
            createApiError('FETCH_RECIPES_ERROR', err?.message ?? 'Failed to fetch recipes.', 500)
        )
    }
}