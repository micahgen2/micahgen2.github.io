// curl easter egg uwu
// If someone fetches the homepage with curl or wget, greet them with
// ASCII art instead of raw HTML. Browsers, crawlers, social preview
// fetchers, /api/* and every non-GET request pass through untouched.

const EGG = `
  +----------------------------------+
  |  >_                              |
  +----------------------------------+

     micah's website uwu (˶ᵔᵕᵔ˶)

  you curled my site. respect. hehe >w<

  the real site is pink and much prettier
  in a browser, but since you're here:

    web     https://micahgen2.com
    git     https://git.micahgen2.com
    files   https://files.micahgen2.com
    bsky    @micahgen2.com

  thanks for stopping by, terminal gremlin :3
`;

export async function onRequest(context) {
  const { request } = context;
  const url = new URL(request.url);
  const ua = request.headers.get("user-agent") || "";

  const isHome = url.pathname === "/" || url.pathname === "/index.html";
  const isTerminal = /^(curl|wget)\//i.test(ua.trim());

  if (request.method === "GET" && isHome && isTerminal) {
    return new Response(EGG, {
      status: 200,
      headers: { "content-type": "text/plain; charset=utf-8" },
    });
  }

  return context.next();
}
