import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'
import { migrateSQLRowIDs } from '@payloadcms/db-postgres/migration-utils'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await migrateSQLRowIDs({ db, plan: {
    "createStatements": [
      "CREATE TABLE \"__payload_rows_1\" (\n\t\"_order\" integer NOT NULL,\n\t\"_parent_id\" integer NOT NULL,\n\t\"id\" serial PRIMARY KEY NOT NULL,\n\t\"created_at\" timestamp(3) with time zone,\n\t\"expires_at\" timestamp(3) with time zone NOT NULL,\n\t\"refresh_count\" numeric,\n\t\"refreshed_at\" timestamp(3) with time zone,\n\t\"label\" varchar,\n\t\"type\" varchar,\n\t\"metadata\" jsonb,\n\t\"_uuid\" varchar NOT NULL\n);\n",
      "CREATE TABLE \"__payload_rows_3\" (\n\t\"_order\" integer NOT NULL,\n\t\"_parent_id\" integer NOT NULL,\n\t\"_path\" text NOT NULL,\n\t\"_locale\" \"_locales\" NOT NULL,\n\t\"id\" serial PRIMARY KEY NOT NULL,\n\t\"heading\" varchar,\n\t\"subheading\" varchar,\n\t\"background_image_id\" integer,\n\t\"show_stack_badge\" boolean DEFAULT true,\n\t\"cta_label\" varchar,\n\t\"cta_link\" varchar,\n\t\"cta_label2\" varchar,\n\t\"cta_link2\" varchar,\n\t\"block_name\" varchar,\n\t\"_uuid\" varchar\n);\n",
      "CREATE TABLE \"__payload_rows_5\" (\n\t\"_order\" integer NOT NULL,\n\t\"_parent_id\" integer NOT NULL,\n\t\"_path\" text NOT NULL,\n\t\"_locale\" \"_locales\" NOT NULL,\n\t\"id\" serial PRIMARY KEY NOT NULL,\n\t\"badge_label\" varchar DEFAULT 'Status',\n\t\"title\" varchar,\n\t\"description\" varchar,\n\t\"block_name\" varchar,\n\t\"_uuid\" varchar\n);\n",
      "CREATE TABLE \"__payload_rows_7\" (\n\t\"_order\" integer NOT NULL,\n\t\"_parent_id\" integer NOT NULL,\n\t\"_locale\" \"_locales\" NOT NULL,\n\t\"id\" serial PRIMARY KEY NOT NULL,\n\t\"topic\" varchar,\n\t\"_uuid\" varchar\n);\n",
      "CREATE TABLE \"__payload_rows_9\" (\n\t\"_order\" integer NOT NULL,\n\t\"_parent_id\" integer NOT NULL,\n\t\"_path\" text NOT NULL,\n\t\"_locale\" \"_locales\" NOT NULL,\n\t\"id\" serial PRIMARY KEY NOT NULL,\n\t\"heading\" varchar,\n\t\"block_name\" varchar,\n\t\"_uuid\" varchar\n);\n",
      "CREATE TABLE \"__payload_rows_11\" (\n\t\"_order\" integer NOT NULL,\n\t\"_parent_id\" integer NOT NULL,\n\t\"_locale\" \"_locales\" NOT NULL,\n\t\"id\" serial PRIMARY KEY NOT NULL,\n\t\"highlight\" varchar,\n\t\"title\" varchar,\n\t\"description\" varchar,\n\t\"cta_label\" varchar,\n\t\"cta_link\" varchar,\n\t\"icon_name\" \"enum_pages_blocks_bento_grid_items_icon_name\",\n\t\"featured\" boolean DEFAULT false,\n\t\"_uuid\" varchar\n);\n",
      "CREATE TABLE \"__payload_rows_13\" (\n\t\"_order\" integer NOT NULL,\n\t\"_parent_id\" integer NOT NULL,\n\t\"_path\" text NOT NULL,\n\t\"_locale\" \"_locales\" NOT NULL,\n\t\"id\" serial PRIMARY KEY NOT NULL,\n\t\"section_label\" varchar DEFAULT 'Architektur',\n\t\"heading\" varchar,\n\t\"description\" varchar,\n\t\"block_name\" varchar,\n\t\"_uuid\" varchar\n);\n",
      "CREATE TABLE \"__payload_rows_15\" (\n\t\"_order\" integer NOT NULL,\n\t\"_parent_id\" integer NOT NULL,\n\t\"_locale\" \"_locales\" NOT NULL,\n\t\"id\" serial PRIMARY KEY NOT NULL,\n\t\"title\" varchar,\n\t\"subtitle\" varchar,\n\t\"summary\" varchar,\n\t\"stack\" varchar,\n\t\"metric_label\" varchar,\n\t\"metric_value\" varchar,\n\t\"_uuid\" varchar\n);\n",
      "CREATE TABLE \"__payload_rows_17\" (\n\t\"_order\" integer NOT NULL,\n\t\"_parent_id\" integer NOT NULL,\n\t\"_locale\" \"_locales\" NOT NULL,\n\t\"id\" serial PRIMARY KEY NOT NULL,\n\t\"title\" varchar,\n\t\"text\" varchar,\n\t\"_uuid\" varchar\n);\n",
      "CREATE TABLE \"__payload_rows_19\" (\n\t\"_order\" integer NOT NULL,\n\t\"_parent_id\" integer NOT NULL,\n\t\"_path\" text NOT NULL,\n\t\"_locale\" \"_locales\" NOT NULL,\n\t\"id\" serial PRIMARY KEY NOT NULL,\n\t\"section_label\" varchar,\n\t\"heading\" varchar,\n\t\"body\" varchar,\n\t\"block_name\" varchar,\n\t\"_uuid\" varchar\n);\n",
      "CREATE TABLE \"__payload_rows_21\" (\n\t\"_order\" integer NOT NULL,\n\t\"_parent_id\" integer NOT NULL,\n\t\"_locale\" \"_locales\" NOT NULL,\n\t\"id\" serial PRIMARY KEY NOT NULL,\n\t\"label\" varchar,\n\t\"value\" varchar,\n\t\"_uuid\" varchar\n);\n",
      "CREATE TABLE \"__payload_rows_23\" (\n\t\"_order\" integer NOT NULL,\n\t\"_parent_id\" integer NOT NULL,\n\t\"_path\" text NOT NULL,\n\t\"_locale\" \"_locales\" NOT NULL,\n\t\"id\" serial PRIMARY KEY NOT NULL,\n\t\"client\" varchar,\n\t\"period\" varchar,\n\t\"context\" varchar,\n\t\"solution\" varchar,\n\t\"contribution\" varchar,\n\t\"role\" varchar,\n\t\"link\" varchar,\n\t\"link_label\" varchar,\n\t\"block_name\" varchar,\n\t\"_uuid\" varchar\n);\n",
      "CREATE TABLE \"__payload_rows_25\" (\n\t\"_order\" integer NOT NULL,\n\t\"_parent_id\" integer NOT NULL,\n\t\"_path\" text NOT NULL,\n\t\"_locale\" \"_locales\" NOT NULL,\n\t\"id\" serial PRIMARY KEY NOT NULL,\n\t\"heading\" varchar,\n\t\"block_name\" varchar,\n\t\"_uuid\" varchar\n);\n",
      "CREATE TABLE \"__payload_rows_27\" (\n\t\"_order\" integer NOT NULL,\n\t\"_parent_id\" integer NOT NULL,\n\t\"_locale\" \"_locales\" NOT NULL,\n\t\"id\" serial PRIMARY KEY NOT NULL,\n\t\"title\" varchar,\n\t\"_uuid\" varchar\n);\n",
      "CREATE TABLE \"__payload_rows_29\" (\n\t\"_order\" integer NOT NULL,\n\t\"_parent_id\" integer NOT NULL,\n\t\"_locale\" \"_locales\" NOT NULL,\n\t\"id\" serial PRIMARY KEY NOT NULL,\n\t\"name\" varchar,\n\t\"tier\" \"enum_pages_blocks_tech_radar_quadrants_items_tier\",\n\t\"description\" varchar,\n\t\"_uuid\" varchar\n);\n",
      "CREATE TABLE \"__payload_rows_31\" (\n\t\"_order\" integer NOT NULL,\n\t\"_parent_id\" integer NOT NULL,\n\t\"_path\" text NOT NULL,\n\t\"_locale\" \"_locales\" NOT NULL,\n\t\"id\" serial PRIMARY KEY NOT NULL,\n\t\"heading\" varchar,\n\t\"description\" varchar,\n\t\"cta_label\" varchar,\n\t\"cta_link\" varchar,\n\t\"block_name\" varchar,\n\t\"_uuid\" varchar\n);\n",
      "CREATE TABLE \"__payload_rows_33\" (\n\t\"_order\" integer NOT NULL,\n\t\"_parent_id\" integer NOT NULL,\n\t\"_locale\" \"_locales\" NOT NULL,\n\t\"id\" serial PRIMARY KEY NOT NULL,\n\t\"name\" varchar,\n\t\"level\" varchar,\n\t\"description\" varchar,\n\t\"icon_name\" \"enum_pages_blocks_skillset_items_icon_name\",\n\t\"highlight\" boolean DEFAULT false,\n\t\"_uuid\" varchar\n);\n",
      "CREATE TABLE \"__payload_rows_35\" (\n\t\"_order\" integer NOT NULL,\n\t\"_parent_id\" integer NOT NULL,\n\t\"_path\" text NOT NULL,\n\t\"_locale\" \"_locales\" NOT NULL,\n\t\"id\" serial PRIMARY KEY NOT NULL,\n\t\"heading\" varchar,\n\t\"block_name\" varchar,\n\t\"_uuid\" varchar\n);\n",
      "CREATE TABLE \"__payload_rows_37\" (\n\t\"_order\" integer NOT NULL,\n\t\"_parent_id\" integer NOT NULL,\n\t\"_locale\" \"_locales\" NOT NULL,\n\t\"id\" serial PRIMARY KEY NOT NULL,\n\t\"period\" varchar,\n\t\"company\" varchar,\n\t\"role\" varchar,\n\t\"highlights\" varchar,\n\t\"_uuid\" varchar\n);\n",
      "CREATE TABLE \"__payload_rows_39\" (\n\t\"_order\" integer NOT NULL,\n\t\"_parent_id\" integer NOT NULL,\n\t\"_path\" text NOT NULL,\n\t\"_locale\" \"_locales\" NOT NULL,\n\t\"id\" serial PRIMARY KEY NOT NULL,\n\t\"heading\" varchar,\n\t\"block_name\" varchar,\n\t\"_uuid\" varchar\n);\n",
      "CREATE TABLE \"__payload_rows_41\" (\n\t\"_order\" integer NOT NULL,\n\t\"_parent_id\" integer NOT NULL,\n\t\"_locale\" \"_locales\" NOT NULL,\n\t\"id\" serial PRIMARY KEY NOT NULL,\n\t\"quote\" varchar,\n\t\"author\" varchar,\n\t\"role\" varchar,\n\t\"_uuid\" varchar\n);\n",
      "CREATE TABLE \"__payload_rows_43\" (\n\t\"_order\" integer NOT NULL,\n\t\"_parent_id\" integer NOT NULL,\n\t\"_path\" text NOT NULL,\n\t\"_locale\" \"_locales\" NOT NULL,\n\t\"id\" serial PRIMARY KEY NOT NULL,\n\t\"heading\" varchar,\n\t\"block_name\" varchar,\n\t\"_uuid\" varchar\n);\n",
      "CREATE TABLE \"__payload_rows_45\" (\n\t\"_order\" integer NOT NULL,\n\t\"_parent_id\" integer NOT NULL,\n\t\"_locale\" \"_locales\" NOT NULL,\n\t\"id\" serial PRIMARY KEY NOT NULL,\n\t\"title\" varchar,\n\t\"description\" varchar,\n\t\"icon_name\" \"enum_pages_blocks_feature_grid_features_icon_name\",\n\t\"_uuid\" varchar\n);\n",
      "CREATE TABLE \"__payload_rows_47\" (\n\t\"_order\" integer NOT NULL,\n\t\"_parent_id\" integer NOT NULL,\n\t\"_path\" text NOT NULL,\n\t\"_locale\" \"_locales\" NOT NULL,\n\t\"id\" serial PRIMARY KEY NOT NULL,\n\t\"heading\" varchar,\n\t\"text\" jsonb,\n\t\"image_id\" integer,\n\t\"image_position\" \"enum_pages_blocks_image_text_image_position\" DEFAULT 'left',\n\t\"block_name\" varchar,\n\t\"_uuid\" varchar\n);\n",
      "CREATE TABLE \"__payload_rows_49\" (\n\t\"_order\" integer NOT NULL,\n\t\"_parent_id\" integer NOT NULL,\n\t\"_path\" text NOT NULL,\n\t\"_locale\" \"_locales\" NOT NULL,\n\t\"id\" serial PRIMARY KEY NOT NULL,\n\t\"content\" jsonb,\n\t\"block_name\" varchar,\n\t\"_uuid\" varchar\n);\n",
      "CREATE TABLE \"__payload_rows_51\" (\n\t\"_order\" integer NOT NULL,\n\t\"_parent_id\" integer NOT NULL,\n\t\"_path\" text NOT NULL,\n\t\"_locale\" \"_locales\" NOT NULL,\n\t\"id\" serial PRIMARY KEY NOT NULL,\n\t\"heading\" varchar,\n\t\"text\" varchar,\n\t\"button_label\" varchar,\n\t\"button_link\" varchar,\n\t\"style\" \"enum_pages_blocks_call_to_action_style\" DEFAULT 'primary',\n\t\"block_name\" varchar,\n\t\"_uuid\" varchar\n);\n",
      "CREATE TABLE \"__payload_rows_53\" (\n\t\"_order\" integer NOT NULL,\n\t\"_parent_id\" integer NOT NULL,\n\t\"_path\" text NOT NULL,\n\t\"_locale\" \"_locales\" NOT NULL,\n\t\"id\" serial PRIMARY KEY NOT NULL,\n\t\"eyebrow\" varchar,\n\t\"heading\" varchar,\n\t\"intro\" varchar,\n\t\"empty_state\" varchar,\n\t\"page_size\" numeric DEFAULT 6,\n\t\"show_filter\" boolean DEFAULT true,\n\t\"feature_first\" boolean DEFAULT true,\n\t\"block_name\" varchar,\n\t\"_uuid\" varchar\n);\n",
      "CREATE TABLE \"__payload_rows_55\" (\n\t\"_order\" integer NOT NULL,\n\t\"_parent_id\" integer NOT NULL,\n\t\"_locale\" \"_locales\" NOT NULL,\n\t\"id\" serial PRIMARY KEY NOT NULL,\n\t\"label\" varchar NOT NULL,\n\t\"link\" varchar NOT NULL,\n\t\"new_tab\" boolean,\n\t\"_uuid\" varchar\n);\n",
      "CREATE TABLE \"__payload_rows_57\" (\n\t\"_order\" integer NOT NULL,\n\t\"_parent_id\" integer NOT NULL,\n\t\"_locale\" \"_locales\" NOT NULL,\n\t\"id\" serial PRIMARY KEY NOT NULL,\n\t\"label\" varchar NOT NULL,\n\t\"link\" varchar NOT NULL,\n\t\"_uuid\" varchar\n);\n",
      "CREATE TABLE \"__payload_rows_59\" (\n\t\"_order\" integer NOT NULL,\n\t\"_parent_id\" integer NOT NULL,\n\t\"id\" serial PRIMARY KEY NOT NULL,\n\t\"url\" varchar NOT NULL,\n\t\"_uuid\" varchar\n);\n",
      "CREATE TABLE \"__payload_rows_61\" (\n\t\"_order\" integer NOT NULL,\n\t\"_parent_id\" integer NOT NULL,\n\t\"id\" serial PRIMARY KEY NOT NULL,\n\t\"code\" varchar NOT NULL,\n\t\"_uuid\" varchar\n);\n",
      "CREATE TABLE \"__payload_rows_63\" (\n\t\"_order\" integer NOT NULL,\n\t\"_parent_id\" integer NOT NULL,\n\t\"_locale\" \"_locales\" NOT NULL,\n\t\"id\" serial PRIMARY KEY NOT NULL,\n\t\"key\" varchar NOT NULL,\n\t\"text\" varchar,\n\t\"values\" varchar,\n\t\"_uuid\" varchar\n);\n",
      "ALTER TABLE \"__payload_rows_1\" ADD CONSTRAINT \"users_sessions_parent_id_fk\" FOREIGN KEY (\"_parent_id\") REFERENCES \"public\".\"users\"(\"id\") ON DELETE cascade ON UPDATE no action;",
      "ALTER TABLE \"__payload_rows_3\" ADD CONSTRAINT \"pages_blocks_hero_background_image_id_media_id_fk\" FOREIGN KEY (\"background_image_id\") REFERENCES \"public\".\"media\"(\"id\") ON DELETE set null ON UPDATE no action;",
      "ALTER TABLE \"__payload_rows_3\" ADD CONSTRAINT \"pages_blocks_hero_parent_id_fk\" FOREIGN KEY (\"_parent_id\") REFERENCES \"public\".\"pages\"(\"id\") ON DELETE cascade ON UPDATE no action;",
      "ALTER TABLE \"__payload_rows_5\" ADD CONSTRAINT \"pages_blocks_status_block_parent_id_fk\" FOREIGN KEY (\"_parent_id\") REFERENCES \"public\".\"pages\"(\"id\") ON DELETE cascade ON UPDATE no action;",
      "ALTER TABLE \"__payload_rows_7\" ADD CONSTRAINT \"pages_blocks_status_block_network_topics_parent_id_fk\" FOREIGN KEY (\"_parent_id\") REFERENCES \"public\".\"__payload_rows_5\"(\"id\") ON DELETE cascade ON UPDATE no action;",
      "ALTER TABLE \"__payload_rows_9\" ADD CONSTRAINT \"pages_blocks_bento_grid_parent_id_fk\" FOREIGN KEY (\"_parent_id\") REFERENCES \"public\".\"pages\"(\"id\") ON DELETE cascade ON UPDATE no action;",
      "ALTER TABLE \"__payload_rows_11\" ADD CONSTRAINT \"pages_blocks_bento_grid_items_parent_id_fk\" FOREIGN KEY (\"_parent_id\") REFERENCES \"public\".\"__payload_rows_9\"(\"id\") ON DELETE cascade ON UPDATE no action;",
      "ALTER TABLE \"__payload_rows_13\" ADD CONSTRAINT \"pages_blocks_architecture_diagram_parent_id_fk\" FOREIGN KEY (\"_parent_id\") REFERENCES \"public\".\"pages\"(\"id\") ON DELETE cascade ON UPDATE no action;",
      "ALTER TABLE \"__payload_rows_15\" ADD CONSTRAINT \"arch_lay_parent_id_fk\" FOREIGN KEY (\"_parent_id\") REFERENCES \"public\".\"__payload_rows_13\"(\"id\") ON DELETE cascade ON UPDATE no action;",
      "ALTER TABLE \"__payload_rows_17\" ADD CONSTRAINT \"arch_pri_parent_id_fk\" FOREIGN KEY (\"_parent_id\") REFERENCES \"public\".\"__payload_rows_15\"(\"id\") ON DELETE cascade ON UPDATE no action;",
      "ALTER TABLE \"__payload_rows_19\" ADD CONSTRAINT \"pages_blocks_tech_section_parent_id_fk\" FOREIGN KEY (\"_parent_id\") REFERENCES \"public\".\"pages\"(\"id\") ON DELETE cascade ON UPDATE no action;",
      "ALTER TABLE \"__payload_rows_21\" ADD CONSTRAINT \"pages_blocks_tech_section_key_facts_parent_id_fk\" FOREIGN KEY (\"_parent_id\") REFERENCES \"public\".\"__payload_rows_19\"(\"id\") ON DELETE cascade ON UPDATE no action;",
      "ALTER TABLE \"__payload_rows_23\" ADD CONSTRAINT \"pages_blocks_case_study_parent_id_fk\" FOREIGN KEY (\"_parent_id\") REFERENCES \"public\".\"pages\"(\"id\") ON DELETE cascade ON UPDATE no action;",
      "ALTER TABLE \"__payload_rows_25\" ADD CONSTRAINT \"pages_blocks_tech_radar_parent_id_fk\" FOREIGN KEY (\"_parent_id\") REFERENCES \"public\".\"pages\"(\"id\") ON DELETE cascade ON UPDATE no action;",
      "ALTER TABLE \"__payload_rows_27\" ADD CONSTRAINT \"pages_blocks_tech_radar_quadrants_parent_id_fk\" FOREIGN KEY (\"_parent_id\") REFERENCES \"public\".\"__payload_rows_25\"(\"id\") ON DELETE cascade ON UPDATE no action;",
      "ALTER TABLE \"__payload_rows_29\" ADD CONSTRAINT \"pages_blocks_tech_radar_quadrants_items_parent_id_fk\" FOREIGN KEY (\"_parent_id\") REFERENCES \"public\".\"__payload_rows_27\"(\"id\") ON DELETE cascade ON UPDATE no action;",
      "ALTER TABLE \"__payload_rows_31\" ADD CONSTRAINT \"pages_blocks_skillset_parent_id_fk\" FOREIGN KEY (\"_parent_id\") REFERENCES \"public\".\"pages\"(\"id\") ON DELETE cascade ON UPDATE no action;",
      "ALTER TABLE \"__payload_rows_33\" ADD CONSTRAINT \"pages_blocks_skillset_items_parent_id_fk\" FOREIGN KEY (\"_parent_id\") REFERENCES \"public\".\"__payload_rows_31\"(\"id\") ON DELETE cascade ON UPDATE no action;",
      "ALTER TABLE \"__payload_rows_35\" ADD CONSTRAINT \"pages_blocks_timeline_parent_id_fk\" FOREIGN KEY (\"_parent_id\") REFERENCES \"public\".\"pages\"(\"id\") ON DELETE cascade ON UPDATE no action;",
      "ALTER TABLE \"__payload_rows_37\" ADD CONSTRAINT \"pages_blocks_timeline_entries_parent_id_fk\" FOREIGN KEY (\"_parent_id\") REFERENCES \"public\".\"__payload_rows_35\"(\"id\") ON DELETE cascade ON UPDATE no action;",
      "ALTER TABLE \"__payload_rows_39\" ADD CONSTRAINT \"pages_blocks_testimonial_parent_id_fk\" FOREIGN KEY (\"_parent_id\") REFERENCES \"public\".\"pages\"(\"id\") ON DELETE cascade ON UPDATE no action;",
      "ALTER TABLE \"__payload_rows_41\" ADD CONSTRAINT \"pages_blocks_testimonial_items_parent_id_fk\" FOREIGN KEY (\"_parent_id\") REFERENCES \"public\".\"__payload_rows_39\"(\"id\") ON DELETE cascade ON UPDATE no action;",
      "ALTER TABLE \"__payload_rows_43\" ADD CONSTRAINT \"pages_blocks_feature_grid_parent_id_fk\" FOREIGN KEY (\"_parent_id\") REFERENCES \"public\".\"pages\"(\"id\") ON DELETE cascade ON UPDATE no action;",
      "ALTER TABLE \"__payload_rows_45\" ADD CONSTRAINT \"pages_blocks_feature_grid_features_parent_id_fk\" FOREIGN KEY (\"_parent_id\") REFERENCES \"public\".\"__payload_rows_43\"(\"id\") ON DELETE cascade ON UPDATE no action;",
      "ALTER TABLE \"__payload_rows_47\" ADD CONSTRAINT \"pages_blocks_image_text_image_id_media_id_fk\" FOREIGN KEY (\"image_id\") REFERENCES \"public\".\"media\"(\"id\") ON DELETE set null ON UPDATE no action;",
      "ALTER TABLE \"__payload_rows_47\" ADD CONSTRAINT \"pages_blocks_image_text_parent_id_fk\" FOREIGN KEY (\"_parent_id\") REFERENCES \"public\".\"pages\"(\"id\") ON DELETE cascade ON UPDATE no action;",
      "ALTER TABLE \"__payload_rows_49\" ADD CONSTRAINT \"pages_blocks_rich_text_parent_id_fk\" FOREIGN KEY (\"_parent_id\") REFERENCES \"public\".\"pages\"(\"id\") ON DELETE cascade ON UPDATE no action;",
      "ALTER TABLE \"__payload_rows_51\" ADD CONSTRAINT \"pages_blocks_call_to_action_parent_id_fk\" FOREIGN KEY (\"_parent_id\") REFERENCES \"public\".\"pages\"(\"id\") ON DELETE cascade ON UPDATE no action;",
      "ALTER TABLE \"__payload_rows_53\" ADD CONSTRAINT \"pages_blocks_project_showcase_parent_id_fk\" FOREIGN KEY (\"_parent_id\") REFERENCES \"public\".\"pages\"(\"id\") ON DELETE cascade ON UPDATE no action;",
      "ALTER TABLE \"__payload_rows_55\" ADD CONSTRAINT \"navigation_header_links_parent_id_fk\" FOREIGN KEY (\"_parent_id\") REFERENCES \"public\".\"navigation\"(\"id\") ON DELETE cascade ON UPDATE no action;",
      "ALTER TABLE \"__payload_rows_57\" ADD CONSTRAINT \"navigation_footer_links_parent_id_fk\" FOREIGN KEY (\"_parent_id\") REFERENCES \"public\".\"navigation\"(\"id\") ON DELETE cascade ON UPDATE no action;",
      "ALTER TABLE \"__payload_rows_59\" ADD CONSTRAINT \"site_settings_identity_same_as_parent_id_fk\" FOREIGN KEY (\"_parent_id\") REFERENCES \"public\".\"site_settings\"(\"id\") ON DELETE cascade ON UPDATE no action;",
      "ALTER TABLE \"__payload_rows_61\" ADD CONSTRAINT \"site_settings_identity_knows_language_parent_id_fk\" FOREIGN KEY (\"_parent_id\") REFERENCES \"public\".\"site_settings\"(\"id\") ON DELETE cascade ON UPDATE no action;",
      "ALTER TABLE \"__payload_rows_63\" ADD CONSTRAINT \"translations_copy_parent_id_fk\" FOREIGN KEY (\"_parent_id\") REFERENCES \"public\".\"translations\"(\"id\") ON DELETE cascade ON UPDATE no action;"
    ],
    "dialect": "postgresql",
    "idType": "number",
    "indexStatements": [
      "CREATE INDEX \"users_sessions_order_idx\" ON \"users_sessions\" USING btree (\"_order\");",
      "CREATE INDEX \"users_sessions_parent_id_idx\" ON \"users_sessions\" USING btree (\"_parent_id\");",
      "CREATE UNIQUE INDEX \"users_sessions_parent_uuid_idx\" ON \"users_sessions\" USING btree (\"_parent_id\",\"_uuid\");",
      "CREATE INDEX \"pages_blocks_hero_order_idx\" ON \"pages_blocks_hero\" USING btree (\"_order\");",
      "CREATE INDEX \"pages_blocks_hero_parent_id_idx\" ON \"pages_blocks_hero\" USING btree (\"_parent_id\");",
      "CREATE INDEX \"pages_blocks_hero_path_idx\" ON \"pages_blocks_hero\" USING btree (\"_path\");",
      "CREATE INDEX \"pages_blocks_hero_locale_idx\" ON \"pages_blocks_hero\" USING btree (\"_locale\");",
      "CREATE INDEX \"pages_blocks_hero_background_image_idx\" ON \"pages_blocks_hero\" USING btree (\"background_image_id\");",
      "CREATE INDEX \"pages_blocks_status_block_network_topics_order_idx\" ON \"pages_blocks_status_block_network_topics\" USING btree (\"_order\");",
      "CREATE INDEX \"pages_blocks_status_block_network_topics_parent_id_idx\" ON \"pages_blocks_status_block_network_topics\" USING btree (\"_parent_id\");",
      "CREATE INDEX \"pages_blocks_status_block_network_topics_locale_idx\" ON \"pages_blocks_status_block_network_topics\" USING btree (\"_locale\");",
      "CREATE UNIQUE INDEX \"pages_blocks_status_block_network_topics_parent_uuid_idx\" ON \"pages_blocks_status_block_network_topics\" USING btree (\"_parent_id\",\"_locale\",\"_uuid\");",
      "CREATE INDEX \"pages_blocks_status_block_order_idx\" ON \"pages_blocks_status_block\" USING btree (\"_order\");",
      "CREATE INDEX \"pages_blocks_status_block_parent_id_idx\" ON \"pages_blocks_status_block\" USING btree (\"_parent_id\");",
      "CREATE INDEX \"pages_blocks_status_block_path_idx\" ON \"pages_blocks_status_block\" USING btree (\"_path\");",
      "CREATE INDEX \"pages_blocks_status_block_locale_idx\" ON \"pages_blocks_status_block\" USING btree (\"_locale\");",
      "CREATE INDEX \"pages_blocks_bento_grid_items_order_idx\" ON \"pages_blocks_bento_grid_items\" USING btree (\"_order\");",
      "CREATE INDEX \"pages_blocks_bento_grid_items_parent_id_idx\" ON \"pages_blocks_bento_grid_items\" USING btree (\"_parent_id\");",
      "CREATE INDEX \"pages_blocks_bento_grid_items_locale_idx\" ON \"pages_blocks_bento_grid_items\" USING btree (\"_locale\");",
      "CREATE UNIQUE INDEX \"pages_blocks_bento_grid_items_parent_uuid_idx\" ON \"pages_blocks_bento_grid_items\" USING btree (\"_parent_id\",\"_locale\",\"_uuid\");",
      "CREATE INDEX \"pages_blocks_bento_grid_order_idx\" ON \"pages_blocks_bento_grid\" USING btree (\"_order\");",
      "CREATE INDEX \"pages_blocks_bento_grid_parent_id_idx\" ON \"pages_blocks_bento_grid\" USING btree (\"_parent_id\");",
      "CREATE INDEX \"pages_blocks_bento_grid_path_idx\" ON \"pages_blocks_bento_grid\" USING btree (\"_path\");",
      "CREATE INDEX \"pages_blocks_bento_grid_locale_idx\" ON \"pages_blocks_bento_grid\" USING btree (\"_locale\");",
      "CREATE INDEX \"arch_pri_order_idx\" ON \"arch_pri\" USING btree (\"_order\");",
      "CREATE INDEX \"arch_pri_parent_id_idx\" ON \"arch_pri\" USING btree (\"_parent_id\");",
      "CREATE INDEX \"arch_pri_locale_idx\" ON \"arch_pri\" USING btree (\"_locale\");",
      "CREATE UNIQUE INDEX \"arch_pri_parent_uuid_idx\" ON \"arch_pri\" USING btree (\"_parent_id\",\"_locale\",\"_uuid\");",
      "CREATE INDEX \"arch_lay_order_idx\" ON \"arch_lay\" USING btree (\"_order\");",
      "CREATE INDEX \"arch_lay_parent_id_idx\" ON \"arch_lay\" USING btree (\"_parent_id\");",
      "CREATE INDEX \"arch_lay_locale_idx\" ON \"arch_lay\" USING btree (\"_locale\");",
      "CREATE UNIQUE INDEX \"arch_lay_parent_uuid_idx\" ON \"arch_lay\" USING btree (\"_parent_id\",\"_locale\",\"_uuid\");",
      "CREATE INDEX \"pages_blocks_architecture_diagram_order_idx\" ON \"pages_blocks_architecture_diagram\" USING btree (\"_order\");",
      "CREATE INDEX \"pages_blocks_architecture_diagram_parent_id_idx\" ON \"pages_blocks_architecture_diagram\" USING btree (\"_parent_id\");",
      "CREATE INDEX \"pages_blocks_architecture_diagram_path_idx\" ON \"pages_blocks_architecture_diagram\" USING btree (\"_path\");",
      "CREATE INDEX \"pages_blocks_architecture_diagram_locale_idx\" ON \"pages_blocks_architecture_diagram\" USING btree (\"_locale\");",
      "CREATE INDEX \"pages_blocks_tech_section_key_facts_order_idx\" ON \"pages_blocks_tech_section_key_facts\" USING btree (\"_order\");",
      "CREATE INDEX \"pages_blocks_tech_section_key_facts_parent_id_idx\" ON \"pages_blocks_tech_section_key_facts\" USING btree (\"_parent_id\");",
      "CREATE INDEX \"pages_blocks_tech_section_key_facts_locale_idx\" ON \"pages_blocks_tech_section_key_facts\" USING btree (\"_locale\");",
      "CREATE UNIQUE INDEX \"pages_blocks_tech_section_key_facts_parent_uuid_idx\" ON \"pages_blocks_tech_section_key_facts\" USING btree (\"_parent_id\",\"_locale\",\"_uuid\");",
      "CREATE INDEX \"pages_blocks_tech_section_order_idx\" ON \"pages_blocks_tech_section\" USING btree (\"_order\");",
      "CREATE INDEX \"pages_blocks_tech_section_parent_id_idx\" ON \"pages_blocks_tech_section\" USING btree (\"_parent_id\");",
      "CREATE INDEX \"pages_blocks_tech_section_path_idx\" ON \"pages_blocks_tech_section\" USING btree (\"_path\");",
      "CREATE INDEX \"pages_blocks_tech_section_locale_idx\" ON \"pages_blocks_tech_section\" USING btree (\"_locale\");",
      "CREATE INDEX \"pages_blocks_case_study_order_idx\" ON \"pages_blocks_case_study\" USING btree (\"_order\");",
      "CREATE INDEX \"pages_blocks_case_study_parent_id_idx\" ON \"pages_blocks_case_study\" USING btree (\"_parent_id\");",
      "CREATE INDEX \"pages_blocks_case_study_path_idx\" ON \"pages_blocks_case_study\" USING btree (\"_path\");",
      "CREATE INDEX \"pages_blocks_case_study_locale_idx\" ON \"pages_blocks_case_study\" USING btree (\"_locale\");",
      "CREATE INDEX \"pages_blocks_tech_radar_quadrants_items_order_idx\" ON \"pages_blocks_tech_radar_quadrants_items\" USING btree (\"_order\");",
      "CREATE INDEX \"pages_blocks_tech_radar_quadrants_items_parent_id_idx\" ON \"pages_blocks_tech_radar_quadrants_items\" USING btree (\"_parent_id\");",
      "CREATE INDEX \"pages_blocks_tech_radar_quadrants_items_locale_idx\" ON \"pages_blocks_tech_radar_quadrants_items\" USING btree (\"_locale\");",
      "CREATE UNIQUE INDEX \"pages_blocks_tech_radar_quadrants_items_parent_uuid_idx\" ON \"pages_blocks_tech_radar_quadrants_items\" USING btree (\"_parent_id\",\"_locale\",\"_uuid\");",
      "CREATE INDEX \"pages_blocks_tech_radar_quadrants_order_idx\" ON \"pages_blocks_tech_radar_quadrants\" USING btree (\"_order\");",
      "CREATE INDEX \"pages_blocks_tech_radar_quadrants_parent_id_idx\" ON \"pages_blocks_tech_radar_quadrants\" USING btree (\"_parent_id\");",
      "CREATE INDEX \"pages_blocks_tech_radar_quadrants_locale_idx\" ON \"pages_blocks_tech_radar_quadrants\" USING btree (\"_locale\");",
      "CREATE UNIQUE INDEX \"pages_blocks_tech_radar_quadrants_parent_uuid_idx\" ON \"pages_blocks_tech_radar_quadrants\" USING btree (\"_parent_id\",\"_locale\",\"_uuid\");",
      "CREATE INDEX \"pages_blocks_tech_radar_order_idx\" ON \"pages_blocks_tech_radar\" USING btree (\"_order\");",
      "CREATE INDEX \"pages_blocks_tech_radar_parent_id_idx\" ON \"pages_blocks_tech_radar\" USING btree (\"_parent_id\");",
      "CREATE INDEX \"pages_blocks_tech_radar_path_idx\" ON \"pages_blocks_tech_radar\" USING btree (\"_path\");",
      "CREATE INDEX \"pages_blocks_tech_radar_locale_idx\" ON \"pages_blocks_tech_radar\" USING btree (\"_locale\");",
      "CREATE INDEX \"pages_blocks_skillset_items_order_idx\" ON \"pages_blocks_skillset_items\" USING btree (\"_order\");",
      "CREATE INDEX \"pages_blocks_skillset_items_parent_id_idx\" ON \"pages_blocks_skillset_items\" USING btree (\"_parent_id\");",
      "CREATE INDEX \"pages_blocks_skillset_items_locale_idx\" ON \"pages_blocks_skillset_items\" USING btree (\"_locale\");",
      "CREATE UNIQUE INDEX \"pages_blocks_skillset_items_parent_uuid_idx\" ON \"pages_blocks_skillset_items\" USING btree (\"_parent_id\",\"_locale\",\"_uuid\");",
      "CREATE INDEX \"pages_blocks_skillset_order_idx\" ON \"pages_blocks_skillset\" USING btree (\"_order\");",
      "CREATE INDEX \"pages_blocks_skillset_parent_id_idx\" ON \"pages_blocks_skillset\" USING btree (\"_parent_id\");",
      "CREATE INDEX \"pages_blocks_skillset_path_idx\" ON \"pages_blocks_skillset\" USING btree (\"_path\");",
      "CREATE INDEX \"pages_blocks_skillset_locale_idx\" ON \"pages_blocks_skillset\" USING btree (\"_locale\");",
      "CREATE INDEX \"pages_blocks_timeline_entries_order_idx\" ON \"pages_blocks_timeline_entries\" USING btree (\"_order\");",
      "CREATE INDEX \"pages_blocks_timeline_entries_parent_id_idx\" ON \"pages_blocks_timeline_entries\" USING btree (\"_parent_id\");",
      "CREATE INDEX \"pages_blocks_timeline_entries_locale_idx\" ON \"pages_blocks_timeline_entries\" USING btree (\"_locale\");",
      "CREATE UNIQUE INDEX \"pages_blocks_timeline_entries_parent_uuid_idx\" ON \"pages_blocks_timeline_entries\" USING btree (\"_parent_id\",\"_locale\",\"_uuid\");",
      "CREATE INDEX \"pages_blocks_timeline_order_idx\" ON \"pages_blocks_timeline\" USING btree (\"_order\");",
      "CREATE INDEX \"pages_blocks_timeline_parent_id_idx\" ON \"pages_blocks_timeline\" USING btree (\"_parent_id\");",
      "CREATE INDEX \"pages_blocks_timeline_path_idx\" ON \"pages_blocks_timeline\" USING btree (\"_path\");",
      "CREATE INDEX \"pages_blocks_timeline_locale_idx\" ON \"pages_blocks_timeline\" USING btree (\"_locale\");",
      "CREATE INDEX \"pages_blocks_testimonial_items_order_idx\" ON \"pages_blocks_testimonial_items\" USING btree (\"_order\");",
      "CREATE INDEX \"pages_blocks_testimonial_items_parent_id_idx\" ON \"pages_blocks_testimonial_items\" USING btree (\"_parent_id\");",
      "CREATE INDEX \"pages_blocks_testimonial_items_locale_idx\" ON \"pages_blocks_testimonial_items\" USING btree (\"_locale\");",
      "CREATE UNIQUE INDEX \"pages_blocks_testimonial_items_parent_uuid_idx\" ON \"pages_blocks_testimonial_items\" USING btree (\"_parent_id\",\"_locale\",\"_uuid\");",
      "CREATE INDEX \"pages_blocks_testimonial_order_idx\" ON \"pages_blocks_testimonial\" USING btree (\"_order\");",
      "CREATE INDEX \"pages_blocks_testimonial_parent_id_idx\" ON \"pages_blocks_testimonial\" USING btree (\"_parent_id\");",
      "CREATE INDEX \"pages_blocks_testimonial_path_idx\" ON \"pages_blocks_testimonial\" USING btree (\"_path\");",
      "CREATE INDEX \"pages_blocks_testimonial_locale_idx\" ON \"pages_blocks_testimonial\" USING btree (\"_locale\");",
      "CREATE INDEX \"pages_blocks_feature_grid_features_order_idx\" ON \"pages_blocks_feature_grid_features\" USING btree (\"_order\");",
      "CREATE INDEX \"pages_blocks_feature_grid_features_parent_id_idx\" ON \"pages_blocks_feature_grid_features\" USING btree (\"_parent_id\");",
      "CREATE INDEX \"pages_blocks_feature_grid_features_locale_idx\" ON \"pages_blocks_feature_grid_features\" USING btree (\"_locale\");",
      "CREATE UNIQUE INDEX \"pages_blocks_feature_grid_features_parent_uuid_idx\" ON \"pages_blocks_feature_grid_features\" USING btree (\"_parent_id\",\"_locale\",\"_uuid\");",
      "CREATE INDEX \"pages_blocks_feature_grid_order_idx\" ON \"pages_blocks_feature_grid\" USING btree (\"_order\");",
      "CREATE INDEX \"pages_blocks_feature_grid_parent_id_idx\" ON \"pages_blocks_feature_grid\" USING btree (\"_parent_id\");",
      "CREATE INDEX \"pages_blocks_feature_grid_path_idx\" ON \"pages_blocks_feature_grid\" USING btree (\"_path\");",
      "CREATE INDEX \"pages_blocks_feature_grid_locale_idx\" ON \"pages_blocks_feature_grid\" USING btree (\"_locale\");",
      "CREATE INDEX \"pages_blocks_image_text_order_idx\" ON \"pages_blocks_image_text\" USING btree (\"_order\");",
      "CREATE INDEX \"pages_blocks_image_text_parent_id_idx\" ON \"pages_blocks_image_text\" USING btree (\"_parent_id\");",
      "CREATE INDEX \"pages_blocks_image_text_path_idx\" ON \"pages_blocks_image_text\" USING btree (\"_path\");",
      "CREATE INDEX \"pages_blocks_image_text_locale_idx\" ON \"pages_blocks_image_text\" USING btree (\"_locale\");",
      "CREATE INDEX \"pages_blocks_image_text_image_idx\" ON \"pages_blocks_image_text\" USING btree (\"image_id\");",
      "CREATE INDEX \"pages_blocks_rich_text_order_idx\" ON \"pages_blocks_rich_text\" USING btree (\"_order\");",
      "CREATE INDEX \"pages_blocks_rich_text_parent_id_idx\" ON \"pages_blocks_rich_text\" USING btree (\"_parent_id\");",
      "CREATE INDEX \"pages_blocks_rich_text_path_idx\" ON \"pages_blocks_rich_text\" USING btree (\"_path\");",
      "CREATE INDEX \"pages_blocks_rich_text_locale_idx\" ON \"pages_blocks_rich_text\" USING btree (\"_locale\");",
      "CREATE INDEX \"pages_blocks_call_to_action_order_idx\" ON \"pages_blocks_call_to_action\" USING btree (\"_order\");",
      "CREATE INDEX \"pages_blocks_call_to_action_parent_id_idx\" ON \"pages_blocks_call_to_action\" USING btree (\"_parent_id\");",
      "CREATE INDEX \"pages_blocks_call_to_action_path_idx\" ON \"pages_blocks_call_to_action\" USING btree (\"_path\");",
      "CREATE INDEX \"pages_blocks_call_to_action_locale_idx\" ON \"pages_blocks_call_to_action\" USING btree (\"_locale\");",
      "CREATE INDEX \"pages_blocks_project_showcase_order_idx\" ON \"pages_blocks_project_showcase\" USING btree (\"_order\");",
      "CREATE INDEX \"pages_blocks_project_showcase_parent_id_idx\" ON \"pages_blocks_project_showcase\" USING btree (\"_parent_id\");",
      "CREATE INDEX \"pages_blocks_project_showcase_path_idx\" ON \"pages_blocks_project_showcase\" USING btree (\"_path\");",
      "CREATE INDEX \"pages_blocks_project_showcase_locale_idx\" ON \"pages_blocks_project_showcase\" USING btree (\"_locale\");",
      "CREATE INDEX \"navigation_header_links_order_idx\" ON \"navigation_header_links\" USING btree (\"_order\");",
      "CREATE INDEX \"navigation_header_links_parent_id_idx\" ON \"navigation_header_links\" USING btree (\"_parent_id\");",
      "CREATE INDEX \"navigation_header_links_locale_idx\" ON \"navigation_header_links\" USING btree (\"_locale\");",
      "CREATE UNIQUE INDEX \"navigation_header_links_parent_uuid_idx\" ON \"navigation_header_links\" USING btree (\"_parent_id\",\"_locale\",\"_uuid\");",
      "CREATE INDEX \"navigation_footer_links_order_idx\" ON \"navigation_footer_links\" USING btree (\"_order\");",
      "CREATE INDEX \"navigation_footer_links_parent_id_idx\" ON \"navigation_footer_links\" USING btree (\"_parent_id\");",
      "CREATE INDEX \"navigation_footer_links_locale_idx\" ON \"navigation_footer_links\" USING btree (\"_locale\");",
      "CREATE UNIQUE INDEX \"navigation_footer_links_parent_uuid_idx\" ON \"navigation_footer_links\" USING btree (\"_parent_id\",\"_locale\",\"_uuid\");",
      "CREATE INDEX \"site_settings_identity_same_as_order_idx\" ON \"site_settings_identity_same_as\" USING btree (\"_order\");",
      "CREATE INDEX \"site_settings_identity_same_as_parent_id_idx\" ON \"site_settings_identity_same_as\" USING btree (\"_parent_id\");",
      "CREATE UNIQUE INDEX \"site_settings_identity_same_as_parent_uuid_idx\" ON \"site_settings_identity_same_as\" USING btree (\"_parent_id\",\"_uuid\");",
      "CREATE INDEX \"site_settings_identity_knows_language_order_idx\" ON \"site_settings_identity_knows_language\" USING btree (\"_order\");",
      "CREATE INDEX \"site_settings_identity_knows_language_parent_id_idx\" ON \"site_settings_identity_knows_language\" USING btree (\"_parent_id\");",
      "CREATE UNIQUE INDEX \"site_settings_identity_knows_language_parent_uuid_idx\" ON \"site_settings_identity_knows_language\" USING btree (\"_parent_id\",\"_uuid\");",
      "CREATE INDEX \"translations_copy_order_idx\" ON \"translations_copy\" USING btree (\"_order\");",
      "CREATE INDEX \"translations_copy_parent_id_idx\" ON \"translations_copy\" USING btree (\"_parent_id\");",
      "CREATE INDEX \"translations_copy_locale_idx\" ON \"translations_copy\" USING btree (\"_locale\");",
      "CREATE INDEX \"translations_copy_key_idx\" ON \"translations_copy\" USING btree (\"key\");",
      "CREATE UNIQUE INDEX \"translations_copy_parent_uuid_idx\" ON \"translations_copy\" USING btree (\"_parent_id\",\"_locale\",\"_uuid\");"
    ],
    "tables": [
      {
        "name": "users_sessions",
        "columns": [
          "_order",
          "_parent_id",
          "id",
          "created_at",
          "expires_at",
          "refresh_count",
          "refreshed_at",
          "label",
          "type",
          "metadata",
          "_uuid"
        ],
        "conversion": {
          "newType": "serial",
          "oldType": "varchar"
        },
        "foreignKeys": [],
        "key": "public.users_sessions",
        "knownIndexes": [
          "users_sessions_order_idx",
          "users_sessions_parent_id_idx"
        ],
        "mapping": "__payload_row_map_0",
        "schema": "",
        "serialColumns": [
          "id"
        ],
        "temporary": "__payload_rows_1"
      },
      {
        "name": "pages_blocks_hero",
        "columns": [
          "_order",
          "_parent_id",
          "_path",
          "_locale",
          "id",
          "heading",
          "subheading",
          "background_image_id",
          "show_stack_badge",
          "cta_label",
          "cta_link",
          "cta_label2",
          "cta_link2",
          "block_name",
          "_uuid"
        ],
        "conversion": {
          "newType": "serial",
          "oldType": "varchar"
        },
        "foreignKeys": [],
        "key": "public.pages_blocks_hero",
        "knownIndexes": [
          "pages_blocks_hero_order_idx",
          "pages_blocks_hero_parent_id_idx",
          "pages_blocks_hero_path_idx",
          "pages_blocks_hero_locale_idx",
          "pages_blocks_hero_background_image_idx"
        ],
        "mapping": "__payload_row_map_2",
        "schema": "",
        "serialColumns": [
          "id"
        ],
        "temporary": "__payload_rows_3"
      },
      {
        "name": "pages_blocks_status_block",
        "columns": [
          "_order",
          "_parent_id",
          "_path",
          "_locale",
          "id",
          "badge_label",
          "title",
          "description",
          "block_name",
          "_uuid"
        ],
        "conversion": {
          "newType": "serial",
          "oldType": "varchar"
        },
        "foreignKeys": [],
        "key": "public.pages_blocks_status_block",
        "knownIndexes": [
          "pages_blocks_status_block_order_idx",
          "pages_blocks_status_block_parent_id_idx",
          "pages_blocks_status_block_path_idx",
          "pages_blocks_status_block_locale_idx"
        ],
        "mapping": "__payload_row_map_4",
        "schema": "",
        "serialColumns": [
          "id"
        ],
        "temporary": "__payload_rows_5"
      },
      {
        "name": "pages_blocks_status_block_network_topics",
        "columns": [
          "_order",
          "_parent_id",
          "_locale",
          "id",
          "topic",
          "_uuid"
        ],
        "conversion": {
          "newType": "serial",
          "oldType": "varchar"
        },
        "foreignKeys": [
          {
            "column": "_parent_id",
            "target": "public.pages_blocks_status_block"
          }
        ],
        "key": "public.pages_blocks_status_block_network_topics",
        "knownIndexes": [
          "pages_blocks_status_block_network_topics_order_idx",
          "pages_blocks_status_block_network_topics_parent_id_idx",
          "pages_blocks_status_block_network_topics_locale_idx"
        ],
        "mapping": "__payload_row_map_6",
        "schema": "",
        "serialColumns": [
          "id"
        ],
        "temporary": "__payload_rows_7"
      },
      {
        "name": "pages_blocks_bento_grid",
        "columns": [
          "_order",
          "_parent_id",
          "_path",
          "_locale",
          "id",
          "heading",
          "block_name",
          "_uuid"
        ],
        "conversion": {
          "newType": "serial",
          "oldType": "varchar"
        },
        "foreignKeys": [],
        "key": "public.pages_blocks_bento_grid",
        "knownIndexes": [
          "pages_blocks_bento_grid_order_idx",
          "pages_blocks_bento_grid_parent_id_idx",
          "pages_blocks_bento_grid_path_idx",
          "pages_blocks_bento_grid_locale_idx"
        ],
        "mapping": "__payload_row_map_8",
        "schema": "",
        "serialColumns": [
          "id"
        ],
        "temporary": "__payload_rows_9"
      },
      {
        "name": "pages_blocks_bento_grid_items",
        "columns": [
          "_order",
          "_parent_id",
          "_locale",
          "id",
          "highlight",
          "title",
          "description",
          "cta_label",
          "cta_link",
          "icon_name",
          "featured",
          "_uuid"
        ],
        "conversion": {
          "newType": "serial",
          "oldType": "varchar"
        },
        "foreignKeys": [
          {
            "column": "_parent_id",
            "target": "public.pages_blocks_bento_grid"
          }
        ],
        "key": "public.pages_blocks_bento_grid_items",
        "knownIndexes": [
          "pages_blocks_bento_grid_items_order_idx",
          "pages_blocks_bento_grid_items_parent_id_idx",
          "pages_blocks_bento_grid_items_locale_idx"
        ],
        "mapping": "__payload_row_map_10",
        "schema": "",
        "serialColumns": [
          "id"
        ],
        "temporary": "__payload_rows_11"
      },
      {
        "name": "pages_blocks_architecture_diagram",
        "columns": [
          "_order",
          "_parent_id",
          "_path",
          "_locale",
          "id",
          "section_label",
          "heading",
          "description",
          "block_name",
          "_uuid"
        ],
        "conversion": {
          "newType": "serial",
          "oldType": "varchar"
        },
        "foreignKeys": [],
        "key": "public.pages_blocks_architecture_diagram",
        "knownIndexes": [
          "pages_blocks_architecture_diagram_order_idx",
          "pages_blocks_architecture_diagram_parent_id_idx",
          "pages_blocks_architecture_diagram_path_idx",
          "pages_blocks_architecture_diagram_locale_idx"
        ],
        "mapping": "__payload_row_map_12",
        "schema": "",
        "serialColumns": [
          "id"
        ],
        "temporary": "__payload_rows_13"
      },
      {
        "name": "arch_lay",
        "columns": [
          "_order",
          "_parent_id",
          "_locale",
          "id",
          "title",
          "subtitle",
          "summary",
          "stack",
          "metric_label",
          "metric_value",
          "_uuid"
        ],
        "conversion": {
          "newType": "serial",
          "oldType": "varchar"
        },
        "foreignKeys": [
          {
            "column": "_parent_id",
            "target": "public.pages_blocks_architecture_diagram"
          }
        ],
        "key": "public.arch_lay",
        "knownIndexes": [
          "arch_lay_order_idx",
          "arch_lay_parent_id_idx",
          "arch_lay_locale_idx"
        ],
        "mapping": "__payload_row_map_14",
        "schema": "",
        "serialColumns": [
          "id"
        ],
        "temporary": "__payload_rows_15"
      },
      {
        "name": "arch_pri",
        "columns": [
          "_order",
          "_parent_id",
          "_locale",
          "id",
          "title",
          "text",
          "_uuid"
        ],
        "conversion": {
          "newType": "serial",
          "oldType": "varchar"
        },
        "foreignKeys": [
          {
            "column": "_parent_id",
            "target": "public.arch_lay"
          }
        ],
        "key": "public.arch_pri",
        "knownIndexes": [
          "arch_pri_order_idx",
          "arch_pri_parent_id_idx",
          "arch_pri_locale_idx"
        ],
        "mapping": "__payload_row_map_16",
        "schema": "",
        "serialColumns": [
          "id"
        ],
        "temporary": "__payload_rows_17"
      },
      {
        "name": "pages_blocks_tech_section",
        "columns": [
          "_order",
          "_parent_id",
          "_path",
          "_locale",
          "id",
          "section_label",
          "heading",
          "body",
          "block_name",
          "_uuid"
        ],
        "conversion": {
          "newType": "serial",
          "oldType": "varchar"
        },
        "foreignKeys": [],
        "key": "public.pages_blocks_tech_section",
        "knownIndexes": [
          "pages_blocks_tech_section_order_idx",
          "pages_blocks_tech_section_parent_id_idx",
          "pages_blocks_tech_section_path_idx",
          "pages_blocks_tech_section_locale_idx"
        ],
        "mapping": "__payload_row_map_18",
        "schema": "",
        "serialColumns": [
          "id"
        ],
        "temporary": "__payload_rows_19"
      },
      {
        "name": "pages_blocks_tech_section_key_facts",
        "columns": [
          "_order",
          "_parent_id",
          "_locale",
          "id",
          "label",
          "value",
          "_uuid"
        ],
        "conversion": {
          "newType": "serial",
          "oldType": "varchar"
        },
        "foreignKeys": [
          {
            "column": "_parent_id",
            "target": "public.pages_blocks_tech_section"
          }
        ],
        "key": "public.pages_blocks_tech_section_key_facts",
        "knownIndexes": [
          "pages_blocks_tech_section_key_facts_order_idx",
          "pages_blocks_tech_section_key_facts_parent_id_idx",
          "pages_blocks_tech_section_key_facts_locale_idx"
        ],
        "mapping": "__payload_row_map_20",
        "schema": "",
        "serialColumns": [
          "id"
        ],
        "temporary": "__payload_rows_21"
      },
      {
        "name": "pages_blocks_case_study",
        "columns": [
          "_order",
          "_parent_id",
          "_path",
          "_locale",
          "id",
          "client",
          "period",
          "context",
          "solution",
          "contribution",
          "role",
          "link",
          "link_label",
          "block_name",
          "_uuid"
        ],
        "conversion": {
          "newType": "serial",
          "oldType": "varchar"
        },
        "foreignKeys": [],
        "key": "public.pages_blocks_case_study",
        "knownIndexes": [
          "pages_blocks_case_study_order_idx",
          "pages_blocks_case_study_parent_id_idx",
          "pages_blocks_case_study_path_idx",
          "pages_blocks_case_study_locale_idx"
        ],
        "mapping": "__payload_row_map_22",
        "schema": "",
        "serialColumns": [
          "id"
        ],
        "temporary": "__payload_rows_23"
      },
      {
        "name": "pages_blocks_tech_radar",
        "columns": [
          "_order",
          "_parent_id",
          "_path",
          "_locale",
          "id",
          "heading",
          "block_name",
          "_uuid"
        ],
        "conversion": {
          "newType": "serial",
          "oldType": "varchar"
        },
        "foreignKeys": [],
        "key": "public.pages_blocks_tech_radar",
        "knownIndexes": [
          "pages_blocks_tech_radar_order_idx",
          "pages_blocks_tech_radar_parent_id_idx",
          "pages_blocks_tech_radar_path_idx",
          "pages_blocks_tech_radar_locale_idx"
        ],
        "mapping": "__payload_row_map_24",
        "schema": "",
        "serialColumns": [
          "id"
        ],
        "temporary": "__payload_rows_25"
      },
      {
        "name": "pages_blocks_tech_radar_quadrants",
        "columns": [
          "_order",
          "_parent_id",
          "_locale",
          "id",
          "title",
          "_uuid"
        ],
        "conversion": {
          "newType": "serial",
          "oldType": "varchar"
        },
        "foreignKeys": [
          {
            "column": "_parent_id",
            "target": "public.pages_blocks_tech_radar"
          }
        ],
        "key": "public.pages_blocks_tech_radar_quadrants",
        "knownIndexes": [
          "pages_blocks_tech_radar_quadrants_order_idx",
          "pages_blocks_tech_radar_quadrants_parent_id_idx",
          "pages_blocks_tech_radar_quadrants_locale_idx"
        ],
        "mapping": "__payload_row_map_26",
        "schema": "",
        "serialColumns": [
          "id"
        ],
        "temporary": "__payload_rows_27"
      },
      {
        "name": "pages_blocks_tech_radar_quadrants_items",
        "columns": [
          "_order",
          "_parent_id",
          "_locale",
          "id",
          "name",
          "tier",
          "description",
          "_uuid"
        ],
        "conversion": {
          "newType": "serial",
          "oldType": "varchar"
        },
        "foreignKeys": [
          {
            "column": "_parent_id",
            "target": "public.pages_blocks_tech_radar_quadrants"
          }
        ],
        "key": "public.pages_blocks_tech_radar_quadrants_items",
        "knownIndexes": [
          "pages_blocks_tech_radar_quadrants_items_order_idx",
          "pages_blocks_tech_radar_quadrants_items_parent_id_idx",
          "pages_blocks_tech_radar_quadrants_items_locale_idx"
        ],
        "mapping": "__payload_row_map_28",
        "schema": "",
        "serialColumns": [
          "id"
        ],
        "temporary": "__payload_rows_29"
      },
      {
        "name": "pages_blocks_skillset",
        "columns": [
          "_order",
          "_parent_id",
          "_path",
          "_locale",
          "id",
          "heading",
          "description",
          "cta_label",
          "cta_link",
          "block_name",
          "_uuid"
        ],
        "conversion": {
          "newType": "serial",
          "oldType": "varchar"
        },
        "foreignKeys": [],
        "key": "public.pages_blocks_skillset",
        "knownIndexes": [
          "pages_blocks_skillset_order_idx",
          "pages_blocks_skillset_parent_id_idx",
          "pages_blocks_skillset_path_idx",
          "pages_blocks_skillset_locale_idx"
        ],
        "mapping": "__payload_row_map_30",
        "schema": "",
        "serialColumns": [
          "id"
        ],
        "temporary": "__payload_rows_31"
      },
      {
        "name": "pages_blocks_skillset_items",
        "columns": [
          "_order",
          "_parent_id",
          "_locale",
          "id",
          "name",
          "level",
          "description",
          "icon_name",
          "highlight",
          "_uuid"
        ],
        "conversion": {
          "newType": "serial",
          "oldType": "varchar"
        },
        "foreignKeys": [
          {
            "column": "_parent_id",
            "target": "public.pages_blocks_skillset"
          }
        ],
        "key": "public.pages_blocks_skillset_items",
        "knownIndexes": [
          "pages_blocks_skillset_items_order_idx",
          "pages_blocks_skillset_items_parent_id_idx",
          "pages_blocks_skillset_items_locale_idx"
        ],
        "mapping": "__payload_row_map_32",
        "schema": "",
        "serialColumns": [
          "id"
        ],
        "temporary": "__payload_rows_33"
      },
      {
        "name": "pages_blocks_timeline",
        "columns": [
          "_order",
          "_parent_id",
          "_path",
          "_locale",
          "id",
          "heading",
          "block_name",
          "_uuid"
        ],
        "conversion": {
          "newType": "serial",
          "oldType": "varchar"
        },
        "foreignKeys": [],
        "key": "public.pages_blocks_timeline",
        "knownIndexes": [
          "pages_blocks_timeline_order_idx",
          "pages_blocks_timeline_parent_id_idx",
          "pages_blocks_timeline_path_idx",
          "pages_blocks_timeline_locale_idx"
        ],
        "mapping": "__payload_row_map_34",
        "schema": "",
        "serialColumns": [
          "id"
        ],
        "temporary": "__payload_rows_35"
      },
      {
        "name": "pages_blocks_timeline_entries",
        "columns": [
          "_order",
          "_parent_id",
          "_locale",
          "id",
          "period",
          "company",
          "role",
          "highlights",
          "_uuid"
        ],
        "conversion": {
          "newType": "serial",
          "oldType": "varchar"
        },
        "foreignKeys": [
          {
            "column": "_parent_id",
            "target": "public.pages_blocks_timeline"
          }
        ],
        "key": "public.pages_blocks_timeline_entries",
        "knownIndexes": [
          "pages_blocks_timeline_entries_order_idx",
          "pages_blocks_timeline_entries_parent_id_idx",
          "pages_blocks_timeline_entries_locale_idx"
        ],
        "mapping": "__payload_row_map_36",
        "schema": "",
        "serialColumns": [
          "id"
        ],
        "temporary": "__payload_rows_37"
      },
      {
        "name": "pages_blocks_testimonial",
        "columns": [
          "_order",
          "_parent_id",
          "_path",
          "_locale",
          "id",
          "heading",
          "block_name",
          "_uuid"
        ],
        "conversion": {
          "newType": "serial",
          "oldType": "varchar"
        },
        "foreignKeys": [],
        "key": "public.pages_blocks_testimonial",
        "knownIndexes": [
          "pages_blocks_testimonial_order_idx",
          "pages_blocks_testimonial_parent_id_idx",
          "pages_blocks_testimonial_path_idx",
          "pages_blocks_testimonial_locale_idx"
        ],
        "mapping": "__payload_row_map_38",
        "schema": "",
        "serialColumns": [
          "id"
        ],
        "temporary": "__payload_rows_39"
      },
      {
        "name": "pages_blocks_testimonial_items",
        "columns": [
          "_order",
          "_parent_id",
          "_locale",
          "id",
          "quote",
          "author",
          "role",
          "_uuid"
        ],
        "conversion": {
          "newType": "serial",
          "oldType": "varchar"
        },
        "foreignKeys": [
          {
            "column": "_parent_id",
            "target": "public.pages_blocks_testimonial"
          }
        ],
        "key": "public.pages_blocks_testimonial_items",
        "knownIndexes": [
          "pages_blocks_testimonial_items_order_idx",
          "pages_blocks_testimonial_items_parent_id_idx",
          "pages_blocks_testimonial_items_locale_idx"
        ],
        "mapping": "__payload_row_map_40",
        "schema": "",
        "serialColumns": [
          "id"
        ],
        "temporary": "__payload_rows_41"
      },
      {
        "name": "pages_blocks_feature_grid",
        "columns": [
          "_order",
          "_parent_id",
          "_path",
          "_locale",
          "id",
          "heading",
          "block_name",
          "_uuid"
        ],
        "conversion": {
          "newType": "serial",
          "oldType": "varchar"
        },
        "foreignKeys": [],
        "key": "public.pages_blocks_feature_grid",
        "knownIndexes": [
          "pages_blocks_feature_grid_order_idx",
          "pages_blocks_feature_grid_parent_id_idx",
          "pages_blocks_feature_grid_path_idx",
          "pages_blocks_feature_grid_locale_idx"
        ],
        "mapping": "__payload_row_map_42",
        "schema": "",
        "serialColumns": [
          "id"
        ],
        "temporary": "__payload_rows_43"
      },
      {
        "name": "pages_blocks_feature_grid_features",
        "columns": [
          "_order",
          "_parent_id",
          "_locale",
          "id",
          "title",
          "description",
          "icon_name",
          "_uuid"
        ],
        "conversion": {
          "newType": "serial",
          "oldType": "varchar"
        },
        "foreignKeys": [
          {
            "column": "_parent_id",
            "target": "public.pages_blocks_feature_grid"
          }
        ],
        "key": "public.pages_blocks_feature_grid_features",
        "knownIndexes": [
          "pages_blocks_feature_grid_features_order_idx",
          "pages_blocks_feature_grid_features_parent_id_idx",
          "pages_blocks_feature_grid_features_locale_idx"
        ],
        "mapping": "__payload_row_map_44",
        "schema": "",
        "serialColumns": [
          "id"
        ],
        "temporary": "__payload_rows_45"
      },
      {
        "name": "pages_blocks_image_text",
        "columns": [
          "_order",
          "_parent_id",
          "_path",
          "_locale",
          "id",
          "heading",
          "text",
          "image_id",
          "image_position",
          "block_name",
          "_uuid"
        ],
        "conversion": {
          "newType": "serial",
          "oldType": "varchar"
        },
        "foreignKeys": [],
        "key": "public.pages_blocks_image_text",
        "knownIndexes": [
          "pages_blocks_image_text_order_idx",
          "pages_blocks_image_text_parent_id_idx",
          "pages_blocks_image_text_path_idx",
          "pages_blocks_image_text_locale_idx",
          "pages_blocks_image_text_image_idx"
        ],
        "mapping": "__payload_row_map_46",
        "schema": "",
        "serialColumns": [
          "id"
        ],
        "temporary": "__payload_rows_47"
      },
      {
        "name": "pages_blocks_rich_text",
        "columns": [
          "_order",
          "_parent_id",
          "_path",
          "_locale",
          "id",
          "content",
          "block_name",
          "_uuid"
        ],
        "conversion": {
          "newType": "serial",
          "oldType": "varchar"
        },
        "foreignKeys": [],
        "key": "public.pages_blocks_rich_text",
        "knownIndexes": [
          "pages_blocks_rich_text_order_idx",
          "pages_blocks_rich_text_parent_id_idx",
          "pages_blocks_rich_text_path_idx",
          "pages_blocks_rich_text_locale_idx"
        ],
        "mapping": "__payload_row_map_48",
        "schema": "",
        "serialColumns": [
          "id"
        ],
        "temporary": "__payload_rows_49"
      },
      {
        "name": "pages_blocks_call_to_action",
        "columns": [
          "_order",
          "_parent_id",
          "_path",
          "_locale",
          "id",
          "heading",
          "text",
          "button_label",
          "button_link",
          "style",
          "block_name",
          "_uuid"
        ],
        "conversion": {
          "newType": "serial",
          "oldType": "varchar"
        },
        "foreignKeys": [],
        "key": "public.pages_blocks_call_to_action",
        "knownIndexes": [
          "pages_blocks_call_to_action_order_idx",
          "pages_blocks_call_to_action_parent_id_idx",
          "pages_blocks_call_to_action_path_idx",
          "pages_blocks_call_to_action_locale_idx"
        ],
        "mapping": "__payload_row_map_50",
        "schema": "",
        "serialColumns": [
          "id"
        ],
        "temporary": "__payload_rows_51"
      },
      {
        "name": "pages_blocks_project_showcase",
        "columns": [
          "_order",
          "_parent_id",
          "_path",
          "_locale",
          "id",
          "eyebrow",
          "heading",
          "intro",
          "empty_state",
          "page_size",
          "show_filter",
          "feature_first",
          "block_name",
          "_uuid"
        ],
        "conversion": {
          "newType": "serial",
          "oldType": "varchar"
        },
        "foreignKeys": [],
        "key": "public.pages_blocks_project_showcase",
        "knownIndexes": [
          "pages_blocks_project_showcase_order_idx",
          "pages_blocks_project_showcase_parent_id_idx",
          "pages_blocks_project_showcase_path_idx",
          "pages_blocks_project_showcase_locale_idx"
        ],
        "mapping": "__payload_row_map_52",
        "schema": "",
        "serialColumns": [
          "id"
        ],
        "temporary": "__payload_rows_53"
      },
      {
        "name": "navigation_header_links",
        "columns": [
          "_order",
          "_parent_id",
          "_locale",
          "id",
          "label",
          "link",
          "new_tab",
          "_uuid"
        ],
        "conversion": {
          "newType": "serial",
          "oldType": "varchar"
        },
        "foreignKeys": [],
        "key": "public.navigation_header_links",
        "knownIndexes": [
          "navigation_header_links_order_idx",
          "navigation_header_links_parent_id_idx",
          "navigation_header_links_locale_idx"
        ],
        "mapping": "__payload_row_map_54",
        "schema": "",
        "serialColumns": [
          "id"
        ],
        "temporary": "__payload_rows_55"
      },
      {
        "name": "navigation_footer_links",
        "columns": [
          "_order",
          "_parent_id",
          "_locale",
          "id",
          "label",
          "link",
          "_uuid"
        ],
        "conversion": {
          "newType": "serial",
          "oldType": "varchar"
        },
        "foreignKeys": [],
        "key": "public.navigation_footer_links",
        "knownIndexes": [
          "navigation_footer_links_order_idx",
          "navigation_footer_links_parent_id_idx",
          "navigation_footer_links_locale_idx"
        ],
        "mapping": "__payload_row_map_56",
        "schema": "",
        "serialColumns": [
          "id"
        ],
        "temporary": "__payload_rows_57"
      },
      {
        "name": "site_settings_identity_same_as",
        "columns": [
          "_order",
          "_parent_id",
          "id",
          "url",
          "_uuid"
        ],
        "conversion": {
          "newType": "serial",
          "oldType": "varchar"
        },
        "foreignKeys": [],
        "key": "public.site_settings_identity_same_as",
        "knownIndexes": [
          "site_settings_identity_same_as_order_idx",
          "site_settings_identity_same_as_parent_id_idx"
        ],
        "mapping": "__payload_row_map_58",
        "schema": "",
        "serialColumns": [
          "id"
        ],
        "temporary": "__payload_rows_59"
      },
      {
        "name": "site_settings_identity_knows_language",
        "columns": [
          "_order",
          "_parent_id",
          "id",
          "code",
          "_uuid"
        ],
        "conversion": {
          "newType": "serial",
          "oldType": "varchar"
        },
        "foreignKeys": [],
        "key": "public.site_settings_identity_knows_language",
        "knownIndexes": [
          "site_settings_identity_knows_language_order_idx",
          "site_settings_identity_knows_language_parent_id_idx"
        ],
        "mapping": "__payload_row_map_60",
        "schema": "",
        "serialColumns": [
          "id"
        ],
        "temporary": "__payload_rows_61"
      },
      {
        "name": "translations_copy",
        "columns": [
          "_order",
          "_parent_id",
          "_locale",
          "id",
          "key",
          "text",
          "values",
          "_uuid"
        ],
        "conversion": {
          "newType": "serial",
          "oldType": "varchar"
        },
        "foreignKeys": [],
        "key": "public.translations_copy",
        "knownIndexes": [
          "translations_copy_order_idx",
          "translations_copy_parent_id_idx",
          "translations_copy_locale_idx",
          "translations_copy_key_idx"
        ],
        "mapping": "__payload_row_map_62",
        "schema": "",
        "serialColumns": [
          "id"
        ],
        "temporary": "__payload_rows_63"
      }
    ]
  } })
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
    // Migration code
}
