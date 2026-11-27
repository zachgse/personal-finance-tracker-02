# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 1. Project Overview

This is a Next.js 16 finance tracker application using the App Router pattern.

The application allows users to track their savings and expenses through a dashboard and transaction management interface.

### Core Features

- Dashboard displaying financial summaries and charts.
- Transaction management for Savings and Expenses.
- Adding transactions through a modal.
- Transaction history and filtering.
- Category-based transaction organization.
- Responsive dashboard layout.

### Technology Stack

- Next.js 16 (App Router)
- React
- TypeScript
- Tailwind CSS v4
- Firebase Cloud Firestore
- Firebase Client SDK
- React Hook Form
- Zod
- Motion
- React Toastify
- Radix UI React Icons

### UI / UX Overview

- Dashboard-style interface.
- Two-column layout on large screens (lg and above).
- Collapsible sidebar overlay on medium screens and below.
- White layout background.
- Approximately 20px general padding.
- Black primary button color.
- Rounded-md button styling.
- Motion animations for meaningful UI interactions.

Refer to the Coding Agent for detailed UI implementation guidelines.

## 2. Agent Responsibilities

This project uses specialized agents to organize development tasks.

### Coding Agent

Responsible for frontend and application development.

Responsibilities:
- Builds pages and reusable components.
- Implements forms and UI interactions.
- Manages local UI state.
- Implements application functionality.
- Integrates application functionality with Firebase.
- Handles TypeScript and React-related bugs.
- Implements responsive layouts and animations.

### Database Agent

Responsible for Firebase Firestore architecture.

Responsibilities:
- Defines collection structures and document schemas.
- Maintains database architecture and data integrity.
- Designs Firestore Security Rules.
- Optimizes queries and indexes.
- Documents database structures and relationships.
- Coordinates database requirements with the Coding Agent.

## 3. Agent Delegation Guidelines

- Delegate UI and application implementation to the Coding Agent.
- Delegate database architecture and schema changes to the Database Agent.
- For tasks involving both agents, establish database requirements and schemas before application implementation.
- The Coding Agent must follow the established database schema.
- The Database Agent must communicate schema changes that affect application functionality.
- Avoid assigning overlapping responsibilities.
- Do not allow agents to independently redesign established architecture without coordination.


## 3.1 Agent Execution and Orchestration

Claude Code acts as the primary orchestrator.

### General Rules

- Actively use specialized agents when a task falls within their responsibilities.
- Do not perform specialized agent responsibilities yourself when an appropriate agent is available and delegation is beneficial.
- The orchestrator remains responsible for the overall implementation and final verification.
- Do not delegate simple tasks unnecessarily.

### Delegation Workflow

For every new development request:

1. Analyze the requested functionality.
2. Identify the affected application layers.
3. Determine which specialized agents are required.
4. Break the task into clearly defined responsibilities.
5. Delegate independent tasks to their respective agents.
6. Wait for required outputs before proceeding with dependent tasks.
7. Integrate the agents' implementations.
8. Review the resulting code for consistency.
9. Run appropriate verification commands.
10. Report completed work, changes, and remaining issues.

### Multi-Agent Coordination

When a task requires both Coding and Database Agents:

1. Delegate database requirements and schema design to the Database Agent.
2. Review and establish the proposed schema.
3. Once the schema is established, delegate application implementation to the Coding Agent.
4. Ensure the Coding Agent follows the established database design.
5. Request changes from the Database Agent if implementation reveals database issues.

### Parallel Execution

- Parallelize independent tasks whenever possible.
- Do not parallelize tasks that depend on unfinished implementations.
- Avoid having multiple agents modify the same files simultaneously.
- Communicate relevant findings and implementation constraints between agents.

### Final Responsibility

The orchestrator must:
- Review all agent outputs.
- Resolve integration conflicts.
- Verify TypeScript and build correctness.
- Ensure the implementation follows CLAUDE.md.
- Provide a concise implementation summary.

## 4. Architecture Guidelines

### Next.js

- Use the App Router.
- Follow Server Components by default.
- Use Client Components only when interactivity or browser APIs are required.
- Use Server Actions or Route Handlers when appropriate.
- Keep business logic separate from UI components.
- Avoid unnecessary abstractions and duplicated logic.

### TypeScript

- Maintain strict type safety.
- Avoid using `any`.
- Define reusable interfaces and types.
- Avoid unnecessary type assertions.
- Keep shared data structures consistent across the application.

### Firebase

- Use Firebase Cloud Firestore as the primary database.
- Use the Firebase Client SDK.
- Do not use Firebase Admin SDK.
- Reuse the existing Firebase initialization.
- Follow the established Firestore schema.
- Use Firestore-generated document IDs.
- Use `serverTimestamp()` for creation timestamps.
- Follow configured Firestore Security Rules.
- Do not introduce authentication without explicit approval.

### Data Handling

- The application currently supports Saving and Expense transaction types.
- Both transaction types should follow the established transaction schema.
- Handle empty collections gracefully.
- Avoid assuming that transaction records already exist.
- Do not fabricate database records when Firestore is empty.
- Do not silently bypass Firebase configuration or database errors.
- Keep dashboard calculations consistent with transaction records.

### Security

- Never expose private credentials or privileged secrets.
- Do not introduce unrestricted public Firestore access.
- Do not weaken Security Rules to bypass permission errors.
- Remember that unauthenticated Firestore access has security limitations.
- App Check is not a replacement for authorization.

## 5. Project Structure

The project follows the Next.js App Router architecture.

Key directories:

- `app/` — Next.js App Router pages and layouts.
  - `app/page.tsx` — Main dashboard.
  - `app/transactions/page.tsx` — Transaction history and management.
- `components/` — Reusable UI components.
  - `Button`
  - `Loading`
  - `Sidebar`
- `lib/` — Shared application logic and Firebase initialization.
- `utils/` — Helper functions and utilities.
- `.claude/agents/` — Specialized agent definitions.

Follow the existing folder structure and conventions.

Do not create unnecessary directories or reorganize existing files without justification.

## 6. Coding Standards

- Write clean, readable, and maintainable code.
- Prioritize reusable components and functions.
- Follow existing naming conventions.
- Avoid unnecessary dependencies.
- Do not install packages without approval.
- Avoid modifying unrelated files.
- Handle loading, error, and empty states appropriately.
- Ensure responsive behavior across supported screen sizes.

## 7. Testing and Verification

- Inspect the existing testing setup before writing tests.
- Do not assume a testing framework is installed.
- Do not introduce testing dependencies without approval.
- Verify TypeScript correctness.
- Check for potential build errors after implementation.
- Do not claim tests or builds passed unless they were actually executed.

## 8. Commands

The project uses pnpm as the package manager.

Available scripts:

- `pnpm dev` — Start the development server.
- `pnpm build` — Build the production application.
- `pnpm start` — Start the production server.
- `pnpm lint` — Run ESLint.

Do not use npm or yarn unless explicitly requested.

## 9. Important References

- `README.md` — Project overview and setup instructions.
- `package.json` — Dependencies and available scripts.
- `tsconfig.json` — TypeScript configuration and path aliases.
- `next.config.ts` — Next.js configuration.
- `.claude/agents/` — Specialized agent instructions.
