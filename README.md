# TanStack Vue Table Project

This project is a TanStack Vue-based table and pivot application scaffold built with Vite.

## Tech Stack (Must)

- Node 16
- Vue 3
- TanStack Query for data fetching and state: `@tanstack/vue-query`
- TanStack Table for table and pivot capabilities: `@tanstack/vue-table`

## Architecture (Must)

We use a **Bounded Context + Four-Layer** structure. New code must be placed in the correct layer:

- `presentation` → UI components, view models, table rendering
- `application` → use cases, query/mutation composables, orchestration
- `domain` → domain models, business rules
- `infrastructure` → adapters implementing application ports

Cross-context sharing is only allowed via `src/shared/`.

## Project Structure

- `src/app/` application shell, plugins, routing, and view composition
- `src/app/views/` view composition only (no business rules, no API calls, no table column construction)
- `src/shared/` shared utilities and cross-cutting concerns
- `src/shared/presentation/tanstack-table/` shared TanStack Table base infrastructure
- `src/shared/permission/` centralized permission model and checks
- `src/contexts/<context>/` bounded contexts with four-layer structure
## Module Map (From Screenshot)

- 0.经营目标管理
- 0.1 渠道目标导入
- 1.OTB管理
- 1.1 季中OTB滚动
- 1.1.1 目标滚动
- 1.1.2 OTB详情
- 1.2 季前OTB
- 2.1.2 目标版本管理
- 2.1.3 目标详情
- 2.1.4 OTB版本管理
- 2.1.5 OTB详情
- 2.CO滚动下单
- 2.1 库存滚动详情
- 2.2 下单报表
- 3.OTB复盘/报表

## TanStack Query Rules (Must)

- All server data fetching uses `useQuery`/`useMutation` or application-layer composables.
- Do not call `fetch`/`axios` directly in views or presentation components.
- A single shared `QueryClient` is provided via `src/app/plugins/vue-query.ts`.

## TanStack Table Rules (Must)

- Use `@tanstack/vue-table` for table, grouping, aggregation, sorting, filtering, and pivot-like flows.
- Table components only render and manage table state. Data is passed in from the application layer.
- Contexts may define domain-specific columns and adapters, but must not duplicate shared table infrastructure.

## Scripts

- `npm run dev` - start Vite dev server
- `npm run build` - build for production
- `npm run preview` - preview production build

## Getting Started

1. Install dependencies: `npm install`
2. Run the dev server: `npm run dev`
