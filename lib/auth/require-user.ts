import { NextRequest } from "next/server";
import { createApiError } from "@/lib/utils/api";
import { getSupabaseServerClient } from '@/lib/auth/supabase-server';

export async function requireUser(request: NextRequest) {
    const auth = request.headers.get('authorization')
    if (!auth?.startsWith('Bearer ')) {
        throw createApiError('UNAUTHORIZED', 'Missing bearer token.', 401);
    }

    const token = auth.replace('Bearer ', '');
    const supabase = getSupabaseServerClient();
    const { data, error } = await supabase.auth.getUser(token);

    if (error || !data.user) {
        throw createApiError('UNAUTHORIZED', 'Invalid or expired token.', 401);
    }

    return data.user
}