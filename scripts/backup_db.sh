#!/bin/bash

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"

if [ -f "$PROJECT_ROOT/.env" ]; then
    set -a
    source "$PROJECT_ROOT/.env"
    set +a
fi

DB_CONTAINER_NAME=${DB_CONTAINER_NAME:-absantee-postgres}
DB_HOST=${DB_HOST:-}
POSTGRES_DB=${POSTGRES_DB:-absantee_integration_test}
POSTGRES_USER=${POSTGRES_USER:-postgres}
BACKUP_DIR=${BACKUP_DIR:-"$SCRIPT_DIR/backups"}
BACKUP_RETENTION_DAYS=${BACKUP_RETENTION_DAYS:-30}
LOG_FILE=${BACKUP_LOG_FILE:-"$PROJECT_ROOT/deploy-logs/backup.log"}

CLOUD_UPLOAD_CMD=${CLOUD_UPLOAD_CMD:-"rclone copy"}
CLOUD_DESTINATION=${CLOUD_DESTINATION:-"gdrive:absantee-backups"}

TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
BACKUP_FILENAME="${POSTGRES_DB}_${TIMESTAMP}.sql.gz"
BACKUP_PATH="${BACKUP_DIR}/${BACKUP_FILENAME}"

mkdir -p "$BACKUP_DIR"
mkdir -p "$(dirname "$LOG_FILE")"

log() {
    echo "[$(date +'%Y-%m-%d %H:%M:%S')] $1" | tee -a "$LOG_FILE"
}

log "Starting backup process for database: $POSTGRES_DB"

dump_success=false

if [ -n "$DB_HOST" ]; then
    log "Creating dump from host $DB_HOST..."
    export PGPASSWORD="$POSTGRES_PASSWORD"
    if pg_dump -h "$DB_HOST" -U "$POSTGRES_USER" "$POSTGRES_DB" | gzip > "$BACKUP_PATH"; then
        dump_success=true
    fi
else
    log "Creating dump from container $DB_CONTAINER_NAME..."
    if docker exec "$DB_CONTAINER_NAME" pg_dump -U "$POSTGRES_USER" "$POSTGRES_DB" | gzip > "$BACKUP_PATH"; then
        dump_success=true
    fi
fi

if [ "$dump_success" = true ]; then
    FILE_SIZE=$(du -h "$BACKUP_PATH" | cut -f1)
    log "Backup created successfully: $BACKUP_PATH ($FILE_SIZE)"
else
    log "Error: Backup failed during pg_dump."
    [ -f "$BACKUP_PATH" ] && rm "$BACKUP_PATH"
    exit 1
fi

if [ -n "$CLOUD_UPLOAD_CMD" ] && [ -n "$CLOUD_DESTINATION" ]; then
    log "Uploading to cloud: $CLOUD_DESTINATION using $CLOUD_UPLOAD_CMD..."
    
    if $CLOUD_UPLOAD_CMD "$BACKUP_PATH" "$CLOUD_DESTINATION"; then
        log "Cloud upload successful."
    else
        log "Error: Cloud upload failed."
    fi
else
    log "Cloud upload skipped (CLOUD_UPLOAD_CMD or CLOUD_DESTINATION not set)."
fi

log "Backup process completed successfully."

exit 0
