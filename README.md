# FinancialLab

FinancialLab is a financial skills practice project. This source snapshot
includes the React and TypeScript interface for exercises, assignments,
progress tracking, and project workspaces, along with Python scripts,
database migrations, and tests.

## Contents

- `frontend/src/`: pages, components, API client, and styles.
- `scripts/`: data generation and environment preparation.
- `migrations/`: database schema revisions.
- `tests/`: API and deployment checks.

## What is missing

The available project folder did not contain the Python `backend` package,
the frontend package manifest, or the complete application configuration.
The frontend expects a same-origin `/api` service. The migrations and tests
import backend modules. This is not a standalone runnable release.

Local databases, user records, runtime state, credentials, dependency
directories, and test output are excluded.
