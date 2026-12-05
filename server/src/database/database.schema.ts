
export const DATABASE_SCHEMA = String.raw`
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. USERS
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    username TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT DEFAULT 'VIEWER',
    created_at TIMESTAMP DEFAULT NOW(),
    CONSTRAINT chk_username_not_empty CHECK (length(username) > 0)
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);


-- 2. DEVICE TYPES
CREATE TABLE IF NOT EXISTS device_types (
    id SERIAL PRIMARY KEY,
    name TEXT UNIQUE NOT NULL
);


-- 3. MAKES
CREATE TABLE IF NOT EXISTS makes (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    device_type_id INT REFERENCES device_types(id) ON DELETE CASCADE,
    UNIQUE (name, device_type_id)
);


-- 4. MODELS
CREATE TABLE IF NOT EXISTS models (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    make_id INT REFERENCES makes(id) ON DELETE CASCADE,
    UNIQUE (name, make_id)
);


-- 5. PLANTS
CREATE TABLE IF NOT EXISTS plants (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    location TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);


-- 6. PLANT DEVICE TYPES
CREATE TABLE IF NOT EXISTS plant_device_types (
    id SERIAL PRIMARY KEY,
    plant_id INT REFERENCES plants(id) ON DELETE CASCADE,
    device_type_id INT REFERENCES device_types(id) ON DELETE CASCADE,
    UNIQUE (plant_id, device_type_id)
);


-- 7. DEVICES
CREATE TABLE IF NOT EXISTS devices (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    plant_id INT REFERENCES plants(id) ON DELETE CASCADE,
    model_id INT REFERENCES models(id) ON DELETE CASCADE,
    ip TEXT NOT NULL,
    port INT DEFAULT 502,
    slave_id INT NOT NULL,
    protocol TEXT DEFAULT 'MODBUS_TCP',
    created_at TIMESTAMP DEFAULT NOW(),
    last_seen TIMESTAMP,
    UNIQUE (ip, port, slave_id),
    CONSTRAINT chk_port_range CHECK (port >= 1 AND port <= 65535),
    CONSTRAINT chk_slave_range CHECK (slave_id >= 1 AND slave_id <= 255)
);

CREATE INDEX IF NOT EXISTS idx_devices_model ON devices(model_id);
CREATE INDEX IF NOT EXISTS idx_devices_name ON devices(name);


-- 8. REGISTERS
CREATE TABLE IF NOT EXISTS registers (
    id SERIAL PRIMARY KEY,
    model_id INT REFERENCES models(id) ON DELETE CASCADE,
    address INT NOT NULL,
    function_code INT NOT NULL,
    type TEXT CHECK (type IN ('U16','S16','U32','S32','FLOAT32')) NOT NULL,
    multiplier NUMERIC DEFAULT 1,
    unit TEXT,
    display_name TEXT NOT NULL,
    tag TEXT,
    category TEXT,
    is_bitwise BOOLEAN DEFAULT FALSE,
    description TEXT,
    endian TEXT DEFAULT 'BIG',
    UNIQUE (model_id, address),
    UNIQUE (model_id, tag),
    CONSTRAINT chk_function_code CHECK (function_code IN (1,2,3,4)),
    CONSTRAINT chk_address_positive CHECK (address >= 0),
    CONSTRAINT registers_endian_check CHECK (endian IN ('BIG', 'LITTLE'))
);

CREATE INDEX IF NOT EXISTS idx_registers_model ON registers(model_id);


-- 9. REGISTER BITS
CREATE TABLE IF NOT EXISTS register_bits (
    id SERIAL PRIMARY KEY,
    register_id INT REFERENCES registers(id) ON DELETE CASCADE,
    bit_position INT NOT NULL,
    name TEXT NOT NULL,
    description TEXT,
    UNIQUE (register_id, bit_position),
    CONSTRAINT chk_bit_range CHECK (
        bit_position >= 0 AND bit_position <= 31
    )
);


-- 10. DEVICE VALUES
CREATE TABLE IF NOT EXISTS device_values (
    id SERIAL PRIMARY KEY,
    event_id TEXT,
    device_id INT REFERENCES devices(id) ON DELETE CASCADE,
    tag TEXT,
    value NUMERIC,
    unit TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    UNIQUE (event_id, tag)
);

CREATE INDEX IF NOT EXISTS idx_device_time
ON device_values(device_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_device_event
ON device_values(event_id);

CREATE INDEX IF NOT EXISTS idx_raw_tag_time
ON device_values(tag, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_raw_created
ON device_values(created_at DESC);


-- 11. DEVICE VALUES DAILY
CREATE TABLE IF NOT EXISTS device_values_day (
    id SERIAL PRIMARY KEY,
    device_id INT REFERENCES devices(id) ON DELETE CASCADE,
    tag TEXT,
    day_bucket DATE,
    avg_value NUMERIC,
    min_value NUMERIC,
    max_value NUMERIC,
    UNIQUE (device_id, tag, day_bucket)
);

CREATE INDEX IF NOT EXISTS idx_day_lookup
ON device_values_day(device_id, tag, day_bucket DESC);


-- 12. DEVICE LATEST
CREATE TABLE IF NOT EXISTS device_latest (
    device_id INT REFERENCES devices(id) ON DELETE CASCADE,
    tag TEXT,
    value NUMERIC,
    unit TEXT,
    updated_at TIMESTAMP DEFAULT NOW(),
    PRIMARY KEY (device_id, tag)
);


-- 13. DEVICE EVENTS
CREATE TABLE IF NOT EXISTS device_events (
    id SERIAL PRIMARY KEY,
    device_id INT REFERENCES devices(id) ON DELETE CASCADE,
    tag TEXT,
    value NUMERIC,
    event_type TEXT,
    message TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_events_device_time
ON device_events(device_id, created_at DESC);


-- 14. DEVICE HEALTH
CREATE TABLE IF NOT EXISTS device_health (
    device_id INT PRIMARY KEY
        REFERENCES devices(id) ON DELETE CASCADE,
    status TEXT DEFAULT 'OFFLINE',
    last_seen TIMESTAMP,
    reconnect_count INT DEFAULT 0,
    last_error TEXT,
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_health_status
ON device_health(status);


-- 15. POLLER HEARTBEAT
CREATE TABLE IF NOT EXISTS poller_heartbeat (
    id SERIAL PRIMARY KEY,
    poller_name TEXT UNIQUE,
    status TEXT DEFAULT 'ONLINE',
    last_seen TIMESTAMP DEFAULT NOW(),
    last_error TEXT,
    updated_at TIMESTAMP DEFAULT NOW()
);


-- 16. ALARM RULES
CREATE TABLE IF NOT EXISTS alarm_rules (
    id SERIAL PRIMARY KEY,
    device_id INT REFERENCES devices(id) ON DELETE CASCADE,
    tag TEXT NOT NULL,
    alarm_type TEXT CHECK (
        alarm_type IN ('HIGH', 'LOW', 'SPIKE')
    ) NOT NULL,
    threshold NUMERIC NOT NULL,
    enabled BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT NOW(),
    UNIQUE (device_id, tag, alarm_type)
);


-- 17. ALARM HISTORY
CREATE TABLE IF NOT EXISTS alarm_history (
    id SERIAL PRIMARY KEY,
    device_id INT REFERENCES devices(id) ON DELETE CASCADE,
    tag TEXT,
    value NUMERIC,
    alarm_type TEXT,
    message TEXT,
    status TEXT DEFAULT 'ACTIVE'
        CHECK (status IN ('ACTIVE', 'CLEARED')),
    acknowledged BOOLEAN DEFAULT FALSE,
    acknowledged_by INT REFERENCES users(id),
    acknowledged_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW(),
    cleared_at TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_alarm_lookup
ON alarm_history(device_id, tag, created_at DESC);


-- 18. ACTIVE ALARMS
CREATE TABLE IF NOT EXISTS active_alarms (
    id SERIAL PRIMARY KEY,
    device_id INT REFERENCES devices(id) ON DELETE CASCADE,
    tag TEXT,
    alarm_type TEXT,
    alarm_history_id INT REFERENCES alarm_history(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT NOW(),
    UNIQUE (device_id, tag, alarm_type)
);

CREATE INDEX IF NOT EXISTS idx_active_alarm_lookup
ON active_alarms(device_id, tag, alarm_type);

-- 19. AUDIT LOGS
CREATE TABLE IF NOT EXISTS audit_logs (
    id SERIAL PRIMARY KEY,

    user_id INT REFERENCES users(id) ON DELETE SET NULL,

    action TEXT NOT NULL,
    entity_type TEXT NOT NULL,
    entity_id TEXT,

    old_values JSONB,
    new_values JSONB,

    ip_address TEXT,
    user_agent TEXT,

    created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_audit_user
ON audit_logs(user_id);

CREATE INDEX IF NOT EXISTS idx_audit_entity
ON audit_logs(entity_type, entity_id);

CREATE INDEX IF NOT EXISTS idx_audit_created
ON audit_logs(created_at DESC);
`;
