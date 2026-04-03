import dotenv from 'dotenv'
import path from 'node:path'
import { defineConfig } from 'prisma/config'

// to load .env.local
dotenv.config({ path: '.env.local' })

// console.log(process.env.NEXT_PUBLIC_SUPABASE_URL)

export default defineConfig({
    schema: path.join('prisma', 'schema.prisma'),
    datasource: {
        url: process.env.DATABASE_URL
    }
})