#!/usr/bin/env bash
# Регистрирует Debezium-коннекторы в Kafka Connect.
# Запускать ИЗ КОРНЯ проекта после того, как:
# поднят docker compose,
# обоих сервисах выполнен prisma migrate
# Kafka Connect доступен на :8083.
set -euo pipefail

CONNECT="http://localhost:8083"

echo "Ждём Kafka Connect на ${CONNECT} ..."
until curl -sf "${CONNECT}/connectors" >/dev/null; do sleep 2; done
echo "Kafka Connect готов."

for f in debezium/orders-outbox-connector.json debezium/inventory-outbox-connector.json; do
  name=$(grep -o '"name"[^,]*' "$f" | head -1 | cut -d'"' -f4)
  echo "→ (пере)регистрирую ${name}"
  # снести старый (если был) и создать
  curl -s -X DELETE "${CONNECT}/connectors/${name}" >/dev/null 2>&1 || true
  curl -sf -X POST -H "Content-Type: application/json" \
    --data "@$f" "${CONNECT}/connectors" >/dev/null
done

echo
echo "Статус коннекторов:"
curl -s "${CONNECT}/connectors?expand=status" \
  | (command -v jq >/dev/null && jq 'to_entries[] | {name:.key, state:.value.status.connector.state}' || cat)
echo
echo "Готово. Проверить вручную: curl -s ${CONNECT}/connectors | ..."
