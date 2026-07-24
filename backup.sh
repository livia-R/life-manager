#!/bin/bash
# 数据库备份脚本
# 用法: npm run backup

BACKUP_DIR="./server/data/backups"
DB_FILE="./server/data/life-manager.db"

if [ ! -f "$DB_FILE" ]; then
  echo "❌ 数据库文件不存在，无法备份"
  exit 1
fi

mkdir -p "$BACKUP_DIR"

TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
BACKUP_FILE="$BACKUP_DIR/life-manager_$TIMESTAMP.db"

cp "$DB_FILE" "$BACKUP_FILE"

# 只保留最近 10 个备份
ls -t "$BACKUP_DIR"/life-manager_*.db 2>/dev/null | tail -n +11 | xargs rm -f 2>/dev/null

echo "✅ 备份成功: $BACKUP_FILE"
echo "📦 当前备份数量: $(ls "$BACKUP_DIR"/life-manager_*.db 2>/dev/null | wc -l | tr -d ' ')/10"
