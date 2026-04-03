import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { createApiError, sendApiError } from "@/lib/utils/api";

function isLikelyCuid(id: string) {
    return (typeof id === 'string') && (id.length >= 10)
}

export async function GET(
    _request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;

        // to check and validate the id format passed in URL
        if (!isLikelyCuid(id)) {
            return sendApiError(
                createApiError('INVALID_ID', 'Recipe id format is invalid.', 400)
            )
        }

        const recipe = await prisma.recipe.findUnique({ where: { id } })

        if (!recipe) {
            return sendApiError(
                createApiError('NOT_FOUND', 'Recipe not found.', 404)
            )
        }


        return NextResponse.json({ data: recipe }, { status: 200 })
    } catch(err: any) {
        return sendApiError(
            createApiError(
                'FETCH_RECIPE_ERROR', 
                err?.message ?? 'failed to fetch recipe', 
                500)
        )
    }
}