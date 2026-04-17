import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { createApiError, sendApiError } from "@/lib/utils/api";
import { requireUser } from "@/lib/auth/require-user";

function isLikelyCuid(id: string) {
    return (typeof id === 'string') && (id.length >= 10)
}

export async function DELETE(
    _request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        console.log("On DELETE Route")

    const { id } = await params

    if (!isLikelyCuid(id)) {
        return sendApiError(
            createApiError('INVALID_ID', 'Recipe id format is invalid.', 400)
        )
    }
    // console.log(await params)
    // console.log(id)

    // const foundRecipe = await 
    // console.log(_request)
    const user = await requireUser(_request)
    // console.log(user)

    const foundRecipe = await prisma.recipe.findFirst({
        where: {id, userId: user.id}
    })

    // console.log(foundRecipe)
    if (!foundRecipe) {
        return sendApiError(
            createApiError('NOT_FOUND', 'Recipe does not exist.', 404)
        )
    }

    const deletedRecipe = await prisma.recipe.delete({
        where: {id, userId: user.id}
    })

    console.log(deletedRecipe)

        return NextResponse.json({ data:  deletedRecipe }, { status: 200 })
    } catch(err: any) {
        console.log(err)

        if (err.code === 'UNAUTHORIZED') return sendApiError(err)

        return sendApiError(
            createApiError('FAILED_DELETE_ROUTE', err?.message ?? 'failed delete route', 500)
        )
    }
}

export async function GET(
    _request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const user = await requireUser(_request)

        // if user missing
        if (!user) {
            return sendApiError(
                createApiError("NOT_FOUND", "User is invalid.", 404)
            )
        }

        const { id } = await params;

        // to check and validate the id format passed in URL
        if (!isLikelyCuid(id)) {
            return sendApiError(
                createApiError('INVALID_ID', 'Recipe id format is invalid.', 400)
            )
        }

        // const recipe = await prisma.recipe.findUnique({ where: { id, userId: user.id } })
        const recipe = await prisma.recipe.findFirst({
            where: { id, userId: user.id }
        })

        if (!recipe) {
            return sendApiError(
                createApiError('NOT_FOUND', 'Recipe not found.', 404)
            )
        }


        return NextResponse.json({ data: recipe }, { status: 200 })
    } catch (err: any) {
        if (err.code === 'UNAUTHORIZED') return sendApiError(err);
        return sendApiError(
            createApiError(
                'FETCH_RECIPE_ERROR',
                err?.message ?? 'failed to fetch recipe',
                500)
        )
    }
}