# Wix MCP Server For Prompt-To-Site Creation

This repository is now structured as a backend-first MCP server instead of a browser chatbot scaffold.

The previous business logic was built around Wix app-instance OAuth for installed third-party apps. That is the wrong center of gravity for your goal here. A server that helps an AI client create Wix websites from prompts needs to:

- expose MCP tools instead of a React chat UI
- plan site creation from a natural-language prompt
- call Wix's `Create Project` API with the correct auth model
- stay explicit about the gap between "create a new site shell from a template" and "fully author every page from the prompt"

## What Changed

- `server/src/index.js` now starts a stdio MCP server.
- The server exposes tools for:
  - inspecting auth state
  - listing supported Wix templates
  - listing Wix app IDs
  - planning a site from a prompt
  - calling Wix APIs directly
  - creating a Wix project from template + app IDs
  - planning and creating a Wix project from a prompt in one step
- The old `instanceId` store, install-webhook flow, and app-instance token exchange have been removed from the runtime path.

## Auth Model

This repo now separates Wix auth into the two modes that actually matter for this use case:

1. `WIX_CREATE_PROJECT_BEARER_TOKEN`

Used for `Create Project` and other bearer-token Wix API calls.

Important: per Wix's current docs, `Create Project` requires Wix app or Wix user identity. This server does not try to mint that token for you. It expects you to provide a valid bearer token through the environment.

2. `WIX_API_KEY`

Used for generic admin API calls to Wix endpoints that support API key auth. When the target API expects account or site scoping, the server also sends `wix-account-id` or `wix-site-id`.

Important: the server does not assume that an API key can create projects. `wix_create_project` always uses bearer-token auth because that is what Wix documents for that endpoint.

## What "Create Website From Prompt" Means Here

The Wix `Create Project` flow can create a starter project from:

- a project type, currently `WIX`
- an official template ID
- optional first-party app IDs to preinstall

That means this server can reliably do the following:

- read a prompt
- infer a business type, goals, pages, style, template, and app set
- produce a concrete `Create Project` payload
- call Wix to create the starter site when `confirmCreate=true` and `dryRun=false`

It does not claim to do this automatically:

- write every final section, page, SEO field, image, and block layout from the prompt
- fully recreate the behavior of the official Wix MCP server

Those deeper mutations would need additional Wix APIs or editor automation after project creation.

## Available Tools

- `wix_auth_status`
- `wix_list_templates`
- `wix_list_apps`
- `wix_plan_site`
- `wix_call_api`
- `wix_create_project`
- `wix_create_site_from_prompt`

`wix_create_project` and `wix_create_site_from_prompt` are safe by default. They stay in dry-run mode unless both of these are true:

- `dryRun=false`
- `confirmCreate=true`

`wix_call_api` also blocks mutating requests unless `confirmWrite=true`.

## Environment

Copy `.env.example` to `.env` and fill what you need.

Minimum useful setup for planning only:

```bash
OPENAI_API_KEY=...
```

To create Wix projects:

```bash
OPENAI_API_KEY=...
WIX_CREATE_PROJECT_BEARER_TOKEN=...
```

To call admin APIs that support API key auth:

```bash
WIX_API_KEY=...
WIX_ACCOUNT_ID=...
```

## Run

Install dependencies:

```bash
npm install
```

Start the MCP server:

```bash
npm run dev:mcp
```

Or:

```bash
npm run start:mcp
```

## Example MCP Flow

1. Call `wix_plan_site` with:

```json
{
  "prompt": "Create a clean consulting-services Wix site with a homepage, services section, about section, lead capture form, and concise SEO copy."
}
```

2. Review the suggested template, app IDs, and payload.

3. Call `wix_create_site_from_prompt` with:

```json
{
  "prompt": "Create a clean consulting-services Wix site with a homepage, services section, about section, lead capture form, and concise SEO copy.",
  "dryRun": false,
  "confirmCreate": true
}
```

If `WIX_CREATE_PROJECT_BEARER_TOKEN` is configured and valid, the server will send a real `POST /funnel/projects/v1/create` call to Wix.

## Notes

- The `client/` folder is left in the repo, but it is no longer the primary integration path.
- The planner uses OpenAI when configured and falls back to heuristics otherwise.
- Template IDs and Wix app IDs are curated from current Wix docs so the planner has stable choices for project creation.

## References

- [Wix MCP server overview](https://www.wix.com/studio/developers/mcp-server)
- [Wix headless authentication overview](https://dev.wix.com/docs/go-headless/develop-your-project/self-managed-headless/authentication/about-authentication)
- [Wix OAuth authentication overview](https://dev.wix.com/docs/go-headless/develop-your-project/self-managed-headless/authentication/oauth/about-oauth-authentication)
- [Create a client for Wix OAuth](https://dev.wix.com/docs/go-headless/develop-your-project/self-managed-headless/authentication/oauth/create-a-client-for-authentication-with-oauth)
- [Make REST API calls using Wix OAuth](https://dev.wix.com/docs/go-headless/develop-your-project/self-managed-headless/authentication/oauth/make-rest-api-calls-using-oauth)
- [Create Project API reference](https://dev.wix.com/docs/api-reference/account-level/sites/projects/create-project)
- [Wix project sample flows](https://dev.wix.com/docs/api-reference/account-level/sites/projects/sample-flows)
- [Wix site template IDs](https://dev.wix.com/docs/api-reference/account-level/sites/projects/site-template-ids)
