import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

/** Next.js 16 network boundary. This app does not gate routes here. */
export function proxy(_request: NextRequest) {
  return NextResponse.next()
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)',
  ],
}
