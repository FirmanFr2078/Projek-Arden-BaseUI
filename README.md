
```
arden-v.4
├─ AGENTS.md
├─ CLAUDE.md
├─ components.json
├─ docs
│  └─ ai-blueprint
│     ├─ 00-START-HERE.md
│     ├─ 01-ARCHITECTURE-AND-FEATURE-FLOW.md
│     ├─ 02-SECURITY-ACTIVITY-AND-DATA.md
│     ├─ 03-CONFIGURATION-UI-AND-DECISIONS.md
│     └─ 04-PROJECT-RECAP-AND-V3-MIGRATION.md
├─ eslint.config.mjs
├─ next.config.ts
├─ package.json
├─ pnpm-lock.yaml
├─ pnpm-workspace.yaml
├─ postcss.config.mjs
├─ prisma
│  ├─ migrations
│  │  ├─ 20260913072921_add_user_session_version
│  │  │  └─ migration.sql
│  │  ├─ 20261020021307_directory_class_identity
│  │  │  └─ migration.sql
│  │  ├─ 20261225092930_add_menstrual_reference_source
│  │  │  └─ migration.sql
│  │  ├─ 20261226071601_rename_menstruation_settings_to_flow_settings
│  │  │  └─ migration.sql
│  │  ├─ 20261230041559_add_integration_bridges
│  │  │  └─ migration.sql
│  │  └─ migration_lock.toml
│  ├─ prisma-minimal-connection-string.ts
│  ├─ prisma-minimal.ts
│  ├─ schema.prisma
│  ├─ seed.ts
│  ├─ seeders
│  │  └─ user-seeder.ts
│  └─ test-prisma.ts
├─ prisma.config.ts
├─ public
│  ├─ file.svg
│  ├─ globe.svg
│  ├─ icon.ico
│  ├─ lottie
│  │  └─ cloud.lottie
│  ├─ next.svg
│  ├─ vercel.svg
│  └─ window.svg
├─ README.md
├─ src
│  ├─ app
│  │  ├─ (auth)
│  │  │  ├─ layout.tsx
│  │  │  └─ login
│  │  │     └─ page.tsx
│  │  ├─ (dekstop)
│  │  │  ├─ dashboard
│  │  │  │  ├─ bridges
│  │  │  │  │  └─ page.tsx
│  │  │  │  ├─ directory
│  │  │  │  │  ├─ classes
│  │  │  │  │  │  ├─ loading.tsx
│  │  │  │  │  │  └─ page.tsx
│  │  │  │  │  ├─ students
│  │  │  │  │  │  ├─ loading.tsx
│  │  │  │  │  │  └─ page.tsx
│  │  │  │  │  └─ users
│  │  │  │  │     ├─ loading.tsx
│  │  │  │  │     └─ page.tsx
│  │  │  │  ├─ globals
│  │  │  │  │  └─ page.tsx
│  │  │  │  ├─ loading.tsx
│  │  │  │  ├─ page.tsx
│  │  │  │  ├─ phases
│  │  │  │  │  └─ page.tsx
│  │  │  │  └─ planning
│  │  │  │     └─ page.tsx
│  │  │  └─ layout.tsx
│  │  ├─ api
│  │  │  ├─ auth
│  │  │  │  ├─ heartbeat
│  │  │  │  │  └─ route.ts
│  │  │  │  ├─ login
│  │  │  │  │  └─ route.ts
│  │  │  │  ├─ logout
│  │  │  │  │  └─ route.ts
│  │  │  │  └─ session
│  │  │  │     └─ route.ts
│  │  │  ├─ classes
│  │  │  │  ├─ route.ts
│  │  │  │  └─ [id]
│  │  │  │     └─ route.ts
│  │  │  ├─ cron
│  │  │  │  └─ sync-integration
│  │  │  │     └─ route.ts
│  │  │  ├─ flow
│  │  │  │  └─ route.ts
│  │  │  ├─ geographic
│  │  │  │  └─ route.ts
│  │  │  ├─ integration
│  │  │  │  ├─ confirm
│  │  │  │  │  └─ route.ts
│  │  │  │  └─ route.ts
│  │  │  ├─ planning
│  │  │  ├─ qr
│  │  │  │  ├─ logo
│  │  │  │  │  └─ route.ts
│  │  │  │  └─ route.ts
│  │  │  ├─ routine
│  │  │  │  └─ route.ts
│  │  │  ├─ students
│  │  │  │  ├─ export
│  │  │  │  │  └─ route.ts
│  │  │  │  ├─ import
│  │  │  │  │  └─ route.ts
│  │  │  │  ├─ route.ts
│  │  │  │  └─ [id]
│  │  │  │     └─ route.ts
│  │  │  └─ users
│  │  │     ├─ route.ts
│  │  │     └─ [id]
│  │  │        ├─ reset-password
│  │  │        │  └─ route.ts
│  │  │        ├─ revoke-sessions
│  │  │        │  └─ route.ts
│  │  │        └─ route.ts
│  │  ├─ docs
│  │  │  └─ page.tsx
│  │  ├─ favicon.ico
│  │  ├─ globals.css
│  │  ├─ layout.tsx
│  │  ├─ page.tsx
│  │  └─ team
│  │     └─ page.tsx
│  ├─ components
│  │  ├─ auth
│  │  │  ├─ connections-button.tsx
│  │  │  └─ login-form.tsx
│  │  ├─ dashboard
│  │  │  ├─ app-sidebar.tsx
│  │  │  ├─ bridges
│  │  │  │  └─ integration
│  │  │  │     └─ integration-view.tsx
│  │  │  ├─ dashboard-shell.tsx
│  │  │  ├─ directory
│  │  │  │  ├─ classes
│  │  │  │  │  └─ classes-view.tsx
│  │  │  │  ├─ password-field.tsx
│  │  │  │  ├─ record-delete-dialog.tsx
│  │  │  │  ├─ record-form-dialog.tsx
│  │  │  │  ├─ record-table.tsx
│  │  │  │  ├─ students
│  │  │  │  │  ├─ student-import-dialog.tsx
│  │  │  │  │  └─ students-view.tsx
│  │  │  │  └─ users
│  │  │  │     ├─ presence-indicator.tsx
│  │  │  │     ├─ reset-password-dialog.tsx
│  │  │  │     ├─ role-badge.tsx
│  │  │  │     ├─ user-actions-menu.tsx
│  │  │  │     ├─ user-avatar.tsx
│  │  │  │     ├─ users-summary-cards.tsx
│  │  │  │     └─ users-view.tsx
│  │  │  ├─ globals
│  │  │  │  ├─ geographic
│  │  │  │  │  ├─ city-combobox.tsx
│  │  │  │  │  ├─ geographic-form.tsx
│  │  │  │  │  ├─ geographic-preview.tsx
│  │  │  │  │  └─ geographic-view.tsx
│  │  │  │  └─ qr
│  │  │  │     ├─ qr-generator-form.tsx
│  │  │  │     ├─ qr-generator-preview.tsx
│  │  │  │     └─ qr-generator-view.tsx
│  │  │  ├─ header.tsx
│  │  │  ├─ nav-group.tsx
│  │  │  ├─ nav-role.tsx
│  │  │  ├─ nav-user.tsx
│  │  │  ├─ phases
│  │  │  │  └─ flow
│  │  │  │     └─ flow-view.tsx
│  │  │  ├─ planning
│  │  │  │  └─ routine
│  │  │  │     └─ routine-view.tsx
│  │  │  └─ user-avatar.tsx
│  │  ├─ keyboard-focus-mode.tsx
│  │  ├─ landing
│  │  │  ├─ footer.tsx
│  │  │  ├─ header.tsx
│  │  │  ├─ home
│  │  │  │  ├─ features.tsx
│  │  │  │  ├─ hero.tsx
│  │  │  │  ├─ tech-stack.tsx
│  │  │  │  ├─ vision.tsx
│  │  │  │  └─ workflow.tsx
│  │  │  └─ vanta.tsx
│  │  ├─ logo.tsx
│  │  └─ ui
│  │     ├─ alert-dialog.tsx
│  │     ├─ avatar.tsx
│  │     ├─ badge.tsx
│  │     ├─ breadcrumb.tsx
│  │     ├─ button.tsx
│  │     ├─ checkbox.tsx
│  │     ├─ collapsible.tsx
│  │     ├─ dialog.tsx
│  │     ├─ dropdown-menu.tsx
│  │     ├─ input.tsx
│  │     ├─ item.tsx
│  │     ├─ label.tsx
│  │     ├─ number-stepper.tsx
│  │     ├─ progress.tsx
│  │     ├─ scroll-area.tsx
│  │     ├─ select.tsx
│  │     ├─ separator.tsx
│  │     ├─ sheet.tsx
│  │     ├─ sidebar.tsx
│  │     ├─ skeleton.tsx
│  │     ├─ sonner.tsx
│  │     ├─ switch.tsx
│  │     ├─ table.tsx
│  │     ├─ tabs.tsx
│  │     └─ tooltip.tsx
│  ├─ config
│  │  └─ dashboard
│  │     ├─ directory
│  │     │  ├─ class-fields.ts
│  │     │  ├─ student-fields.ts
│  │     │  └─ user-fields.ts
│  │     ├─ menu.ts
│  │     ├─ popup.ts
│  │     ├─ role-display.ts
│  │     └─ sidebar.ts
│  ├─ contexts
│  │  └─ dashboard-preview-context.tsx
│  ├─ database
│  │  ├─ activity.service.ts
│  │  ├─ auth.service.ts
│  │  ├─ class.service.ts
│  │  ├─ flow.service.ts
│  │  ├─ geographic.service.ts
│  │  ├─ integration.service.ts
│  │  ├─ presence.service.ts
│  │  ├─ qr.service.ts
│  │  ├─ routine.service.ts
│  │  ├─ student-transfer.service.ts
│  │  ├─ student.service.ts
│  │  └─ user.service.ts
│  ├─ engine
│  │  ├─ access-engine.ts
│  │  ├─ activity-engine.ts
│  │  ├─ auth-engine.ts
│  │  ├─ auth-session-engine.ts
│  │  ├─ authorization-engine.ts
│  │  ├─ flow-engine.ts
│  │  ├─ geographic-engine.ts
│  │  ├─ integration-engine.ts
│  │  ├─ qr-engine.ts
│  │  └─ routine-engine.ts
│  ├─ hooks
│  │  ├─ auth
│  │  │  ├─ use-heartbeat.ts
│  │  │  ├─ use-login.ts
│  │  │  ├─ use-logout.ts
│  │  │  └─ use-session.ts
│  │  ├─ desktop
│  │  │  ├─ bridges
│  │  │  │  └─ integration
│  │  │  │     └─ use-integration.ts
│  │  │  ├─ directory
│  │  │  │  ├─ classes
│  │  │  │  │  └─ use-classes-page.ts
│  │  │  │  ├─ records
│  │  │  │  │  ├─ use-record-collection.ts
│  │  │  │  │  ├─ use-record-dialog.ts
│  │  │  │  │  ├─ use-record-mutation.ts
│  │  │  │  │  └─ use-record-table.ts
│  │  │  │  ├─ students
│  │  │  │  │  ├─ use-student-export.ts
│  │  │  │  │  ├─ use-student-import.ts
│  │  │  │  │  └─ use-students-page.ts
│  │  │  │  └─ users
│  │  │  │     └─ use-users-page.ts
│  │  │  ├─ globals
│  │  │  │  ├─ geographic
│  │  │  │  │  └─ use-geographic-settings.ts
│  │  │  │  └─ qr
│  │  │  │     └─ use-qr-settings.ts
│  │  │  ├─ phases
│  │  │  │  └─ flow
│  │  │  │     └─ use-flow-settings.ts
│  │  │  ├─ planning
│  │  │  │  └─ routine
│  │  │  │     └─ use-routine-schedule.ts
│  │  │  ├─ use-dashboard-navigation.ts
│  │  │  ├─ use-dashboard-preview.ts
│  │  │  ├─ use-mobile.ts
│  │  │  ├─ use-now.ts
│  │  │  └─ use-session-expiry.ts
│  │  ├─ mobile
│  │  └─ qr
│  │     └─ use-live-qr-engine.ts
│  ├─ lib
│  │  ├─ api
│  │  │  ├─ client.ts
│  │  │  └─ define-route.ts
│  │  ├─ data-error.ts
│  │  ├─ directory
│  │  │  ├─ audit.ts
│  │  │  ├─ class-format.ts
│  │  │  ├─ class-rules.ts
│  │  │  ├─ form.ts
│  │  │  ├─ format-time.ts
│  │  │  ├─ password-generator.ts
│  │  │  ├─ password-strength.ts
│  │  │  ├─ student-export.ts
│  │  │  ├─ student-format.ts
│  │  │  ├─ student-import-rules.ts
│  │  │  ├─ student-rules.ts
│  │  │  ├─ user-access.ts
│  │  │  └─ user-rules.ts
│  │  ├─ download.ts
│  │  ├─ flow-presets.ts
│  │  ├─ geographic-engine.ts
│  │  ├─ ids.ts
│  │  ├─ import
│  │  │  ├─ import-columns.ts
│  │  │  ├─ parse-sheet.ts
│  │  │  ├─ parse-sql.ts
│  │  │  └─ student-template.ts
│  │  ├─ indonesia-cities.ts
│  │  ├─ page-guard.ts
│  │  ├─ prisma.ts
│  │  ├─ qr-engine.ts
│  │  ├─ record-id.ts
│  │  ├─ storage.ts
│  │  ├─ text.ts
│  │  └─ utils.ts
│  ├─ proxy.ts
│  ├─ types
│  │  ├─ access.ts
│  │  ├─ activity.ts
│  │  ├─ api.ts
│  │  ├─ auth.ts
│  │  ├─ class.ts
│  │  ├─ dashboard.ts
│  │  ├─ flow.ts
│  │  ├─ form.ts
│  │  ├─ geographic.ts
│  │  ├─ integration.ts
│  │  ├─ presence.ts
│  │  ├─ qr-code-styling.d.ts
│  │  ├─ qr.ts
│  │  ├─ routine.ts
│  │  ├─ student.ts
│  │  ├─ table.ts
│  │  └─ user.ts
│  └─ types.d.ts
├─ tsconfig.json
└─ vercel.json

```