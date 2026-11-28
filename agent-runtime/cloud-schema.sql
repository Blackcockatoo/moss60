-- Separate MOSS60 ledger. Payload must remain TEXT: JSONB reorders keys and breaks existing HMACs.
CREATE TABLE IF NOT EXISTS moss60_cloud_events (
  seq INTEGER PRIMARY KEY CHECK (seq BETWEEN 1 AND 10000),
  at TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('decision','submit','review','revoke','council')),
  payload TEXT NOT NULL CHECK (octet_length(payload) <= 65536),
  prev TEXT NOT NULL CHECK (prev ~ '^[0-9a-f]{64}$'),
  hash TEXT NOT NULL CHECK (hash ~ '^[0-9a-f]{64}$')
);
