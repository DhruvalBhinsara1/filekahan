// The old address. Sends every link to the same page on the new one.
export default {
  fetch(request) {
    const { pathname, search } = new URL(request.url);
    // 308: permanent, and keeps POST as POST.
    return Response.redirect('https://filekahan.ai-mcp-server.workers.dev' + pathname + search, 308);
  },
};
