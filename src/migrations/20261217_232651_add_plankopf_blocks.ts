import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres';

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   DO $$ BEGIN
    CREATE TYPE "public"."enum_pages_blocks_system_map_layers_layer" AS ENUM('edge', 'app', 'core', 'data');
  EXCEPTION WHEN duplicate_object THEN NULL;
  END $$;
  DO $$ BEGIN
    CREATE TYPE "public"."enum_pages_blocks_timeline_references_layers" AS ENUM('edge', 'app', 'core', 'data');
  EXCEPTION WHEN duplicate_object THEN NULL;
  END $$;
  DO $$ BEGIN
    CREATE TYPE "public"."enum__pages_v_blocks_system_map_layers_layer" AS ENUM('edge', 'app', 'core', 'data');
  EXCEPTION WHEN duplicate_object THEN NULL;
  END $$;
  DO $$ BEGIN
    CREATE TYPE "public"."enum__pages_v_blocks_timeline_references_layers" AS ENUM('edge', 'app', 'core', 'data');
  EXCEPTION WHEN duplicate_object THEN NULL;
  END $$;
  CREATE TABLE "pages_blocks_plan_hero_plan_header" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"value" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "pages_blocks_plan_hero" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"role_line" varchar,
  	"heading" varchar,
  	"subline" varchar,
  	"primary_label" varchar,
  	"primary_link" varchar,
  	"secondary_label" varchar,
  	"secondary_link" varchar,
  	"availability" varchar,
  	"band_text" varchar,
  	"portrait_image_id" integer,
  	"portrait_alt" varchar,
  	"portrait_caption" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_system_map_layers_evidence" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "pages_blocks_system_map_layers" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"layer" "enum_pages_blocks_system_map_layers_layer",
  	"title" varchar,
  	"summary" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "pages_blocks_system_map" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"intro" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_trade_offs_pairs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"pole_a" varchar,
  	"pole_b" varchar,
  	"code_stance" varchar,
  	"code_change_mind" varchar,
  	"team_stance" varchar,
  	"team_change_mind" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "pages_blocks_trade_offs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"intro" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_beyond_work_principles" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "pages_blocks_beyond_work" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"intro" varchar,
  	"flow_trigger" varchar,
  	"flow_condition" varchar,
  	"flow_action" varchar,
  	"flow_fallback" varchar,
  	"closing" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_topic_matrix_offered" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "pages_blocks_topic_matrix_not_offered" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "pages_blocks_topic_matrix" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"intro" varchar,
  	"cta_label" varchar,
  	"cta_link" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_timeline_references_layers" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_pages_blocks_timeline_references_layers",
  	"locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "pages_blocks_timeline_references" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"period" varchar,
  	"description" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_plan_hero_plan_header" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"value" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_plan_hero" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"role_line" varchar,
  	"heading" varchar,
  	"subline" varchar,
  	"primary_label" varchar,
  	"primary_link" varchar,
  	"secondary_label" varchar,
  	"secondary_link" varchar,
  	"availability" varchar,
  	"band_text" varchar,
  	"portrait_image_id" integer,
  	"portrait_alt" varchar,
  	"portrait_caption" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_system_map_layers_evidence" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_system_map_layers" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"layer" "enum__pages_v_blocks_system_map_layers_layer",
  	"title" varchar,
  	"summary" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_system_map" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"intro" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_trade_offs_pairs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"pole_a" varchar,
  	"pole_b" varchar,
  	"code_stance" varchar,
  	"code_change_mind" varchar,
  	"team_stance" varchar,
  	"team_change_mind" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_trade_offs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"intro" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_beyond_work_principles" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_beyond_work" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"intro" varchar,
  	"flow_trigger" varchar,
  	"flow_condition" varchar,
  	"flow_action" varchar,
  	"flow_fallback" varchar,
  	"closing" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_topic_matrix_offered" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_topic_matrix_not_offered" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_topic_matrix" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"intro" varchar,
  	"cta_label" varchar,
  	"cta_link" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_timeline_references_layers" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum__pages_v_blocks_timeline_references_layers",
  	"locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_timeline_references" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"period" varchar,
  	"description" varchar,
  	"_uuid" varchar
  );
  
  ALTER TABLE "pages_blocks_timeline" ADD COLUMN IF NOT EXISTS "references_heading" varchar;
  ALTER TABLE "_pages_v_blocks_timeline" ADD COLUMN IF NOT EXISTS "references_heading" varchar;
  ALTER TABLE "pages_blocks_plan_hero_plan_header" ADD CONSTRAINT "pages_blocks_plan_hero_plan_header_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_plan_hero"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_plan_hero" ADD CONSTRAINT "pages_blocks_plan_hero_portrait_image_id_media_id_fk" FOREIGN KEY ("portrait_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_plan_hero" ADD CONSTRAINT "pages_blocks_plan_hero_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_system_map_layers_evidence" ADD CONSTRAINT "pages_blocks_system_map_layers_evidence_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_system_map_layers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_system_map_layers" ADD CONSTRAINT "pages_blocks_system_map_layers_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_system_map"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_system_map" ADD CONSTRAINT "pages_blocks_system_map_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_trade_offs_pairs" ADD CONSTRAINT "pages_blocks_trade_offs_pairs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_trade_offs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_trade_offs" ADD CONSTRAINT "pages_blocks_trade_offs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_beyond_work_principles" ADD CONSTRAINT "pages_blocks_beyond_work_principles_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_beyond_work"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_beyond_work" ADD CONSTRAINT "pages_blocks_beyond_work_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_topic_matrix_offered" ADD CONSTRAINT "pages_blocks_topic_matrix_offered_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_topic_matrix"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_topic_matrix_not_offered" ADD CONSTRAINT "pages_blocks_topic_matrix_not_offered_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_topic_matrix"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_topic_matrix" ADD CONSTRAINT "pages_blocks_topic_matrix_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_timeline_references_layers" ADD CONSTRAINT "pages_blocks_timeline_references_layers_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."pages_blocks_timeline_references"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_timeline_references" ADD CONSTRAINT "pages_blocks_timeline_references_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_timeline"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_plan_hero_plan_header" ADD CONSTRAINT "_pages_v_blocks_plan_hero_plan_header_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_plan_hero"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_plan_hero" ADD CONSTRAINT "_pages_v_blocks_plan_hero_portrait_image_id_media_id_fk" FOREIGN KEY ("portrait_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_plan_hero" ADD CONSTRAINT "_pages_v_blocks_plan_hero_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_system_map_layers_evidence" ADD CONSTRAINT "_pages_v_blocks_system_map_layers_evidence_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_system_map_layers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_system_map_layers" ADD CONSTRAINT "_pages_v_blocks_system_map_layers_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_system_map"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_system_map" ADD CONSTRAINT "_pages_v_blocks_system_map_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_trade_offs_pairs" ADD CONSTRAINT "_pages_v_blocks_trade_offs_pairs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_trade_offs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_trade_offs" ADD CONSTRAINT "_pages_v_blocks_trade_offs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_beyond_work_principles" ADD CONSTRAINT "_pages_v_blocks_beyond_work_principles_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_beyond_work"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_beyond_work" ADD CONSTRAINT "_pages_v_blocks_beyond_work_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_topic_matrix_offered" ADD CONSTRAINT "_pages_v_blocks_topic_matrix_offered_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_topic_matrix"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_topic_matrix_not_offered" ADD CONSTRAINT "_pages_v_blocks_topic_matrix_not_offered_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_topic_matrix"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_topic_matrix" ADD CONSTRAINT "_pages_v_blocks_topic_matrix_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_timeline_references_layers" ADD CONSTRAINT "_pages_v_blocks_timeline_references_layers_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_pages_v_blocks_timeline_references"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_timeline_references" ADD CONSTRAINT "_pages_v_blocks_timeline_references_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_timeline"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_blocks_plan_hero_plan_header_order_idx" ON "pages_blocks_plan_hero_plan_header" USING btree ("_order");
  CREATE INDEX "pages_blocks_plan_hero_plan_header_parent_id_idx" ON "pages_blocks_plan_hero_plan_header" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "pages_blocks_plan_hero_plan_header_parent_uuid_idx" ON "pages_blocks_plan_hero_plan_header" USING btree ("_parent_id","_locale","_uuid");
  CREATE INDEX "pages_blocks_plan_hero_plan_header_locale_idx" ON "pages_blocks_plan_hero_plan_header" USING btree ("_locale");
  CREATE INDEX "pages_blocks_plan_hero_order_idx" ON "pages_blocks_plan_hero" USING btree ("_order");
  CREATE INDEX "pages_blocks_plan_hero_parent_id_idx" ON "pages_blocks_plan_hero" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_plan_hero_path_idx" ON "pages_blocks_plan_hero" USING btree ("_path");
  CREATE INDEX "pages_blocks_plan_hero_locale_idx" ON "pages_blocks_plan_hero" USING btree ("_locale");
  CREATE INDEX "pages_blocks_plan_hero_portrait_portrait_image_idx" ON "pages_blocks_plan_hero" USING btree ("portrait_image_id");
  CREATE INDEX "pages_blocks_system_map_layers_evidence_order_idx" ON "pages_blocks_system_map_layers_evidence" USING btree ("_order");
  CREATE INDEX "pages_blocks_system_map_layers_evidence_parent_id_idx" ON "pages_blocks_system_map_layers_evidence" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "pages_blocks_system_map_layers_evidence_parent_uuid_idx" ON "pages_blocks_system_map_layers_evidence" USING btree ("_parent_id","_locale","_uuid");
  CREATE INDEX "pages_blocks_system_map_layers_evidence_locale_idx" ON "pages_blocks_system_map_layers_evidence" USING btree ("_locale");
  CREATE INDEX "pages_blocks_system_map_layers_order_idx" ON "pages_blocks_system_map_layers" USING btree ("_order");
  CREATE INDEX "pages_blocks_system_map_layers_parent_id_idx" ON "pages_blocks_system_map_layers" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "pages_blocks_system_map_layers_parent_uuid_idx" ON "pages_blocks_system_map_layers" USING btree ("_parent_id","_locale","_uuid");
  CREATE INDEX "pages_blocks_system_map_layers_locale_idx" ON "pages_blocks_system_map_layers" USING btree ("_locale");
  CREATE INDEX "pages_blocks_system_map_order_idx" ON "pages_blocks_system_map" USING btree ("_order");
  CREATE INDEX "pages_blocks_system_map_parent_id_idx" ON "pages_blocks_system_map" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_system_map_path_idx" ON "pages_blocks_system_map" USING btree ("_path");
  CREATE INDEX "pages_blocks_system_map_locale_idx" ON "pages_blocks_system_map" USING btree ("_locale");
  CREATE INDEX "pages_blocks_trade_offs_pairs_order_idx" ON "pages_blocks_trade_offs_pairs" USING btree ("_order");
  CREATE INDEX "pages_blocks_trade_offs_pairs_parent_id_idx" ON "pages_blocks_trade_offs_pairs" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "pages_blocks_trade_offs_pairs_parent_uuid_idx" ON "pages_blocks_trade_offs_pairs" USING btree ("_parent_id","_locale","_uuid");
  CREATE INDEX "pages_blocks_trade_offs_pairs_locale_idx" ON "pages_blocks_trade_offs_pairs" USING btree ("_locale");
  CREATE INDEX "pages_blocks_trade_offs_order_idx" ON "pages_blocks_trade_offs" USING btree ("_order");
  CREATE INDEX "pages_blocks_trade_offs_parent_id_idx" ON "pages_blocks_trade_offs" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_trade_offs_path_idx" ON "pages_blocks_trade_offs" USING btree ("_path");
  CREATE INDEX "pages_blocks_trade_offs_locale_idx" ON "pages_blocks_trade_offs" USING btree ("_locale");
  CREATE INDEX "pages_blocks_beyond_work_principles_order_idx" ON "pages_blocks_beyond_work_principles" USING btree ("_order");
  CREATE INDEX "pages_blocks_beyond_work_principles_parent_id_idx" ON "pages_blocks_beyond_work_principles" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "pages_blocks_beyond_work_principles_parent_uuid_idx" ON "pages_blocks_beyond_work_principles" USING btree ("_parent_id","_locale","_uuid");
  CREATE INDEX "pages_blocks_beyond_work_principles_locale_idx" ON "pages_blocks_beyond_work_principles" USING btree ("_locale");
  CREATE INDEX "pages_blocks_beyond_work_order_idx" ON "pages_blocks_beyond_work" USING btree ("_order");
  CREATE INDEX "pages_blocks_beyond_work_parent_id_idx" ON "pages_blocks_beyond_work" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_beyond_work_path_idx" ON "pages_blocks_beyond_work" USING btree ("_path");
  CREATE INDEX "pages_blocks_beyond_work_locale_idx" ON "pages_blocks_beyond_work" USING btree ("_locale");
  CREATE INDEX "pages_blocks_topic_matrix_offered_order_idx" ON "pages_blocks_topic_matrix_offered" USING btree ("_order");
  CREATE INDEX "pages_blocks_topic_matrix_offered_parent_id_idx" ON "pages_blocks_topic_matrix_offered" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "pages_blocks_topic_matrix_offered_parent_uuid_idx" ON "pages_blocks_topic_matrix_offered" USING btree ("_parent_id","_locale","_uuid");
  CREATE INDEX "pages_blocks_topic_matrix_offered_locale_idx" ON "pages_blocks_topic_matrix_offered" USING btree ("_locale");
  CREATE INDEX "pages_blocks_topic_matrix_not_offered_order_idx" ON "pages_blocks_topic_matrix_not_offered" USING btree ("_order");
  CREATE INDEX "pages_blocks_topic_matrix_not_offered_parent_id_idx" ON "pages_blocks_topic_matrix_not_offered" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "pages_blocks_topic_matrix_not_offered_parent_uuid_idx" ON "pages_blocks_topic_matrix_not_offered" USING btree ("_parent_id","_locale","_uuid");
  CREATE INDEX "pages_blocks_topic_matrix_not_offered_locale_idx" ON "pages_blocks_topic_matrix_not_offered" USING btree ("_locale");
  CREATE INDEX "pages_blocks_topic_matrix_order_idx" ON "pages_blocks_topic_matrix" USING btree ("_order");
  CREATE INDEX "pages_blocks_topic_matrix_parent_id_idx" ON "pages_blocks_topic_matrix" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_topic_matrix_path_idx" ON "pages_blocks_topic_matrix" USING btree ("_path");
  CREATE INDEX "pages_blocks_topic_matrix_locale_idx" ON "pages_blocks_topic_matrix" USING btree ("_locale");
  CREATE INDEX "pages_blocks_timeline_references_layers_order_idx" ON "pages_blocks_timeline_references_layers" USING btree ("order");
  CREATE INDEX "pages_blocks_timeline_references_layers_parent_idx" ON "pages_blocks_timeline_references_layers" USING btree ("parent_id");
  CREATE INDEX "pages_blocks_timeline_references_layers_locale_idx" ON "pages_blocks_timeline_references_layers" USING btree ("locale");
  CREATE INDEX "pages_blocks_timeline_references_order_idx" ON "pages_blocks_timeline_references" USING btree ("_order");
  CREATE INDEX "pages_blocks_timeline_references_parent_id_idx" ON "pages_blocks_timeline_references" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "pages_blocks_timeline_references_parent_uuid_idx" ON "pages_blocks_timeline_references" USING btree ("_parent_id","_locale","_uuid");
  CREATE INDEX "pages_blocks_timeline_references_locale_idx" ON "pages_blocks_timeline_references" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_plan_hero_plan_header_order_idx" ON "_pages_v_blocks_plan_hero_plan_header" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_plan_hero_plan_header_parent_id_idx" ON "_pages_v_blocks_plan_hero_plan_header" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_plan_hero_plan_header_locale_idx" ON "_pages_v_blocks_plan_hero_plan_header" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_plan_hero_order_idx" ON "_pages_v_blocks_plan_hero" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_plan_hero_parent_id_idx" ON "_pages_v_blocks_plan_hero" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_plan_hero_path_idx" ON "_pages_v_blocks_plan_hero" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_plan_hero_locale_idx" ON "_pages_v_blocks_plan_hero" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_plan_hero_portrait_portrait_image_idx" ON "_pages_v_blocks_plan_hero" USING btree ("portrait_image_id");
  CREATE INDEX "_pages_v_blocks_system_map_layers_evidence_order_idx" ON "_pages_v_blocks_system_map_layers_evidence" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_system_map_layers_evidence_parent_id_idx" ON "_pages_v_blocks_system_map_layers_evidence" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_system_map_layers_evidence_locale_idx" ON "_pages_v_blocks_system_map_layers_evidence" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_system_map_layers_order_idx" ON "_pages_v_blocks_system_map_layers" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_system_map_layers_parent_id_idx" ON "_pages_v_blocks_system_map_layers" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_system_map_layers_locale_idx" ON "_pages_v_blocks_system_map_layers" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_system_map_order_idx" ON "_pages_v_blocks_system_map" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_system_map_parent_id_idx" ON "_pages_v_blocks_system_map" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_system_map_path_idx" ON "_pages_v_blocks_system_map" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_system_map_locale_idx" ON "_pages_v_blocks_system_map" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_trade_offs_pairs_order_idx" ON "_pages_v_blocks_trade_offs_pairs" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_trade_offs_pairs_parent_id_idx" ON "_pages_v_blocks_trade_offs_pairs" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_trade_offs_pairs_locale_idx" ON "_pages_v_blocks_trade_offs_pairs" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_trade_offs_order_idx" ON "_pages_v_blocks_trade_offs" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_trade_offs_parent_id_idx" ON "_pages_v_blocks_trade_offs" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_trade_offs_path_idx" ON "_pages_v_blocks_trade_offs" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_trade_offs_locale_idx" ON "_pages_v_blocks_trade_offs" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_beyond_work_principles_order_idx" ON "_pages_v_blocks_beyond_work_principles" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_beyond_work_principles_parent_id_idx" ON "_pages_v_blocks_beyond_work_principles" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_beyond_work_principles_locale_idx" ON "_pages_v_blocks_beyond_work_principles" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_beyond_work_order_idx" ON "_pages_v_blocks_beyond_work" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_beyond_work_parent_id_idx" ON "_pages_v_blocks_beyond_work" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_beyond_work_path_idx" ON "_pages_v_blocks_beyond_work" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_beyond_work_locale_idx" ON "_pages_v_blocks_beyond_work" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_topic_matrix_offered_order_idx" ON "_pages_v_blocks_topic_matrix_offered" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_topic_matrix_offered_parent_id_idx" ON "_pages_v_blocks_topic_matrix_offered" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_topic_matrix_offered_locale_idx" ON "_pages_v_blocks_topic_matrix_offered" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_topic_matrix_not_offered_order_idx" ON "_pages_v_blocks_topic_matrix_not_offered" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_topic_matrix_not_offered_parent_id_idx" ON "_pages_v_blocks_topic_matrix_not_offered" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_topic_matrix_not_offered_locale_idx" ON "_pages_v_blocks_topic_matrix_not_offered" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_topic_matrix_order_idx" ON "_pages_v_blocks_topic_matrix" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_topic_matrix_parent_id_idx" ON "_pages_v_blocks_topic_matrix" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_topic_matrix_path_idx" ON "_pages_v_blocks_topic_matrix" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_topic_matrix_locale_idx" ON "_pages_v_blocks_topic_matrix" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_timeline_references_layers_order_idx" ON "_pages_v_blocks_timeline_references_layers" USING btree ("order");
  CREATE INDEX "_pages_v_blocks_timeline_references_layers_parent_idx" ON "_pages_v_blocks_timeline_references_layers" USING btree ("parent_id");
  CREATE INDEX "_pages_v_blocks_timeline_references_layers_locale_idx" ON "_pages_v_blocks_timeline_references_layers" USING btree ("locale");
  CREATE INDEX "_pages_v_blocks_timeline_references_order_idx" ON "_pages_v_blocks_timeline_references" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_timeline_references_parent_id_idx" ON "_pages_v_blocks_timeline_references" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_timeline_references_locale_idx" ON "_pages_v_blocks_timeline_references" USING btree ("_locale");`);
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "pages_blocks_plan_hero_plan_header" CASCADE;
  DROP TABLE "pages_blocks_plan_hero" CASCADE;
  DROP TABLE "pages_blocks_system_map_layers_evidence" CASCADE;
  DROP TABLE "pages_blocks_system_map_layers" CASCADE;
  DROP TABLE "pages_blocks_system_map" CASCADE;
  DROP TABLE "pages_blocks_trade_offs_pairs" CASCADE;
  DROP TABLE "pages_blocks_trade_offs" CASCADE;
  DROP TABLE "pages_blocks_beyond_work_principles" CASCADE;
  DROP TABLE "pages_blocks_beyond_work" CASCADE;
  DROP TABLE "pages_blocks_topic_matrix_offered" CASCADE;
  DROP TABLE "pages_blocks_topic_matrix_not_offered" CASCADE;
  DROP TABLE "pages_blocks_topic_matrix" CASCADE;
  DROP TABLE "pages_blocks_timeline_references_layers" CASCADE;
  DROP TABLE "pages_blocks_timeline_references" CASCADE;
  DROP TABLE "_pages_v_blocks_plan_hero_plan_header" CASCADE;
  DROP TABLE "_pages_v_blocks_plan_hero" CASCADE;
  DROP TABLE "_pages_v_blocks_system_map_layers_evidence" CASCADE;
  DROP TABLE "_pages_v_blocks_system_map_layers" CASCADE;
  DROP TABLE "_pages_v_blocks_system_map" CASCADE;
  DROP TABLE "_pages_v_blocks_trade_offs_pairs" CASCADE;
  DROP TABLE "_pages_v_blocks_trade_offs" CASCADE;
  DROP TABLE "_pages_v_blocks_beyond_work_principles" CASCADE;
  DROP TABLE "_pages_v_blocks_beyond_work" CASCADE;
  DROP TABLE "_pages_v_blocks_topic_matrix_offered" CASCADE;
  DROP TABLE "_pages_v_blocks_topic_matrix_not_offered" CASCADE;
  DROP TABLE "_pages_v_blocks_topic_matrix" CASCADE;
  DROP TABLE "_pages_v_blocks_timeline_references_layers" CASCADE;
  DROP TABLE "_pages_v_blocks_timeline_references" CASCADE;
  ALTER TABLE "pages_blocks_timeline" DROP COLUMN IF EXISTS "references_heading";
  ALTER TABLE "_pages_v_blocks_timeline" DROP COLUMN IF EXISTS "references_heading";
  DROP TYPE "public"."enum_pages_blocks_system_map_layers_layer";
  DROP TYPE "public"."enum_pages_blocks_timeline_references_layers";
  DROP TYPE "public"."enum__pages_v_blocks_system_map_layers_layer";
  DROP TYPE "public"."enum__pages_v_blocks_timeline_references_layers";`);
}
