# AI Chatbot frontend

React application built with Vite and JavaScript.

## Development

```sh
npm install
npm run dev
```

Run `npm run build` to create the production bundle and `npm run preview` to
serve that bundle locally.

## Source structure

```text
src/
  app/                 Application shell and app-level styles
  assets/              Imported static assets
  components/
    layout/            Shared page layout components
    ui/                Reusable interface components
  features/
    chat/              Chat feature components and logic
    conversations/     Conversation list and history
    settings/          User settings
  hooks/               Shared React hooks
  lib/                 Third-party integrations and shared setup
  pages/               Page-level views
  services/api/         Backend API client and endpoint modules
  store/               Client-side state
  styles/              Global styles and design tokens
  utils/               Shared utility functions
```
