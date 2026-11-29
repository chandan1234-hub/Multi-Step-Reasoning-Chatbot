# AI Chatbot

An AI chatbot project planned to grow through four capability levels. Each
level adds a distinct kind of query handling, conversation context, or tool
use, so the system can be built and evaluated incrementally rather than
starting with an unrestricted agent.

## Project structure

```text
frontend/   React + Vite JavaScript application
backend/    Planned Fastify + JavaScript API
```

The frontend is scaffolded with a starter screen and feature-oriented source
folders. The backend currently has its source and test directory structure;
its Fastify application and API are not implemented yet.

## Capability roadmap

### Level 1 — Direct answers

Handle straightforward, single-turn questions that can be answered from the
user's current message and the model's available knowledge.

- Accept a message and return one clear response.
- Handle greetings, simple explanations, and basic follow-up prompts without
  relying on earlier turns.
- Do not call external tools or perform actions.
- If a question is unclear or outside the assistant's scope, ask for
  clarification or say what cannot be answered reliably.

**Goal:** establish a dependable chat request/response flow and a baseline for
answer quality, latency, and error handling.

### Level 2 — Context-aware conversations

Handle queries that depend on earlier messages in the same conversation.

- Keep conversation history scoped to the correct user and conversation.
- Resolve references such as "that", "the previous option", and follow-up
  questions using relevant prior turns.
- Ask a clarifying question when context is insufficient or ambiguous.
- Apply conversation and token limits so long sessions remain manageable.
- Still answer from the conversation and model context; do not take external
  actions.

**Goal:** make the chatbot useful for coherent, multi-turn discussions while
keeping context isolated and predictable.

### Level 3 — Bounded tool use

Handle requests that require current information or a supported operation
outside the model, using explicitly registered tools.

- Select from an allow-listed set of tools with typed, validated inputs.
- Make a bounded tool call, check its result, and explain the outcome in
  natural language.
- Handle unavailable tools, invalid results, and timeouts without inventing
  successful outcomes.
- Request user confirmation before tools that create, modify, send, or delete
  data.
- Keep authorization and secret-bearing operations on the backend.

**Goal:** answer questions and complete narrow tasks that cannot be handled by
text generation alone, with clear limits on what the assistant can do.

### Level 4 — Multi-step reasoning and orchestration

Handle complex requests that need decomposition, multiple dependent steps, or
more than one tool.

- Break a request into bounded steps, identify prerequisites, and select
  suitable tools for each step.
- Execute independent read-only steps concurrently when safe; run dependent
  steps in order.
- Use tool results to determine the next step, detect missing information, and
  ask the user when a decision or confirmation is needed.
- Enforce limits for tool count, retries, time, permissions, and cost; stop
  safely when a limit is reached.
- Summarize the result, relevant sources, and actions taken. Provide a concise
  explanation of the approach rather than exposing private internal
  chain-of-thought.

**Goal:** support complex, multi-part tasks while keeping execution observable,
bounded, and under user control.

## How levels build on each other

| Level | Query complexity | Conversation context | Tool behavior |
| --- | --- | --- | --- |
| 1 | Simple, self-contained | Current message | None |
| 2 | Follow-ups and references | Relevant conversation history | None |
| 3 | Requests needing external data or a supported action | Conversation history | One bounded, validated tool operation |
| 4 | Multi-part tasks with dependencies | Conversation history plus task state | Multiple orchestrated calls with limits and approval gates |

Each level should preserve the reliability and safety requirements of the
previous levels. Advancement should be based on tests for answer quality,
context handling, tool correctness, failure recovery, authorization, and
resource limits—not just on the ability to call a model or tool.

## Planned stack

- **Frontend:** React and Vite, using JavaScript.
- **Backend:** Node.js and Fastify, using JavaScript.
- **AI integration:** a backend-managed model/provider integration, to be
  selected and configured during implementation.

The browser should communicate with the backend API rather than holding model
provider credentials or calling privileged tools directly.

## Frontend development

```sh
cd frontend
npm install
npm run dev
```

Build and check the frontend with:

```sh
cd frontend
npm run build
npm run lint
```

## Current status

The React/Vite frontend scaffold is in place and has a starter screen. The
backend directory structure is prepared for a Fastify implementation, but the
server, chat API, model integration, and the four capability levels remain to
be built.
