import { Container } from '@cloudflare/containers';

export { ContainerProxy } from '@cloudflare/containers';

const SCHOOLS_HOST = 'schools.internal';
const INSTANCE = 'main';

interface Env {
  ASSETS: Fetcher;
  SCHOOLS: DurableObjectNamespace<SchoolsContainer>;
  APPLICATIONS: DurableObjectNamespace<ApplicationsContainer>;
}

function schoolsInstance(env: Env): DurableObjectStub<SchoolsContainer> {
  return env.SCHOOLS.get(env.SCHOOLS.idFromName(INSTANCE));
}

function applicationsInstance(env: Env): DurableObjectStub<ApplicationsContainer> {
  return env.APPLICATIONS.get(env.APPLICATIONS.idFromName(INSTANCE));
}

export class SchoolsContainer extends Container<Env> {
  defaultPort = 8092;
  sleepAfter = '15m';
  enableInternet = false;
}

export class ApplicationsContainer extends Container<Env> {
  defaultPort = 8091;
  sleepAfter = '15m';
  enableInternet = false;
  envVars = { SCHOOLS_BASE_URL: `http://${SCHOOLS_HOST}` };
}

// Assigned after the class so the library's static setter registers it.
// A `static outboundByHost = ...` class field would shadow the setter instead.
ApplicationsContainer.outboundByHost = {
  [SCHOOLS_HOST]: (request: Request, env: Env) => schoolsInstance(env).fetch(request),
};

function withoutApiPrefix(request: Request): Request {
  const url = new URL(request.url);
  url.pathname = url.pathname.replace(/^\/api/, '');
  return new Request(url, request);
}

function matches(pathname: string, prefix: string): boolean {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

// A demo of a government-style service: keep it out of search results.
function noIndex(response: Response): Response {
  const headers = new Headers(response.headers);
  headers.set('X-Robots-Tag', 'noindex, nofollow');
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}

/**
 * Static files come from the assets binding. An unknown address gets the app shell
 * with a 404 status, and the app renders its "Page not found" page.
 */
async function serveAsset(request: Request, env: Env): Promise<Response> {
  const response = await env.ASSETS.fetch(request);
  if (response.status !== 404 || request.method !== 'GET') {
    return response;
  }
  const shell = await env.ASSETS.fetch(new Request(new URL('/', request.url)));
  return new Response(shell.body, { status: 404, headers: shell.headers });
}

async function route(request: Request, env: Env): Promise<Response> {
  const { pathname } = new URL(request.url);
  if (matches(pathname, '/api/schools')) {
    return schoolsInstance(env).fetch(withoutApiPrefix(request));
  }
  if (matches(pathname, '/api/applications')) {
    return applicationsInstance(env).fetch(withoutApiPrefix(request));
  }
  if (pathname.startsWith('/api/')) {
    return new Response('Not found', { status: 404 });
  }
  return serveAsset(request, env);
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    return noIndex(await route(request, env));
  },
} satisfies ExportedHandler<Env>;
