# RTG Companion — UI-first staging prototype

No database, API inference tokens, Python backend or persistent Node process. The Worker is a stateless experimental MCP transport for one read-only presentation tool; it is not a production-grade MCP server.

## Run locally
Serve the repository using its existing HTTP launcher and open /apps/companion/index.html. The viewer uses the Character Studio benchmark GLB and existing Three.js, lighting and OrbitControls. No changes to the game entry point.

## Remote test
Publish the companion HTML/JS and the required Character Studio vendor modules, lighting module and benchmark GLB at an HTTPS staging asset root. Verify CORS and that the GLB is served as binary rather than an LFS pointer. Set ASSET_BASE in services/mcp/wrangler.toml to that root. From services/mcp run npx wrangler deploy after authenticating to Cloudflare. Add the resulting /mcp URL in ChatGPT's custom MCP setup if available. Ask it to render the companion waving.

This prototype is public and stateless; do not send private information or add credentials. No Google Sheets integration yet. Do not publish the entire large repo. Prefer a narrowly scoped asset deployment. Validate current host bridge, CSP and MCP protocol compatibility with MCP Inspector before connecting.

## Acceptance checklist
- [ ] Standalone character loads and animates on staging
- [ ] Actual benchmark GLB clips verified
- [ ] Worker deployed and MCP Inspector discovery passes
- [ ] ChatGPT renders the UI resource and plays requested gesture
- [ ] Widget sends an explicit user message through host bridge
- [ ] Fullscreen and conversation-turn persistence tested
- [ ] Facial expressions (not implemented yet)
- [ ] Google Sheets persistence (deferred)
- [ ] Dots integration (deferred)

Do not claim live integration until these tests pass. No private ChatGPT APIs or session tokens. 
