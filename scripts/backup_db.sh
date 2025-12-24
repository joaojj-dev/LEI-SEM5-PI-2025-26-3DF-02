#!/bin/bash

# Set strict error handling
set -e


# Determine script and project paths
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"

# Load environment variables from .env file if it exists
if [ -f "$PROJECT_ROOT/.env" ]; then
    set -a
    source "$PROJECT_ROOT/.env"
    set +a
fi

# --- Configuration ---
DB_CONTAINER_NAME=${DB_CONTAINER_NAME:-absantee-postgres}
POSTGRES_DB=${POSTGRES_DB:-absantee_integration_test}
POSTGRES_USER=${POSTGRES_USER:-postgres}
BACKUP_DIR=${BACKUP_DIR:-"$SCRIPT_DIR/backups"}
BACKUP_RETENTION_DAYS=${BACKUP_RETENTION_DAYS:-30}
LOG_FILE=${BACKUP_LOG_FILE:-"$PROJECT_ROOT/deploy-logs/backup.log"}

# --- Cloud Configuration (Google Drive) ---
# To use Google Drive:
# 1. Install rclone: sudo apt install rclone
# 2. Run 'rclone config' and create a remote named 'gdrive' (or similar)
# 3. Set env vars:
#    CLOUD_UPLOAD_CMD="rclone copy"
#    CLOUD_DESTINATION="gdrive:absantee-backups"
CLOUD_UPLOAD_CMD=${CLOUD_UPLOAD_CMD:-"rclone copy"}
CLOUD_DESTINATION=${CLOUD_DESTINATION:-"gdrive:absantee-backups"}

# Generate filenames
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
BACKUP_FILENAME="${POSTGRES_DB}_${TIMESTAMP}.sql.gz"
BACKUP_PATH="${BACKUP_DIR}/${BACKUP_FILENAME}"

# Ensure directories exist
mkdir -p "$BACKUP_DIR"
mkdir -p "$(dirname "$LOG_FILE")"

# Helper logging function
log() {
    echo "[$(date +'%Y-%m-%d %H:%M:%S')] $1" | tee -a "$LOG_FILE"
}

log "Starting backup process for database: $POSTGRES_DB"

# 1. Create Database Dump
log "Creating dump from container $DB_CONTAINER_NAME..."

# We use docker exec to run pg_dump inside the container and pipe output to gzip on host
if docker exec "$DB_CONTAINER_NAME" pg_dump -U "$POSTGRES_USER" "$POSTGRES_DB" | gzip > "$BACKUP_PATH"; then
    FILE_SIZE=$(du -h "$BACKUP_PATH" | cut -f1)
    log "Backup created successfully: $BACKUP_PATH ($FILE_SIZE)"
else
    log "Error: Backup failed during pg_dump."
    # Remove partial file if it exists
    [ -f "$BACKUP_PATH" ] && rm "$BACKUP_PATH"
    exit 1
fi

# 2. Upload to Cloud (Google Drive)
if [ -n "$CLOUD_UPLOAD_CMD" ] && [ -n "$CLOUD_DESTINATION" ]; then
    log "Uploading to cloud: $CLOUD_DESTINATION using $CLOUD_UPLOAD_CMD..."
    
    if $CLOUD_UPLOAD_CMD "$BACKUP_PATH" "$CLOUD_DESTINATION"; then
        log "Cloud upload successful."
    else
        log "Error: Cloud upload failed."
        # We don't exit here; we preserve the local backup even if upload fails
    fi
else
    log "Cloud upload skipped (CLOUD_UPLOAD_CMD or CLOUD_DESTINATION not set)."
fi

# 3. Cleanup Old Local Backups
log "Cleaning up local backups older than $BACKUP_RETENTION_DAYS days..."
find "$BACKUP_DIR" -name "${POSTGRES_DB}_*.sql.gz" -mtime +$BACKUP_RETENTION_DAYS -delete
log "Cleanup complete."

exit 0
