#!/bin/bash
set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"

if [ -f "$PROJECT_ROOT/.env" ]; then
    set -a
    source "$PROJECT_ROOT/.env"
    set +a
fi

POSTGRES_DB=${POSTGRES_DB:-absantee_integration_test}
BACKUP_DIR=${BACKUP_DIR:-"$SCRIPT_DIR/backups"}
ARCHIVE_DIR=${ARCHIVE_DIR:-"$SCRIPT_DIR/backups_archive"}
LOG_FILE=${BACKUP_RETENTION_LOG_FILE:-"$PROJECT_ROOT/deploy-logs/backup-retention.log"}


DRY_RUN=${DRY_RUN:-0}

CLOUD_SYNC_ENABLED=${CLOUD_SYNC_ENABLED:-0}
CLOUD_UPLOAD_CMD=${CLOUD_UPLOAD_CMD:-"rclone copy"}
CLOUD_DESTINATION=${CLOUD_DESTINATION:-"gdrive:absantee-backups"}

mkdir -p "$(dirname "$LOG_FILE")"
mkdir -p "$ARCHIVE_DIR"

log() {
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] $1" | tee -a "$LOG_FILE"
}

log "Starting backup retention process"
log "Configuration: BACKUP_DIR=$BACKUP_DIR"
log "Configuration: ARCHIVE_DIR=$ARCHIVE_DIR"
log "Configuration: DRY_RUN=$DRY_RUN"
log "Policy: Keep 1/day for last 7 days, 1/week for last 30 days, 1/month for last 365 days"

total_files=0
kept_files=0
archived_files=0

declare -A KEEP

now=$(date +%s)

for file in "$BACKUP_DIR"/${POSTGRES_DB}_*.sql.gz; do
    [ ! -f "$file" ] && continue

    total_files=$((total_files + 1))
    filename=$(basename "$file")

    date_part=$(echo "$filename" | sed -E "s/${POSTGRES_DB}_([0-9]{8}).*/\1/")
    file_date=$(date -d "$date_part" +%s 2>/dev/null || echo 0)

    if [ "$file_date" -eq 0 ]; then
        log "Warning: Could not parse date from $filename, skipping"
        continue
    fi

    age_days=$(( (now - file_date) / 86400 ))

    if [ "$age_days" -le 7 ]; then
        # Keep all daily backups for last 7 days
        key="daily_$date_part"
        KEEP["$key"]="$file"

    elif [ "$age_days" -le 30 ]; then
        # Keep one per week for last 30 days
        week=$(date -d "$date_part" +%G-%V)
        key="weekly_$week"
        KEEP["$key"]="$file"

    elif [ "$age_days" -le 365 ]; then
        # Keep one per month for last 365 days
        month=$(date -d "$date_part" +%Y-%m)
        key="monthly_$month"
        KEEP["$key"]="$file"
    fi
done

# Process all backup files and apply retention policy
for file in "$BACKUP_DIR"/${POSTGRES_DB}_*.sql.gz; do
    [ ! -f "$file" ] && continue

    filename=$(basename "$file")
    keep=false

    for kept in "${KEEP[@]}"; do
        if [ "$file" = "$kept" ]; then
            keep=true
            break
        fi
    done

    if $keep; then
        log "KEEP: $filename"
        kept_files=$((kept_files + 1))
    else
        # Archive old backups
        if [ "$DRY_RUN" -eq 1 ]; then
            log "DRY-RUN: Would archive $filename to $ARCHIVE_DIR"
        else
            mv "$file" "$ARCHIVE_DIR/"
            log "ARCHIVED: $filename -> $ARCHIVE_DIR"
        fi
        archived_files=$((archived_files + 1))
    fi
done

# Log statistics
log "=== RETENTION SUMMARY ==="
log "Total files processed: $total_files"
log "Files kept in backup directory: $kept_files"
log "Files archived: $archived_files"

if [ "$CLOUD_SYNC_ENABLED" -eq 1 ] && [ "$DRY_RUN" -eq 0 ]; then
    # Sync archived backups to archive/ subfolder
    if [ "$archived_files" -gt 0 ]; then
        log "Syncing archive directory to cloud: $CLOUD_DESTINATION/archive"
        if $CLOUD_UPLOAD_CMD "$ARCHIVE_DIR" "$CLOUD_DESTINATION/archive"; then
            log "Archive sync successful ($archived_files files)"
        else
            log "Warning: Archive sync failed"
        fi
    fi

    # Sync kept (active) backups to main folder
    if [ "$kept_files" -gt 0 ]; then
        log "Syncing kept backups to cloud: $CLOUD_DESTINATION"
        if $CLOUD_UPLOAD_CMD "$BACKUP_DIR" "$CLOUD_DESTINATION" --include "${POSTGRES_DB}_*.sql.gz"; then
            log "Kept backups sync successful ($kept_files files)"
        else
            log "Warning: Kept backups sync failed"
        fi
    fi
fi

log "Backup retention process completed"
