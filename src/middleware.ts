import { NextFetchEvent, NextRequest, NextResponse } from 'next/server';
import { API_PREFIX, BASE_API_URL } from './auth/urls';
import { CONTENT_FREE_MAX_COUNT, PLAN_TYPES } from './constants/plan';
import { ADMIN_PATHS, AUTH_PATHS, CONTENT_CREATE_PATH, ENTERPRISE_EXCLUDE_PATHS, PRO_PATHS } from './constants/routes';
import { COOKIE_XROID_ACCESS_TOKEN_KEY, COOKIE_XROID_REFRESH_TOKEN_KEY } from './configs/constants';

const fetchStudio = async (token: string) => {
    const response = await fetch(`${BASE_API_URL}/v2/studios/info`, {
        method: 'GET',
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
    return response;
};

const fetchRefreshToken = async (refreshToken: string) => {
    const request = new Request(`${API_PREFIX}/v2/refresh`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ refresh_token: refreshToken }),
    });
    const response = await fetch(request);
    return response.json();
};

export async function middleware(request: NextRequest, _next: NextFetchEvent) {
    try {
        const { pathname } = request.nextUrl;
        let token = request.cookies?.get(COOKIE_XROID_ACCESS_TOKEN_KEY)?.value;
        const refreshToken = request.cookies?.get(COOKIE_XROID_REFRESH_TOKEN_KEY)?.value;
        if (token) {
            let studioResponse = await fetchStudio(token);

            if (studioResponse?.status == 401) {
                const tokenNew = await fetchRefreshToken(refreshToken);
                studioResponse = await fetchStudio(tokenNew?.accessToken);
            }

            // if(AUTH_PATHS.includes(pathname)) {
            //     return NextResponse.redirect(new URL('/', request.nextUrl.clone()));
            // }

            const { data: studio } = await studioResponse.json();

            if ([PLAN_TYPES.ENTERPRISE].includes(studio?.plan) && ENTERPRISE_EXCLUDE_PATHS.includes(pathname)) {
                return NextResponse.redirect(new URL('/', request.nextUrl.clone()));
            }

            if (
                [PLAN_TYPES.FREE].includes(studio?.plan) &&
                pathname == CONTENT_CREATE_PATH &&
                studio?.contentCount >= CONTENT_FREE_MAX_COUNT
            ) {
                return NextResponse.redirect(new URL('/403', request.nextUrl.clone()));
            }

            if ([PLAN_TYPES.FREE, PLAN_TYPES.PLUS].includes(studio?.plan) && PRO_PATHS.includes(pathname)) {
                return NextResponse.redirect(new URL('/403', request.nextUrl.clone()));
            }

            if (![PLAN_TYPES.ADMIN].includes(studio?.plan) && ADMIN_PATHS.includes(pathname)) {
                return NextResponse.redirect(new URL('/403', request.nextUrl.clone()));
            }

            return NextResponse.next();
        } 

        // if(AUTH_PATHS.includes(pathname)) {
            return NextResponse.next();
        // }

        // return NextResponse.redirect(new URL('/auth/login', request.nextUrl.clone()));

    } catch (e) {
        console.log(e);
    }
}

export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - api (API routes)
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico, sitemap.xml, robots.txt (metadata files)
         */
        '/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)',
    ],
};
