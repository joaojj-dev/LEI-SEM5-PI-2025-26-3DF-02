# Database Recovery Test Script

This script (`scripts/test_recovery.sh`) automates the verification of database backups by restoring the latest backup into a temporary database and validating its content.

## Prerequisites

- Docker must be running.
- The database container (`absantee-postgres`) must be running.
- `psql` client inside the container.
- Backups must exist in the configured backup directory.

## Configuration

The script uses the following environment variables (can be set in `.env`):

- `DB_CONTAINER_NAME`: Name of the PostgreSQL container (default: `absantee-postgres`).
- `POSTGRES_USER`: Database user (default: `postgres`).
- `BACKUP_DIR`: Directory containing backups (default: `scripts/backups`).
- `RECOVERY_LOG_FILE`: Log file path (default: `deploy-logs/recovery_test.log`).
- `ALERT_SCRIPT`: Path to a custom script for sending alerts (default: `scripts/send_alert.sh`).

## Alerting (US 4.4.8)

To integrate with the alert mechanism defined in US 4.4.8, create an executable script at `scripts/send_alert.sh` (or configure `ALERT_SCRIPT`).

The recovery script will call this alert script with the error message as the first argument.

Example `scripts/send_alert.sh`:

```bash
#!/bin/bash
MESSAGE="$1"
# Send email, Slack notification, etc.
echo "Sending alert: $MESSAGE"
# mail -s "Recovery Test Failed" admin@example.com <<< "$MESSAGE"
```

## Usage

Run the script manually:

```bash
./scripts/test_recovery.sh
```

## Automation

Add a cron job to run this script periodically (e.g., daily after the backup).

```cron
# Run recovery test daily at 4 AM
0 4 * * * /path/to/project/scripts/test_recovery.sh
```

