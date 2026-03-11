import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
    // Todos os bloqueios de rotas agora são feitos via Client-Side (useEffect) 
    // nos componentes e Layouts correspondentes, pois o Supabase local armazena o token no localStorage e não em cookies visíveis para o middleware Next.js.
    return NextResponse.next();
}

export const config = {
    // Empty matcher since we rely on client-side protection
    matcher: [],
};
