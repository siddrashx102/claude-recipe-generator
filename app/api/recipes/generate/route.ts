import { sendApiError, createApiError } from "@/lib/utils/api";
import { GenerateRecipeRequest, GenerateRecipeResponse } from "@/types";
import { NextResponse, NextRequest } from "next/server";
import { generateFromClaude } from "@/lib/api/anthropic";
import { GeneratedRecipeSchema } from "@/lib/api/recipe-schema";
import { prisma } from "@/lib/db/prisma";
import { requireUser } from "@/lib/auth/require-user";


export async function POST(request: NextRequest) {
    try {
        // authenticating user
        const user = await requireUser(request)

        const body: GenerateRecipeRequest = await request.json();

        if (!body.ingredients || body.ingredients.length === 0) {
            return sendApiError(
                createApiError('INVALID_INPUT', 'ingredients[] is required', 400)
            )
        }
        // const title = `${body.ingredients[0]} Surprise Bowl`

        // const response: GenerateRecipeResponse = {
        //     recipe: {
        //         title: `${body.ingredients[0]} Surprise Bowl`,
        //         description: 'Quick mock recipe',
        //         ingredients: body.ingredients,
        //         instructions: ['Mix ingredients', 'Cook 20 minutes'],
        //         cookTime: 20,
        //         servings: 2
        //     },
        //     tokensUsed: 0
        // }

        const prompt = `Compose a JSON recipe using these ingredients: ${body.ingredients.join(', ')}.
                        Return a valid JSON with keys: title, description, ingredients (array), instructions (array), cookTime (number with unit in minutes), servings (number).`;

        const aiResponse = await generateFromClaude(prompt)


        type ContentBlock = NonNullable<typeof aiResponse.raw.content>[number];
        type TextContentBlock = Extract<ContentBlock, { type: "text" }>;
        // console.log(aiResponse.raw.content[0].text)
        // console.log(aiResponse.raw.content)

        let parsed: any;
        try {
            const textBlock = aiResponse.raw.content.find(
                (block): block is TextContentBlock => block.type === 'text'
            )

            // console.log(textBlock.text)

            if (!textBlock) {
                return sendApiError(
                    createApiError("PARSE_ERROR", "Model did not return text output.", 502)
                )
            }

            parsed = JSON.parse(textBlock.text.replace(/```(?:json)?\s*([\s\S]*?)```/g, '$1').trim());
            // console.log(parsed)
            const validated = GeneratedRecipeSchema.safeParse(parsed)

            if (!validated.success) {
                return sendApiError(
                    createApiError("PARSE_ERROR", "Model output failed schema validation.", 502)
                )
            }

            const recipe = validated.data;

            await prisma.recipe.create({
                data: {
                    userId: user.id,
                    title: recipe.title ?? 'Untitled Recipe',
                    description: recipe.description ?? '',
                    ingredients: recipe.ingredients ?? [],
                    instructions: recipe.instructions ?? [],
                    cookTime: recipe.cookTime ?? 30,
                    servings: recipe.servings ?? 2,
                }
            })

            const response: GenerateRecipeResponse = {
                recipe: {
                    title: recipe.title ?? 'Untitled Recipe',
                    description: recipe.description ?? '',
                    ingredients: recipe.ingredients ?? [],
                    instructions: recipe.instructions ?? [],
                    cookTime: recipe.cookTime ?? 30,
                    servings: recipe.servings ?? 2
                },
                tokensUsed: aiResponse.raw.usage.input_tokens + aiResponse.raw.usage.output_tokens
            }

            return NextResponse.json(response, { status: 200 })
        } catch (e) {
            // console.log(e)
            return sendApiError(createApiError('PARSE_ERROR', 'Model did not return valid JSON.', 502))
        }
        // return {}
    } catch (err: any) {
        // console.log(err)
        if (err.code === 'UNAUTHORIZED') {
            return sendApiError(err)
        }
        return sendApiError(
            createApiError('GENERATION_ERROR', err.message ?? 'Unknown error occured', 500)
        )
    }
}