# Specification

## Summary
**Goal:** Build a professional “Automation Agency” platform with authenticated, per-user management of clients, workflows, templates, and run logs.

**Planned changes:**
- Create core information architecture and navigation with pages: Dashboard, Clients, Workflows, Workflow Templates, Runs/Logs, Settings.
- Add Internet Identity sign-in/sign-out and restrict all data access/mutations to the authenticated principal.
- Implement backend models and CRUD for Clients (name, contact email, notes, createdAt, updatedAt) with required-field validation (at least name) and archive/delete.
- Implement backend models and CRUD for Workflows linked to a Client (name, category, status, description, integration type, integration config text fields, createdAt, updatedAt), including status changes and required fields (category, integration type).
- Provide three built-in Workflow Templates (Email Automation, Invoicing Automation, Lead Generation Automation) to prefill a new workflow flow with editable fields and suggested placeholders.
- Build a Workflow Setup UI that conditionally captures Webhook vs Custom Script configuration and persists it without executing external tools.
- Implement Runs/Logs with manual run entry (start/end, status, notes, optional output) and views for per-workflow history and a global runs list; scoped to principal.
- Add Clients search by name; Workflows filtering by category/status; sorting by updatedAt ascending/descending.
- Apply a consistent, distinctive visual theme across all pages using Tailwind and existing UI components.

**User-visible outcome:** Users can sign in with Internet Identity and manage their own clients and automation workflows (including template-based creation and stored integration configurations), record and review run logs, and search/filter/sort lists within a cohesive themed UI.
