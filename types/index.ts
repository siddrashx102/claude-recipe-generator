export type SubscriptionTier = 'free' | 'pro' | 'enterprise'

export type User = {
    id: string
    email: string
    name: string | null
    subscriptionTier: SubscriptionTier
    createdAt: Date
    updatedAt: Date
}

export type Recipe = {
    id: string
    userId: string
    title: string
    description: string
    ingredients: string[]
    instructions: string[]
    cookTime: number
    servings: number
    createdAt: Date
    updatedAt: Date
}

export type GenerateRecipeRequest = {
    ingredients: string[]
    dietaryRestrictions?: string[]
    cuisineType?: string
    cookTime?: number
    servings?: number
}

export type GeneratedRecipePayload = Omit<Recipe, 'id' | 'userId' | 'createdAt' | 'updatedAt'>

export type UpdateRecipePayload = Omit<Recipe, 'id' | 'userId' | 'createdAt' | 'updatedAt'>

export type GenerateRecipeResponse = {
    recipe: GeneratedRecipePayload
    tokensUsed: number
}

export type ApiError = {
    code: string
    message: string
    statusCode: number
}