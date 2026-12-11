import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE INDEX IF NOT EXISTS "users_api_key_index_idx" ON "users" USING btree ("api_key_index");
  CREATE INDEX IF NOT EXISTS "_users_v_version_version_api_key_index_idx" ON "_users_v" USING btree ("version_api_key_index");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP INDEX IF EXISTS "users_api_key_index_idx";
  DROP INDEX IF EXISTS "_users_v_version_version_api_key_index_idx";`)
}
