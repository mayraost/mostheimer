import * as migration_20261031_221848_init from './20261031_221848_init';
import * as migration_20261031_224616 from './20261031_224616';
import * as migration_20261031_233235_codify_common_menu from './20261031_233235_codify_common_menu';
import * as migration_20261101_103630_fix_site_settings_locales from './20261101_103630_fix_site_settings_locales';
import * as migration_20261101_194051_maintenance_mode from './20261101_194051_maintenance_mode';
import * as migration_20261101_212429_add_page_drafts from './20261101_212429_add_page_drafts';
import * as migration_20261102_001219_fix_pages_draft_status_published from './20261102_001219_fix_pages_draft_status_published';
import * as migration_20261104_165006_add_skillset_blocks from './20261104_165006_add_skillset_blocks';
import * as migration_20261104_165445_add_mcp_api_keys from './20261104_165445_add_mcp_api_keys';
import * as migration_20261104_192059_add_spec_blocks from './20261104_192059_add_spec_blocks';
import * as migration_20261104_211055_add_architecture_diagram from './20261104_211055_add_architecture_diagram';
import * as migration_20261104_232628_add_command_palette_translations from './20261104_232628_add_command_palette_translations';
import * as migration_20261104_233319_add_cookie_consent_translations from './20261104_233319_add_cookie_consent_translations';
import * as migration_20261105_140354_remove_maintenance_mode from './20261105_140354_remove_maintenance_mode';
import * as migration_20261105_210002_add_clipboard_translations from './20261105_210002_add_clipboard_translations';
import * as migration_20261105_214053_add_contact_action_translations from './20261105_214053_add_contact_action_translations';
import * as migration_20261106_095612_add_footer_translations from './20261106_095612_add_footer_translations';
import * as migration_20261107_112826_add_session_refresh_columns from './20261107_112826_add_session_refresh_columns';
import * as migration_20261107_221931_add_clipboard_copied_inline from './20261107_221931_add_clipboard_copied_inline';
import * as migration_20261108_144000_add_ui_copy_translations from './20261108_144000_add_ui_copy_translations';
import * as migration_20261108_150000_seed_ui_copy_translations from './20261108_150000_seed_ui_copy_translations';
import * as migration_20261108_151500_de_command_palette_copy from './20261108_151500_de_command_palette_copy';
import * as migration_20261108_164101_add_site_identity from './20261108_164101_add_site_identity';
import * as migration_20261108_170000_seed_seo_copy from './20261108_170000_seed_seo_copy';
import * as migration_20261109_171931_add_vibe_projects from './20261109_171931_add_vibe_projects';
import * as migration_20261109_175000_add_vibe_showcase_block from './20261109_175000_add_vibe_showcase_block';
import * as migration_20261109_180000_seed_vibe_showcase_copy from './20261109_180000_seed_vibe_showcase_copy';
import * as migration_20261109_183000_seed_command_palette_vibe_coding from './20261109_183000_seed_command_palette_vibe_coding';
import * as migration_20261109_190000_rename_vibe_to_project from './20261109_190000_rename_vibe_to_project';
import * as migration_20261113_192301_add_project_storybook_url from './20261113_192301_add_project_storybook_url';
import * as migration_20261123_161222_beta11_schema_and_icon_enum from './20261123_161222_beta11_schema_and_icon_enum';
import * as migration_20261210_212439_add_feature_grid_icon_values from './20261210_212439_add_feature_grid_icon_values';
import * as migration_20261211_235026_payload_beta13_api_key_indexes from './20261211_235026_payload_beta13_api_key_indexes';
import * as migration_20261217_164927_beta14_row_ids from './20261217_164927_beta14_row_ids';
import * as migration_20261217_194656_users_roles from './20261217_194656_users_roles';
import * as migration_20261217_232651_add_plankopf_blocks from './20261217_232651_add_plankopf_blocks';
import * as migration_20261218_203746_gate4_drop_alt_blocks from './20261218_203746_gate4_drop_alt_blocks';

export const migrations = [
  {
    up: migration_20261031_221848_init.up,
    down: migration_20261031_221848_init.down,
    name: '20261031_221848_init',
  },
  {
    up: migration_20261031_224616.up,
    down: migration_20261031_224616.down,
    name: '20261031_224616',
  },
  {
    up: migration_20261031_233235_codify_common_menu.up,
    down: migration_20261031_233235_codify_common_menu.down,
    name: '20261031_233235_codify_common_menu',
  },
  {
    up: migration_20261101_103630_fix_site_settings_locales.up,
    down: migration_20261101_103630_fix_site_settings_locales.down,
    name: '20261101_103630_fix_site_settings_locales',
  },
  {
    up: migration_20261101_194051_maintenance_mode.up,
    down: migration_20261101_194051_maintenance_mode.down,
    name: '20261101_194051_maintenance_mode',
  },
  {
    up: migration_20261101_212429_add_page_drafts.up,
    down: migration_20261101_212429_add_page_drafts.down,
    name: '20261101_212429_add_page_drafts',
  },
  {
    up: migration_20261102_001219_fix_pages_draft_status_published.up,
    down: migration_20261102_001219_fix_pages_draft_status_published.down,
    name: '20261102_001219_fix_pages_draft_status_published',
  },
  {
    up: migration_20261104_165006_add_skillset_blocks.up,
    down: migration_20261104_165006_add_skillset_blocks.down,
    name: '20261104_165006_add_skillset_blocks',
  },
  {
    up: migration_20261104_165445_add_mcp_api_keys.up,
    down: migration_20261104_165445_add_mcp_api_keys.down,
    name: '20261104_165445_add_mcp_api_keys',
  },
  {
    up: migration_20261104_192059_add_spec_blocks.up,
    down: migration_20261104_192059_add_spec_blocks.down,
    name: '20261104_192059_add_spec_blocks',
  },
  {
    up: migration_20261104_211055_add_architecture_diagram.up,
    down: migration_20261104_211055_add_architecture_diagram.down,
    name: '20261104_211055_add_architecture_diagram',
  },
  {
    up: migration_20261104_232628_add_command_palette_translations.up,
    down: migration_20261104_232628_add_command_palette_translations.down,
    name: '20261104_232628_add_command_palette_translations',
  },
  {
    up: migration_20261104_233319_add_cookie_consent_translations.up,
    down: migration_20261104_233319_add_cookie_consent_translations.down,
    name: '20261104_233319_add_cookie_consent_translations',
  },
  {
    up: migration_20261105_140354_remove_maintenance_mode.up,
    down: migration_20261105_140354_remove_maintenance_mode.down,
    name: '20261105_140354_remove_maintenance_mode',
  },
  {
    up: migration_20261105_210002_add_clipboard_translations.up,
    down: migration_20261105_210002_add_clipboard_translations.down,
    name: '20261105_210002_add_clipboard_translations',
  },
  {
    up: migration_20261105_214053_add_contact_action_translations.up,
    down: migration_20261105_214053_add_contact_action_translations.down,
    name: '20261105_214053_add_contact_action_translations',
  },
  {
    up: migration_20261106_095612_add_footer_translations.up,
    down: migration_20261106_095612_add_footer_translations.down,
    name: '20261106_095612_add_footer_translations',
  },
  {
    up: migration_20261107_112826_add_session_refresh_columns.up,
    down: migration_20261107_112826_add_session_refresh_columns.down,
    name: '20261107_112826_add_session_refresh_columns',
  },
  {
    up: migration_20261107_221931_add_clipboard_copied_inline.up,
    down: migration_20261107_221931_add_clipboard_copied_inline.down,
    name: '20261107_221931_add_clipboard_copied_inline',
  },
  {
    up: migration_20261108_144000_add_ui_copy_translations.up,
    down: migration_20261108_144000_add_ui_copy_translations.down,
    name: '20261108_144000_add_ui_copy_translations',
  },
  {
    up: migration_20261108_150000_seed_ui_copy_translations.up,
    down: migration_20261108_150000_seed_ui_copy_translations.down,
    name: '20261108_150000_seed_ui_copy_translations',
  },
  {
    up: migration_20261108_151500_de_command_palette_copy.up,
    down: migration_20261108_151500_de_command_palette_copy.down,
    name: '20261108_151500_de_command_palette_copy',
  },
  {
    up: migration_20261108_164101_add_site_identity.up,
    down: migration_20261108_164101_add_site_identity.down,
    name: '20261108_164101_add_site_identity',
  },
  {
    up: migration_20261108_170000_seed_seo_copy.up,
    down: migration_20261108_170000_seed_seo_copy.down,
    name: '20261108_170000_seed_seo_copy',
  },
  {
    up: migration_20261109_171931_add_vibe_projects.up,
    down: migration_20261109_171931_add_vibe_projects.down,
    name: '20261109_171931_add_vibe_projects',
  },
  {
    up: migration_20261109_175000_add_vibe_showcase_block.up,
    down: migration_20261109_175000_add_vibe_showcase_block.down,
    name: '20261109_175000_add_vibe_showcase_block',
  },
  {
    up: migration_20261109_180000_seed_vibe_showcase_copy.up,
    down: migration_20261109_180000_seed_vibe_showcase_copy.down,
    name: '20261109_180000_seed_vibe_showcase_copy',
  },
  {
    up: migration_20261109_183000_seed_command_palette_vibe_coding.up,
    down: migration_20261109_183000_seed_command_palette_vibe_coding.down,
    name: '20261109_183000_seed_command_palette_vibe_coding',
  },
  {
    up: migration_20261109_190000_rename_vibe_to_project.up,
    down: migration_20261109_190000_rename_vibe_to_project.down,
    name: '20261109_190000_rename_vibe_to_project',
  },
  {
    up: migration_20261113_192301_add_project_storybook_url.up,
    down: migration_20261113_192301_add_project_storybook_url.down,
    name: '20261113_192301_add_project_storybook_url',
  },
  {
    up: migration_20261123_161222_beta11_schema_and_icon_enum.up,
    down: migration_20261123_161222_beta11_schema_and_icon_enum.down,
    name: '20261123_161222_beta11_schema_and_icon_enum',
  },
  {
    up: migration_20261210_212439_add_feature_grid_icon_values.up,
    down: migration_20261210_212439_add_feature_grid_icon_values.down,
    name: '20261210_212439_add_feature_grid_icon_values',
  },
  {
    up: migration_20261211_235026_payload_beta13_api_key_indexes.up,
    down: migration_20261211_235026_payload_beta13_api_key_indexes.down,
    name: '20261211_235026_payload_beta13_api_key_indexes',
  },
  {
    up: migration_20261217_164927_beta14_row_ids.up,
    down: migration_20261217_164927_beta14_row_ids.down,
    name: '20261217_164927_beta14_row_ids',
  },
  {
    up: migration_20261217_194656_users_roles.up,
    down: migration_20261217_194656_users_roles.down,
    name: '20261217_194656_users_roles',
  },
  {
    up: migration_20261217_232651_add_plankopf_blocks.up,
    down: migration_20261217_232651_add_plankopf_blocks.down,
    name: '20261217_232651_add_plankopf_blocks',
  },
  {
    up: migration_20261218_203746_gate4_drop_alt_blocks.up,
    down: migration_20261218_203746_gate4_drop_alt_blocks.down,
    name: '20261218_203746_gate4_drop_alt_blocks',
  },
];
