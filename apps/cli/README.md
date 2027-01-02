# @sakura/cli — SAKURA Superadmin Swiss-Army-Knife CLI

Operational CLI utility for SAKURA database maintenance, backups, per-domain resets, and future cron/batch background tasks. Deployed inside the `@sakura/api` production container as `/usr/local/bin/sakura-cli`.

## Usage

Locally (from repo root):

```bash
pnpm cli -- --help
pnpm cli -- db status
```

Inside the production API container (Dokploy terminal, callable from any directory via `/usr/local/bin/sakura-cli`):

```bash
sakura-cli db status
```

From the host machine (Docker Compose / plain `docker exec`):

```bash
# Docker Compose (non-interactive one-shot)
docker compose -f infra/docker-compose.dokploy.yml exec api sakura-cli db status

# Docker Compose (interactive confirmation prompts)
docker compose -f infra/docker-compose.dokploy.yml exec -it api sakura-cli db rollback 3 --books-only

# Docker Compose (cron / non-TTY)
docker compose -f infra/docker-compose.dokploy.yml exec -T api sakura-cli db backup --dir /tmp/backups --retention-days 14

# Plain docker exec (check container name with `docker ps`)
docker exec <api-container-name> sakura-cli db status
docker exec -it <api-container-name> sakura-cli db reset --backup-first

# Copy a backup file from the container to the host
docker cp <api-container-name>:/tmp/backups/<file>.dump ./
```

> **Tip:** The container runs as the non-root `node` user, so when running `db backup` from the host or an arbitrary directory, pass a writable path such as `--dir /tmp/backups`.

## Database Commands

- **Inspect database & tool availability**
  ```bash
  sakura-cli db status [--json]
  ```
- **Backup database (`pg_dump`)**
  ```bash
  sakura-cli db backup [--format custom|plain|directory] [--dir /tmp/backups] [--out /path/to/file.dump] [--retention-days 14]
  ```
- **Restore backup (`pg_restore` / `psql`)**
  ```bash
  sakura-cli db restore /path/to/backup.dump [--clean] [--dry-run] [--confirm-production sakura_prod]
  ```
- **Truncate domain tables (`1`, `2`, `3`, or `all`)**
  ```bash
  # Safe Domain 3 books & topics clear (detaches students.starting_book_id, keeps grades & students)
  sakura-cli db truncate 3 --books-only --dry-run
  sakura-cli db truncate 3 --books-only --confirm-production sakura_prod

  # Full Domain 3 (refuses if students exist unless --cascade)
  sakura-cli db truncate 3 --cascade --confirm-production sakura_prod

  # Domain 1 (organization) or Domain 2 (students)
  sakura-cli db truncate 2 --confirm-production sakura_prod
  ```
- **Seed domain (`1`, `2`, `3`, or `all`)**
  ```bash
  sakura-cli db seed 3
  sakura-cli db seed all --seed-mode prod
  ```
- **Rollback domain to original seed (truncate + re-seed)**
  ```bash
  sakura-cli db rollback 3 --books-only --backup-first --confirm-production sakura_prod
  sakura-cli db rollback 2 --confirm-production sakura_prod
  ```
- **Restart entire database to original seed (preserves migrations)**
  ```bash
  sakura-cli db reset --backup-first --confirm-production sakura_prod
  ```

> **Production safety:** When `NODE_ENV=production`, destructive commands refuse to run with `--yes` alone. You must either type the exact database name interactively or pass `--confirm-production <dbName>`.

## Background Tasks (Cron & Batch Seam)

```bash
sakura-cli task list
sakura-cli task run db-stats --json
sakura-cli task run cleanup-expired-auth --batch-size 500 --dry-run
```

Tasks automatically acquire a PostgreSQL advisory lock (`pg_try_advisory_lock`) so overlapping cron executions skip cleanly (`status: "skipped_locked"`). Add new tasks under `src/tasks/builtins/` and register them in `src/tasks/registry.ts`.
