import { z } from "zod";

export const GeneratedRecipeSchema = z.object({
    // title should be a string and with min 1 character
    title: z.string().min(1),
    // same as title
    description: z.string().min(1),
    // ingedients should be an array of string with min 1 character and array itself with atleast 1 item
    ingredients: z.array(z.string().min(1)).min(1),
    // same as ingedients
    instructions: z.array(z.string().min(1)).min(1),
    // cookTime should be a valid positive number
    cookTime: z.number().int().positive(),
    // same as cookTime
    servings: z.number().int().positive()
})

export type GeneratedRecipeSchemaType = z.infer<typeof GeneratedRecipeSchema>;