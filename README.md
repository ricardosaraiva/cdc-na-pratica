Registrar o connector do postgres / debezium  no Kafka:

`curl -X POST http://localhost:8083/connectors \
  -H "Content-Type: application/json" \
  -d @debezium/register-postgres.json`
