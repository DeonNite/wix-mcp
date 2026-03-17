# Wix App Copilot Scaffold

This repository now contains a minimal React + Node scaffold for a Wix-connected chatbot that uses OpenAI and the supported Wix auth model for third-party apps.

## What this scaffold does

- Uses a `client/` React app for the chat UI and Wix connection status.
- Uses a `server/` Node API for Wix app-instance OAuth token exchange and OpenAI chat requests.
- Ignores `WIX_API_KEY` entirely. It is not used anywhere in this codebase.
- Stores Wix `instanceId` records locally for development and verifies them by exchanging an app access token against Wix.
- Keeps the chatbot honest about execution: it can plan site-generation work, but it does not claim to have changed a site unless a concrete Wix API action has been implemented.

## Important auth model

For a third-party Wix app like this one, the supported flow is:

1. The user installs your app into their Wix site or dashboard.
2. Wix gives your backend the app instance context.
3. Your backend exchanges `client_id + client_secret + instance_id` for an app access token.
4. Your app performs site-scoped actions with that token.

This scaffold assumes that install flow. It does **not** implement a generic public "Login with Wix account" button, because that is not the primary site-management auth path described in Wix's third-party app docs.

## Current limitation

I did not find a public Wix developer API for one-shot "generate an entire website" from a prompt. The scaffold therefore stops at:

- real Wix app-instance token verification
- OpenAI-powered planning chat
- a server abstraction where concrete Wix write actions can be added later

If you want actual site mutations next, the next step is to pick the exact Wix surfaces you want the chatbot to control, for example CMS collections, blog content, store catalog data, or specific site settings, then wire those APIs into `server/src/lib/wix-api.js`.

## Local development

1. Copy `.env.example` to `.env` if needed and fill the Wix/OpenAI values.
2. Install dependencies:

```bash
npm install
```

3. Start the backend:

```bash
npm run dev:server
```

4. Start the client in another terminal:

```bash
npm run dev:client
```

## Local testing workflow

Until you wire the real Wix installation webhook, use the UI or API to attach an `instanceId` that already belongs to an installed app instance, then click `Verify token`. That performs a real token exchange against Wix and proves the backend can act on that site instance.

## Key endpoints

- `GET /api/health`
- `GET /api/wix/instances`
- `POST /api/wix/instances`
- `POST /api/wix/instances/:instanceId/verify`
- `POST /api/wix/webhooks/app-instance-installed`
- `POST /api/chat`

## Where to extend it

- Add real Wix write operations in `server/src/lib/wix-api.js`
- Replace the local JSON instance store with a database
- Verify Wix webhook signatures before trusting incoming install payloads
- Embed the client inside a Wix dashboard page and forward user-auth context if you need permission-aware actions on behalf of the current Wix user

## Sources used for this scaffold

- Wix OAuth for app instances: <https://dev.wix.com/docs/build-apps/develop-your-app/access/authentication/authenticate-using-oauth>
- Wix authentication overview: <https://dev.wix.com/docs/build-apps/develop-your-app/access/authentication/about-authentication>
- Wix self-hosted app guidance: <https://dev.wix.com/docs/api-reference/articles/platform-overview/about-self-hosted-apps>
- OpenAI Responses API guidance: <https://platform.openai.com/docs/guides/migrate-to-responses>
