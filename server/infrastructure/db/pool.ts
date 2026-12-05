import { Pool } from 'pg'
import { env, app_config } from '@/server/infrastructure/config'

export const pool = new Pool({
  connectionString: env.DATABASE_URL,
  max: app_config.db.maxConnections,
  idleTimeoutMillis: app_config.db.idleTimeoutMs,
  connectionTimeoutMillis: app_config.db.connectionTimeoutMs,
})