# Database Backup Automation

This directory contains scripts and configuration files to automate the backup of the Absantee PostgreSQL database.

## Files

- `backup_db.sh`: The main backup script.
- `absantee-backup.service`: Systemd service definition.
- `absantee-backup.timer`: Systemd timer definition for scheduling.

## Configuration

The backup script uses environment variables for configuration. You can set these in a `.env` file in the project root or export them in your shell/systemd environment.

### Key Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `DB_CONTAINER_NAME` | Name of the Docker container running PostgreSQL | `absantee-postgres` |
| `POSTGRES_DB` | Name of the database to backup | `absantee_integration_test` |
| `POSTGRES_USER` | Database user | `postgres` |
| `BACKUP_DIR` | Directory to store local backups | `./backups` |
| `BACKUP_RETENTION_DAYS` | Number of days to keep local backups | `30` |
| `CLOUD_UPLOAD_CMD` | Command to upload file to cloud (e.g., `aws s3 cp`) | (empty) |
| `CLOUD_DESTINATION` | Destination path/bucket for cloud upload | (empty) |

### Cloud Upload Example

#### Google Drive (via rclone)

1.  Install rclone:
    *   **Debian/Ubuntu**: `sudo apt install rclone`
    *   **Arch Linux**: `sudo pacman -S rclone`
2.  Configure a remote named `gdrive`: `rclone config`
    *   Paste the configuration provided if you have it.
3.  The script is pre-configured to use `rclone copy` and `gdrive:absantee-backups` by default.
4.  To override, add to `.env`:

```bash
CLOUD_UPLOAD_CMD="rclone copy"
CLOUD_DESTINATION="gdrive:my-custom-folder/"
```

## Automation Setup

### Option 1: Systemd (Recommended)

1.  **Edit the Service File**: Open `absantee-backup.service` and ensure the paths to `backup_db.sh` and `WorkingDirectory` are correct for your system.
2.  **Copy Files**:
    ```bash
    sudo cp absantee-backup.service /etc/systemd/system/
    sudo cp absantee-backup.timer /etc/systemd/system/
    ```
3.  **Reload Daemon**:
    ```bash
    sudo systemctl daemon-reload
    ```
4.  **Enable and Start Timer**:
    ```bash
    sudo systemctl enable --now absantee-backup.timer
    ```
5.  **Check Status**:
    ```bash
    systemctl list-timers --all
    ```

### Option 2: Cron

1.  Open your crontab:
    ```bash
    crontab -e
    ```
2.  Add a line to run the script daily at 2 AM:
    ```bash
    0 2 * * * /path/to/project/scripts/backup_db.sh >> /path/to/project/deploy-logs/cron-backup.log 2>&1
    ```

## Logs

Backups are logged to `deploy-logs/backup.log` (or the path specified in `BACKUP_LOG_FILE`).

