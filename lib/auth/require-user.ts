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
    // const { data, error } = await supabase.auth.getUser(token);
    // const { data, error } = await supabase.auth.signInWithPassword({
    //     email: 'siddrashid0601@gmail.com',
    //     password: '#R8077122874r'
    // })

    const { data, error } = await supabase.auth.signInWithPassword({
        email: 'siddrashid1998@outlook.com',
        password: '#R8077122874r'
    })

    // console.log(data.user);

    if (error || !data.user) {
        throw createApiError('UNAUTHORIZED', 'Invalid or expired token.', 401);
    }

    return data.user
}