# Database Backup Automation

This directory contains scripts and configuration files to automate the backup of the Absantee PostgreSQL database and manage backup retention.

## User Stories Implemented

### US 4.4.6 - Automated Database Backup
Creates automated backup copies of the database(s) with proper naming and cloud upload.

### US 4.4.7 - Backup Retention Management
Manages backup file retention with the following policy:
- **Last 7 days**: Keep 1 backup per day
- **Last 30 days**: Keep 1 backup per week
- **Last 365 days**: Keep 1 backup per month
- Old backups are archived (not deleted) by default

## Files

- `backup_db.sh`: The main backup script (US 4.4.6).
- `backup_retention.sh`: The retention policy script (US 4.4.7).
- `absantee-backup.service`: Systemd service for backup.
- `absantee-backup.timer`: Systemd timer for backup scheduling (daily at 2:00 AM).
- `absantee-backup-retention.service`: Systemd service for retention policy.
- `absantee-backup-retention.timer`: Systemd timer for retention (daily at 3:00 AM).

## Configuration

The backup script uses environment variables for configuration. You can set these in a `.env` file in the project root or export them in your shell/systemd environment.

### Key Variables (US 4.4.6 - Backup)

| Variable | Description | Default |
|----------|-------------|---------|
| `DB_CONTAINER_NAME` | Name of the Docker container running PostgreSQL | `absantee-postgres` |
| `POSTGRES_DB` | Name of the database to backup | `absantee_integration_test` |
| `POSTGRES_USER` | Database user | `postgres` |
| `BACKUP_DIR` | Directory to store local backups | `./backups` |
| `CLOUD_UPLOAD_CMD` | Command to upload file to cloud (e.g., `rclone copy`) | `rclone copy` |
| `CLOUD_DESTINATION` | Destination path/bucket for cloud upload | `gdrive:absantee-backups` |

### Key Variables (US 4.4.7 - Retention)

| Variable | Description | Default |
|----------|-------------|---------|
| `ARCHIVE_DIR` | Directory to store archived backups | `./backups_archive` |
| `DRY_RUN` | Test mode (1=yes, 0=no). No actual changes made | `0` |
| `CLOUD_SYNC_ENABLED` | Sync archive to cloud (1=yes, 0=no) | `0` |
| `BACKUP_RETENTION_LOG_FILE` | Log file for retention actions | `deploy-logs/backup-retention.log` |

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

## Testing Locally (Windows with Git Bash)

### 1. Create Test Backups

```powershell
# Create test directory and fake backup files
$testDir = "C:\Users\joaop\Desktop\LEI-SEM5-PI-2025-26-3DF-02\scripts\backups_test"
$db = "absantee_integration_test"
New-Item -ItemType Directory -Force $testDir

# Generate 400 days of backups (2 per day)
for($d=0; $d -le 400; $d++){
  $date = (Get-Date).AddDays(-$d)
  $ymd  = $date.ToString("yyyyMMdd")
  foreach($t in @("020000","150000")){
    $name = "${db}_${ymd}_${t}.sql.gz"
    New-Item -ItemType File -Force (Join-Path $testDir $name) | Out-Null
  }
}
```

### 2. Test Retention Script (Dry Run)

```powershell
# Set environment variables for testing
$env:POSTGRES_DB = "absantee_integration_test"
$env:BACKUP_DIR = "C:\Users\joaop\Desktop\LEI-SEM5-PI-2025-26-3DF-02\scripts\backups_test"
$env:ARCHIVE_DIR = "C:\Users\joaop\Desktop\LEI-SEM5-PI-2025-26-3DF-02\scripts\backups_archive"
$env:DRY_RUN = "1"

# Run the retention script (dry run)
& "C:\Program Files\Git\bin\bash.exe" -lc "cd '$PWD/scripts' && ./backup_retention.sh"

# Check log output
cat deploy-logs/backup-retention.log
```

### 3. Test Retention Script (Real Run)

```powershell
# Disable dry run
$env:DRY_RUN = "0"

# Run the retention script
& "C:\Program Files\Git\bin\bash.exe" -lc "cd '$PWD/scripts' && ./backup_retention.sh"

# Verify results
Get-ChildItem $env:BACKUP_DIR -Filter "*.sql.gz" | Measure-Object
Get-ChildItem $env:ARCHIVE_DIR -Filter "*.sql.gz" | Measure-Object
```

## Automation Setup (Linux VM)

### Option 1: Systemd (Recommended)

1.  **Edit the Service Files**: Ensure paths are correct for your system.
2.  **Copy Files**:
    ```bash
    sudo cp absantee-backup.service /etc/systemd/system/
    sudo cp absantee-backup.timer /etc/systemd/system/
    sudo cp absantee-backup-retention.service /etc/systemd/system/
    sudo cp absantee-backup-retention.timer /etc/systemd/system/
    ```
3.  **Reload Daemon**:
    ```bash
    sudo systemctl daemon-reload
    ```
4.  **Enable and Start Timers**:
    ```bash
    sudo systemctl enable --now absantee-backup.timer
    sudo systemctl enable --now absantee-backup-retention.timer
    ```
5.  **Check Status**:
    ```bash
    systemctl list-timers --all
    systemctl status absantee-backup.timer
    systemctl status absantee-backup-retention.timer
    ```

### Option 2: Cron

1.  Open your crontab:
    ```bash
    crontab -e
    ```
2.  Add lines to run both scripts:
    ```bash
    # Backup daily at 2:00 AM
    0 2 * * * /path/to/project/scripts/backup_db.sh >> /path/to/project/deploy-logs/cron-backup.log 2>&1
    
    # Retention daily at 3:00 AM
    0 3 * * * /path/to/project/scripts/backup_retention.sh >> /path/to/project/deploy-logs/cron-retention.log 2>&1
    ```

## Logs

- **Backup logs**: `deploy-logs/backup.log` (or `BACKUP_LOG_FILE`)
- **Retention logs**: `deploy-logs/backup-retention.log` (or `BACKUP_RETENTION_LOG_FILE`)

All retention actions (keep/archive) are logged with timestamps as required by US 4.4.7.


