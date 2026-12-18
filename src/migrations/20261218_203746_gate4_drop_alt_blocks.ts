/**
 * Gate 4 (Plankopf): Alt-Bloecke entfernen — architectureDiagram, bentoGrid,
 * caseStudy, featureGrid, skillset, statusBlock, techRadar, testimonial.
 *
 * DESTRUKTIV: up() verwirft alle Zeilen dieser Bloecke samt Versionsstaenden
 * (Backup: backup/2026-12-17/). Die Bestandsseiten tragen sie seit Gate 3 nicht
 * mehr im Layout. down() stellt nur die LEERE Struktur wieder her, keine Daten.
 * Reines DROP — kein Enum-Churn an bleibenden Tabellen (hero hat keine Enums).
 */
import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres';

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE IF EXISTS "pages_blocks_status_block_network_topics" CASCADE;
  DROP TABLE IF EXISTS "pages_blocks_status_block" CASCADE;
  DROP TABLE IF EXISTS "pages_blocks_bento_grid_items" CASCADE;
  DROP TABLE IF EXISTS "pages_blocks_bento_grid" CASCADE;
  DROP TABLE IF EXISTS "arch_pri" CASCADE;
  DROP TABLE IF EXISTS "arch_lay" CASCADE;
  DROP TABLE IF EXISTS "pages_blocks_architecture_diagram" CASCADE;
  DROP TABLE IF EXISTS "pages_blocks_case_study" CASCADE;
  DROP TABLE IF EXISTS "pages_blocks_tech_radar_quadrants_items" CASCADE;
  DROP TABLE IF EXISTS "pages_blocks_tech_radar_quadrants" CASCADE;
  DROP TABLE IF EXISTS "pages_blocks_tech_radar" CASCADE;
  DROP TABLE IF EXISTS "pages_blocks_skillset_items" CASCADE;
  DROP TABLE IF EXISTS "pages_blocks_skillset" CASCADE;
  DROP TABLE IF EXISTS "pages_blocks_testimonial_items" CASCADE;
  DROP TABLE IF EXISTS "pages_blocks_testimonial" CASCADE;
  DROP TABLE IF EXISTS "pages_blocks_feature_grid_features" CASCADE;
  DROP TABLE IF EXISTS "pages_blocks_feature_grid" CASCADE;
  DROP TABLE IF EXISTS "pages_texts" CASCADE;
  DROP TABLE IF EXISTS "_pages_v_blocks_status_block_network_topics" CASCADE;
  DROP TABLE IF EXISTS "_pages_v_blocks_status_block" CASCADE;
  DROP TABLE IF EXISTS "_pages_v_blocks_bento_grid_items" CASCADE;
  DROP TABLE IF EXISTS "_pages_v_blocks_bento_grid" CASCADE;
  DROP TABLE IF EXISTS "_arch_pri_v" CASCADE;
  DROP TABLE IF EXISTS "_arch_lay_v" CASCADE;
  DROP TABLE IF EXISTS "_pages_v_blocks_architecture_diagram" CASCADE;
  DROP TABLE IF EXISTS "_pages_v_blocks_case_study" CASCADE;
  DROP TABLE IF EXISTS "_pages_v_blocks_tech_radar_quadrants_items" CASCADE;
  DROP TABLE IF EXISTS "_pages_v_blocks_tech_radar_quadrants" CASCADE;
  DROP TABLE IF EXISTS "_pages_v_blocks_tech_radar" CASCADE;
  DROP TABLE IF EXISTS "_pages_v_blocks_skillset_items" CASCADE;
  DROP TABLE IF EXISTS "_pages_v_blocks_skillset" CASCADE;
  DROP TABLE IF EXISTS "_pages_v_blocks_testimonial_items" CASCADE;
  DROP TABLE IF EXISTS "_pages_v_blocks_testimonial" CASCADE;
  DROP TABLE IF EXISTS "_pages_v_blocks_feature_grid_features" CASCADE;
  DROP TABLE IF EXISTS "_pages_v_blocks_feature_grid" CASCADE;
  DROP TABLE IF EXISTS "_pages_v_texts" CASCADE;
  DROP TYPE IF EXISTS "public"."enum_pages_blocks_bento_grid_items_icon_name";
  DROP TYPE IF EXISTS "public"."enum_pages_blocks_tech_radar_quadrants_items_tier";
  DROP TYPE IF EXISTS "public"."enum_pages_blocks_skillset_items_icon_name";
  DROP TYPE IF EXISTS "public"."enum_pages_blocks_feature_grid_features_icon_name";
  DROP TYPE IF EXISTS "public"."enum__pages_v_blocks_bento_grid_items_icon_name";
  DROP TYPE IF EXISTS "public"."enum__pages_v_blocks_tech_radar_quadrants_items_tier";
  DROP TYPE IF EXISTS "public"."enum__pages_v_blocks_skillset_items_icon_name";
  DROP TYPE IF EXISTS "public"."enum__pages_v_blocks_feature_grid_features_icon_name";`);
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_pages_blocks_bento_grid_items_icon_name" AS ENUM('', 'Globe', 'Cloud', 'Layers', 'Hammer', 'ShieldCheck', 'Accessibility', 'Database', 'Server', 'Zap', 'Code', 'Terminal', 'Rocket', 'Lock', 'Gauge', 'Network', 'Box', 'Workflow', 'Cpu', 'GitBranch', 'Bot', 'Users', 'Heart');
  CREATE TYPE "public"."enum_pages_blocks_tech_radar_quadrants_items_tier" AS ENUM('core', 'proven', 'focus');
  CREATE TYPE "public"."enum_pages_blocks_skillset_items_icon_name" AS ENUM('', 'Globe', 'Cloud', 'Layers', 'Hammer', 'ShieldCheck', 'Accessibility', 'Database', 'Server', 'Zap', 'Code', 'Terminal', 'Rocket', 'Lock', 'Gauge', 'Network', 'Box', 'Workflow', 'Cpu', 'GitBranch', 'Bot', 'Users', 'Heart');
  CREATE TYPE "public"."enum_pages_blocks_feature_grid_features_icon_name" AS ENUM('AArrowDown', 'AArrowUp', 'ALargeSmall', 'Accessibility', 'Activity', 'Ad', 'AirVent', 'Airplay', 'AlarmClock', 'AlarmClockCheck', 'AlarmClockMinus', 'AlarmClockOff', 'AlarmClockPlus', 'AlarmSmoke', 'AlignCenterHorizontal', 'AlignCenterVertical', 'AlignEndHorizontal', 'AlignEndVertical', 'AlignHorizontalDistributeCenter', 'AlignHorizontalDistributeEnd', 'AlignHorizontalDistributeStart', 'AlignHorizontalJustifyCenter', 'AlignHorizontalJustifyEnd', 'AlignHorizontalJustifyStart', 'AlignHorizontalSpaceAround', 'AlignHorizontalSpaceBetween', 'AlignStartHorizontal', 'AlignStartVertical', 'AlignVerticalDistributeCenter', 'AlignVerticalDistributeEnd', 'AlignVerticalDistributeStart', 'AlignVerticalJustifyCenter', 'AlignVerticalJustifyEnd', 'AlignVerticalJustifyStart', 'AlignVerticalSpaceAround', 'AlignVerticalSpaceBetween', 'Ambulance', 'Ampersand', 'Ampersands', 'Amphora', 'Anchor', 'Angle', 'Antenna', 'Anvil', 'Aperture', 'AppWindow', 'AppWindowMac', 'AppWindowPlus', 'Apple', 'Archive', 'ArchiveArrowDown', 'ArchiveArrowUp', 'ArchiveX', 'Armchair', 'ArmenianDram', 'ArrowBigDown', 'ArrowBigDownDash', 'ArrowBigLeft', 'ArrowBigLeftDash', 'ArrowBigRight', 'ArrowBigRightDash', 'ArrowBigUp', 'ArrowBigUpDash', 'ArrowDown', 'ArrowDown01', 'ArrowDown10', 'ArrowDownAZ', 'ArrowDownFromLine', 'ArrowDownLeft', 'ArrowDownNarrowWide', 'ArrowDownRight', 'ArrowDownToDot', 'ArrowDownToLine', 'ArrowDownUp', 'ArrowDownWideNarrow', 'ArrowDownZA', 'ArrowLeft', 'ArrowLeftFromLine', 'ArrowLeftRight', 'ArrowLeftToLine', 'ArrowRight', 'ArrowRightFromLine', 'ArrowRightLeft', 'ArrowRightToLine', 'ArrowUp', 'ArrowUp01', 'ArrowUp10', 'ArrowUpAZ', 'ArrowUpDown', 'ArrowUpFromDot', 'ArrowUpFromLine', 'ArrowUpLeft', 'ArrowUpNarrowWide', 'ArrowUpRight', 'ArrowUpToLine', 'ArrowUpWideNarrow', 'ArrowUpZA', 'ArrowsFromAxisDashedHorizontal', 'ArrowsFromAxisDashedVertical', 'ArrowsFromAxisHorizontal', 'ArrowsFromAxisVertical', 'ArrowsToAxisDashedHorizontal', 'ArrowsToAxisDashedVertical', 'ArrowsToAxisHorizontal', 'ArrowsToAxisVertical', 'ArrowsUpFromLine', 'Asterisk', 'Asterism', 'Astroid', 'AtSign', 'Atom', 'AudioLines', 'AudioLinesOff', 'AudioLinesX', 'AudioWaveform', 'Avocado', 'Award', 'Axe', 'Axis3d', 'AzerbaijaniManat', 'Baby', 'Backpack', 'Bacon', 'Badge', 'BadgeCent', 'BadgeCheck', 'BadgeDollarSign', 'BadgeEuro', 'BadgeExclamationPoint', 'BadgeIndianRupee', 'BadgeInfo', 'BadgeJapaneseYen', 'BadgeMinus', 'BadgePercent', 'BadgePlus', 'BadgePoundSterling', 'BadgeQuestionMark', 'BadgeRussianRuble', 'BadgeSwissFranc', 'BadgeTurkishLira', 'BadgeX', 'BaggageClaim', 'BallWave', 'Balloon', 'Ban', 'Banana', 'Bandage', 'BangladeshiTaka', 'Banknote', 'BanknoteArrowDown', 'BanknoteArrowUp', 'BanknoteCheck', 'BanknoteX', 'Barcode', 'Barrel', 'Baseline', 'Bath', 'Battery', 'BatteryCharging', 'BatteryExclamationPoint', 'BatteryFull', 'BatteryLow', 'BatteryMedium', 'BatteryPlus', 'Beaker', 'Bean', 'BeanOff', 'Bed', 'BedDouble', 'BedSingle', 'Beef', 'BeefOff', 'Beer', 'BeerOff', 'BelarusianRuble', 'Bell', 'BellCheck', 'BellDot', 'BellElectric', 'BellMinus', 'BellOff', 'BellPlus', 'BellRing', 'BetweenHorizontalEnd', 'BetweenHorizontalStart', 'BetweenVerticalEnd', 'BetweenVerticalStart', 'BicepsFlexed', 'Bike', 'Binary', 'Binoculars', 'Biohazard', 'Bird', 'Birdhouse', 'Bitcoin', 'Blend', 'Blender', 'Blinds', 'Blocks', 'Bluetooth', 'BluetoothConnected', 'BluetoothOff', 'BluetoothSearching', 'Bolt', 'Bomb', 'Bone', 'BoneFracture', 'Book', 'BookA', 'BookAudio', 'BookBookmark', 'BookCheck', 'BookCopy', 'BookDashed', 'BookDown', 'BookExclamationPoint', 'BookHeadphones', 'BookHeart', 'BookImage', 'BookKey', 'BookLock', 'BookMinus', 'BookOpen', 'BookOpenCheck', 'BookOpenText', 'BookPlus', 'BookSearch', 'BookText', 'BookType', 'BookUp', 'BookUp2', 'BookUser', 'BookX', 'Bookmark', 'BookmarkCheck', 'BookmarkMinus', 'BookmarkOff', 'BookmarkPlus', 'BookmarkX', 'BoomBox', 'Bot', 'BotCheck', 'BotMessageSquare', 'BotMinus', 'BotOff', 'BotPlus', 'BotX', 'BottleWine', 'BowArrow', 'Box', 'BoxDashed', 'Boxes', 'BoxesLinked', 'Braces', 'Brackets', 'Brain', 'BrainCircuit', 'BrainCog', 'BrainOff', 'BrickWall', 'BrickWallFire', 'BrickWallShield', 'Bridge', 'Briefcase', 'BriefcaseBusiness', 'BriefcaseConveyorBelt', 'BriefcaseMedical', 'BriefcasePlus', 'BringToFront', 'Broccoli', 'Broom', 'BroomSparkles', 'Brush', 'BrushCleaning', 'Bubbles', 'Bug', 'BugOff', 'BugPlay', 'Building', 'BuildingComplex', 'BuildingComplexPlus', 'Bus', 'BusFront', 'Cable', 'CableCar', 'Cake', 'CakeSlice', 'Calculator', 'Calendar', 'Calendar1', 'CalendarArrowDown', 'CalendarArrowLeft', 'CalendarArrowRight', 'CalendarArrowUp', 'CalendarCheck', 'CalendarCheck2', 'CalendarChevronsLeft', 'CalendarChevronsRight', 'CalendarClock', 'CalendarCog', 'CalendarDays', 'CalendarFold', 'CalendarHeart', 'CalendarMinus', 'CalendarMinus2', 'CalendarOff', 'CalendarPlus', 'CalendarPlus2', 'CalendarRange', 'CalendarSearch', 'CalendarSync', 'CalendarX', 'CalendarX2', 'Calendars', 'Camera', 'CameraOff', 'Can', 'CanSoda', 'Candy', 'CandyCane', 'CandyOff', 'Cannabis', 'CannabisOff', 'Cap', 'Captions', 'CaptionsOff', 'Car', 'CarBattery', 'CarFront', 'CarTaxiFront', 'Caravan', 'CardSim', 'CaretsFromAxisDashedHorizontal', 'CaretsFromAxisDashedVertical', 'CaretsFromAxisHorizontal', 'CaretsFromAxisVertical', 'CaretsToAxisDashedHorizontal', 'CaretsToAxisDashedVertical', 'CaretsToAxisHorizontal', 'CaretsToAxisVertical', 'Carrot', 'Carton', 'CartonOff', 'CaseLower', 'CaseSensitive', 'CaseUpper', 'CassetteTape', 'Cast', 'Castle', 'Cat', 'Cctv', 'CctvOff', 'Certificate', 'ChartArea', 'ChartBar', 'ChartBarBig', 'ChartBarDecreasing', 'ChartBarIncreasing', 'ChartBarStacked', 'ChartBellCurve', 'ChartCandlestick', 'ChartColumn', 'ChartColumnBig', 'ChartColumnDecreasing', 'ChartColumnIncreasing', 'ChartColumnStacked', 'ChartGantt', 'ChartLine', 'ChartNetwork', 'ChartNoAxesColumn', 'ChartNoAxesColumnDecreasing', 'ChartNoAxesColumnIncreasing', 'ChartNoAxesCombined', 'ChartNoAxesGantt', 'ChartPie', 'ChartQuadrant', 'ChartRadar', 'ChartScatter', 'ChartSpline', 'Check', 'CheckCheck', 'CheckLine', 'Cheese', 'ChefHat', 'Cherry', 'ChessBishop', 'ChessKing', 'ChessKnight', 'ChessPawn', 'ChessQueen', 'ChessRook', 'ChevronDown', 'ChevronFirst', 'ChevronLast', 'ChevronLeft', 'ChevronRight', 'ChevronUp', 'ChevronsDown', 'ChevronsDownUp', 'ChevronsFromAxisDashedHorizontal', 'ChevronsFromAxisDashedVertical', 'ChevronsFromAxisHorizontal', 'ChevronsFromAxisVertical', 'ChevronsLeft', 'ChevronsLeftRight', 'ChevronsLeftRightEllipsis', 'ChevronsRight', 'ChevronsRightLeft', 'ChevronsToAxisDashedHorizontal', 'ChevronsToAxisDashedVertical', 'ChevronsToAxisHorizontal', 'ChevronsToAxisVertical', 'ChevronsUp', 'ChevronsUpDown', 'ChocolateBar', 'Church', 'Cigarette', 'CigaretteOff', 'Cinema', 'Circle', 'CircleArrowDown', 'CircleArrowDownLeftExit', 'CircleArrowDownRightExit', 'CircleArrowLeft', 'CircleArrowRight', 'CircleArrowUp', 'CircleArrowUpLeftExit', 'CircleArrowUpRightExit', 'CircleBounce', 'CircleCheck', 'CircleCheckBig', 'CircleChevronDown', 'CircleChevronLeft', 'CircleChevronRight', 'CircleChevronUp', 'CircleChevronsDown', 'CircleChevronsLeft', 'CircleChevronsRight', 'CircleChevronsUp', 'CircleDashed', 'CircleDashedCheck', 'CircleDivide', 'CircleDollarSign', 'CircleDot', 'CircleDotDashed', 'CircleEllipsis', 'CircleEqual', 'CircleEuro', 'CircleExclamationPoint', 'CircleFadingArrowUp', 'CircleFadingCheck', 'CircleFadingPlay', 'CircleFadingPlus', 'CircleGauge', 'CircleLetterA', 'CircleLetterB', 'CircleLetterC', 'CircleLetterD', 'CircleLetterE', 'CircleLetterF', 'CircleLetterG', 'CircleLetterH', 'CircleLetterI', 'CircleLetterJ', 'CircleLetterK', 'CircleLetterL', 'CircleLetterM', 'CircleLetterN', 'CircleLetterO', 'CircleLetterP', 'CircleLetterPOff', 'CircleLetterQ', 'CircleLetterR', 'CircleLetterS', 'CircleLetterT', 'CircleLetterU', 'CircleLetterV', 'CircleLetterW', 'CircleLetterX', 'CircleLetterY', 'CircleLetterZ', 'CircleMinus', 'CircleOff', 'CirclePause', 'CirclePercent', 'CirclePersonArmsSpread', 'CirclePile', 'CirclePlay', 'CirclePlus', 'CirclePoundSterling', 'CirclePower', 'CircleQuestionMark', 'CircleSlash', 'CircleSlash2', 'CircleSmall', 'CircleSpeedLines', 'CircleStar', 'CircleStop', 'CircleUser', 'CircleUserRound', 'CircleX', 'CircuitBoard', 'Citrus', 'Clapperboard', 'ClefAlto', 'ClefBass', 'ClefTreble', 'Clipboard', 'ClipboardCheck', 'ClipboardClock', 'ClipboardCopy', 'ClipboardList', 'ClipboardMinus', 'ClipboardPaste', 'ClipboardPen', 'ClipboardPenLine', 'ClipboardPlus', 'ClipboardType', 'ClipboardX', 'Clock', 'Clock1', 'Clock10', 'Clock11', 'Clock12', 'Clock2', 'Clock3', 'Clock4', 'Clock5', 'Clock6', 'Clock7', 'Clock8', 'Clock9', 'ClockArrowDown', 'ClockArrowLeft', 'ClockArrowRight', 'ClockArrowUp', 'ClockCheck', 'ClockExclamationPoint', 'ClockFading', 'ClockPlus', 'ClosedCaption', 'Cloud', 'CloudBackup', 'CloudCheck', 'CloudCog', 'CloudDownload', 'CloudDrizzle', 'CloudExclamationPoint', 'CloudFog', 'CloudHail', 'CloudLightning', 'CloudMoon', 'CloudMoonRain', 'CloudOff', 'CloudRain', 'CloudRainWind', 'CloudSnow', 'CloudSun', 'CloudSunRain', 'CloudSync', 'CloudUpload', 'Cloudy', 'Clover', 'Club', 'Code', 'CodeXml', 'Coffee', 'Cog', 'Coins', 'Columns2', 'Columns3', 'Columns3Cog', 'Columns4', 'Combine', 'Command', 'Compass', 'Component', 'Computer', 'ConciergeBell', 'Cone', 'Construction', 'Contact', 'ContactRound', 'Container', 'Contrast', 'Cookie', 'CookingPot', 'Copy', 'CopyCheck', 'CopyMinus', 'CopyPlus', 'CopySlash', 'CopyX', 'Copyleft', 'CornerDownLeft', 'CornerDownRight', 'CornerLeftDown', 'CornerLeftUp', 'CornerRightDown', 'CornerRightUp', 'CornerUpLeft', 'CornerUpRight', 'Cpu', 'CpuAi', 'CreativeCommons', 'CreditCard', 'CreditCardCheck', 'CreditCardMinus', 'CreditCardPlus', 'CreditCardReader', 'CreditCardX', 'Croissant', 'Crop', 'Cross', 'Crosshair', 'Crown', 'Cuboid', 'CupSoda', 'Cupcake', 'Currency', 'Cylinder', 'Dam', 'Database', 'DatabaseArrowDown', 'DatabaseArrowUp', 'DatabaseBackup', 'DatabaseCheck', 'DatabaseCog', 'DatabaseMinus', 'DatabasePlus', 'DatabaseSearch', 'DatabaseX', 'DatabaseZap', 'DecimalsArrowLeft', 'DecimalsArrowRight', 'Delete', 'Dessert', 'DiagramFlowHorizontal', 'DiagramFlowVertical', 'DiagramSankey', 'Diameter', 'Diamond', 'DiamondMinus', 'DiamondPercent', 'DiamondPlus', 'Dice1', 'Dice2', 'Dice3', 'Dice4', 'Dice5', 'Dice6', 'Dices', 'Diff', 'Disc', 'Disc2', 'Disc3', 'DiscAlbum', 'Divide', 'Dna', 'DnaOff', 'Dock', 'Dog', 'Doghouse', 'DollarSign', 'Dome', 'Donut', 'DoorClosed', 'DoorClosedCog', 'DoorClosedLocked', 'DoorClosedPackage', 'DoorOpen', 'DoorStairwell', 'Dot', 'Download', 'DraftingCompass', 'Drama', 'Drill', 'Drone', 'Droplet', 'DropletOff', 'Droplets', 'Drum', 'Drumstick', 'Dumbbell', 'Ear', 'EarOff', 'Earbuds', 'EarbudsOff', 'Earth', 'EarthLock', 'Eclipse', 'Egg', 'EggFried', 'EggOff', 'EighthNote', 'EighthNotes', 'Eject', 'Ellipse', 'Ellipsis', 'EllipsisVertical', 'EmiratiDirham', 'Engine', 'Equal', 'EqualApproximately', 'EqualApproximatelyNot', 'EqualNot', 'Eraser', 'EthernetPort', 'Euro', 'EvCharger', 'ExclamationMark', 'Expand', 'ExternalLink', 'Eye', 'EyeClosed', 'EyeDashed', 'EyeOff', 'FaceAngry', 'FaceExpressionless', 'FaceGrinning', 'FaceNeutral', 'FaceSlightlyFrowning', 'FaceSlightlySmiling', 'FaceSlightlySmilingPlus', 'Factory', 'Fan', 'FastForward', 'Faucet', 'Feather', 'Fence', 'FerrisWheel', 'File', 'FileArchive', 'FileAxis3d', 'FileBadge', 'FileBox', 'FileBraces', 'FileBracesCorner', 'FileChartColumn', 'FileChartColumnIncreasing', 'FileChartLine', 'FileChartPie', 'FileCheck', 'FileCheckCorner', 'FileClock', 'FileCode', 'FileCodeCorner', 'FileCog', 'FileDatabase', 'FileDiff', 'FileDigit', 'FileDown', 'FileExclamationPoint', 'FileHeadphone', 'FileHeart', 'FileImage', 'FileInput', 'FileKey', 'FileLock', 'FileMinus', 'FileMinusCorner', 'FileMusic', 'FileOutput', 'FilePen', 'FilePenLine', 'FilePlay', 'FilePlus', 'FilePlusCorner', 'FileQuestionMark', 'FileScan', 'FileSearch', 'FileSearchCorner', 'FileSignal', 'FileSliders', 'FileSpreadsheet', 'FileStack', 'FileSymlink', 'FileTerminal', 'FileText', 'FileType', 'FileTypeCorner', 'FileUp', 'FileUser', 'FileVideoCamera', 'FileVolume', 'FileX', 'FileXCorner', 'Files', 'Film', 'FingerprintPattern', 'FireExtinguisher', 'Fish', 'FishOff', 'FishSymbol', 'FishingHook', 'FishingRod', 'Flag', 'FlagOff', 'FlagTriangleLeft', 'FlagTriangleRight', 'Flame', 'FlameKindling', 'Flashlight', 'FlashlightOff', 'FlaskConical', 'FlaskConicalOff', 'FlaskRound', 'Flower', 'Flower2', 'Focus', 'Folder', 'FolderArchive', 'FolderBookmark', 'FolderCheck', 'FolderClock', 'FolderClosed', 'FolderCode', 'FolderCog', 'FolderDot', 'FolderDown', 'FolderGit', 'FolderGit2', 'FolderHeart', 'FolderInput', 'FolderKanban', 'FolderKey', 'FolderLock', 'FolderMinus', 'FolderNetwork', 'FolderOpen', 'FolderOpenDot', 'FolderOutput', 'FolderPen', 'FolderPlus', 'FolderPlusCorner', 'FolderRoot', 'FolderSearch', 'FolderSearch2', 'FolderSymlink', 'FolderSync', 'FolderTree', 'FolderUp', 'FolderUser', 'FolderUsers', 'FolderX', 'Folders', 'Footprints', 'Forklift', 'Form', 'Forward', 'Frame', 'Fuel', 'Fullscreen', 'Funnel', 'FunnelPlus', 'FunnelX', 'Galaxy', 'GalleryHorizontal', 'GalleryHorizontalEnd', 'GalleryThumbnails', 'GalleryVertical', 'GalleryVerticalEnd', 'Gamepad', 'Gamepad2', 'GamepadDirectional', 'GapHorizontal', 'GapVertical', 'Gauge', 'Gavel', 'Gem', 'GeorgianLari', 'Germ', 'GermOff', 'Ghost', 'Gift', 'GitBranch', 'GitBranchMinus', 'GitBranchPlus', 'GitCommitHorizontal', 'GitCommitVertical', 'GitCompare', 'GitCompareArrows', 'GitFork', 'GitGraph', 'GitMerge', 'GitMergeConflict', 'GitPullRequest', 'GitPullRequestArrow', 'GitPullRequestClosed', 'GitPullRequestCreate', 'GitPullRequestCreateArrow', 'GitPullRequestDraft', 'GlassWater', 'Glasses', 'Globe', 'GlobeBan', 'GlobeCheck', 'GlobeCode', 'GlobeLock', 'GlobeOff', 'GlobePlus', 'GlobeX', 'Goal', 'Gpu', 'GraduationCap', 'Grape', 'GraphHub', 'GraphPath', 'GraphRing', 'GraphStar', 'Grid2x2', 'Grid2x2Check', 'Grid2x2Plus', 'Grid2x2X', 'Grid3x2', 'Grid3x3', 'Grid3x3Off', 'Grip', 'GripHorizontal', 'GripVertical', 'Groceries', 'Group', 'Guitar', 'GuitarElectric', 'HalfNote', 'Ham', 'Hamburger', 'Hammer', 'Hand', 'HandCoins', 'HandFist', 'HandGrab', 'HandHeart', 'HandHelping', 'HandMetal', 'HandPlatter', 'HandTruck', 'Handbag', 'HandleBottomRight', 'Handshake', 'HardDrive', 'HardDriveDownload', 'HardDriveUpload', 'HardHat', 'Hash', 'HatGlasses', 'Haze', 'Hd', 'HdmiPort', 'Heading1', 'Heading2', 'Heading3', 'Heading4', 'Heading5', 'Heading6', 'HeadphoneOff', 'Headphones', 'Headset', 'Heart', 'HeartCrack', 'HeartHandshake', 'HeartMinus', 'HeartOff', 'HeartPlus', 'HeartPulse', 'HeartX', 'Heater', 'Helicopter', 'Hexagon', 'Highlighter', 'HikingStick', 'HockeyStick', 'Hole', 'Hop', 'HopOff', 'Hospital', 'HotAirBalloon', 'Hotel', 'Hourglass', 'HourglassCog', 'House', 'HouseArrowLeft', 'HouseArrowRight', 'HouseCog', 'HouseHeart', 'HousePlug', 'HousePlus', 'HouseWifi', 'Houses', 'IceCreamBowl', 'IceCreamCone', 'IdCard', 'IdCardLanyard', 'Image', 'ImageDown', 'ImageMinus', 'ImageOff', 'ImagePlay', 'ImagePlus', 'ImageUp', 'ImageUpscale', 'Images', 'Import', 'Inbox', 'IndianRupee', 'Infinity', 'Info', 'InspectionPanel', 'Italic', 'IterationCcw', 'IterationCw', 'IvBag', 'Jacket', 'JapaneseYen', 'Joystick', 'Kanban', 'Kayak', 'KazakhTenge', 'Key', 'KeyRound', 'KeySquare', 'Keyboard', 'KeyboardMusic', 'KeyboardOff', 'Lambda', 'Lamp', 'LampCeiling', 'LampDesk', 'LampFloor', 'LampWallDown', 'LampWallUp', 'LandPlot', 'Landmark', 'Languages', 'Laptop', 'LaptopMinimal', 'LaptopMinimalCheck', 'Laser', 'Lasso', 'LassoSelect', 'LayerArrowDown', 'LayerArrowUp', 'Layers', 'Layers2', 'LayersArrowDown', 'LayersArrowUp', 'LayersMinus', 'LayersPlus', 'LayoutArrowDown', 'LayoutArrowRight', 'LayoutDashboard', 'LayoutFreeform', 'LayoutGrid', 'LayoutGridCircles', 'LayoutGridPlus', 'LayoutList', 'LayoutPanelLeft', 'LayoutPanelTop', 'LayoutTemplate', 'Leaf', 'LeafyGreen', 'Lectern', 'Lens', 'LensConcave', 'LensConvex', 'LetterA', 'LetterB', 'LetterC', 'LetterD', 'LetterE', 'LetterF', 'LetterG', 'LetterH', 'LetterI', 'LetterJ', 'LetterK', 'LetterL', 'LetterM', 'LetterN', 'LetterO', 'LetterP', 'LetterQ', 'LetterR', 'LetterS', 'LetterSpacing', 'LetterT', 'LetterU', 'LetterV', 'LetterW', 'LetterX', 'LetterY', 'LetterZ', 'Letters', 'Library', 'LibraryBig', 'LifeBuoy', 'Ligature', 'Lightbulb', 'LightbulbOff', 'Lighthouse', 'LineDotBottomVertical', 'LineDotLeftHorizontal', 'LineDotRightHorizontal', 'LineDotTopVertical', 'LineHeight', 'LineSquiggle', 'LineStyle', 'Link', 'Link2', 'Link2Off', 'List', 'ListCheck', 'ListChecks', 'ListChevronsDownUp', 'ListChevronsUpDown', 'ListClock', 'ListCollapse', 'ListEnd', 'ListFilter', 'ListFilterPlus', 'ListIndentDecrease', 'ListIndentIncrease', 'ListMinus', 'ListMusic', 'ListOrdered', 'ListPlus', 'ListRestart', 'ListSortAscending', 'ListSortDescending', 'ListStart', 'ListTodo', 'ListTree', 'ListVideo', 'ListX', 'Loader', 'LoaderCircle', 'LoaderPinwheel', 'Locate', 'LocateFixed', 'LocateOff', 'Lock', 'LockKeyhole', 'LockKeyholeOpen', 'LockOpen', 'LogIn', 'LogOut', 'Logs', 'Lollipop', 'Luggage', 'Magnet', 'Mail', 'MailBadge', 'MailCheck', 'MailClock', 'MailDot', 'MailExclamationPoint', 'MailMinus', 'MailOpen', 'MailPen', 'MailPlus', 'MailQuestionMark', 'MailSearch', 'MailX', 'Mailbox', 'Mails', 'Mango', 'Map', 'MapMinus', 'MapPin', 'MapPinCheck', 'MapPinCheckInside', 'MapPinHouse', 'MapPinMinus', 'MapPinMinusInside', 'MapPinOff', 'MapPinPen', 'MapPinPlus', 'MapPinPlusInside', 'MapPinSearch', 'MapPinX', 'MapPinXInside', 'MapPinned', 'MapPlus', 'Margin', 'MarginBottom', 'MarginHorizontal', 'MarginLeft', 'MarginRight', 'MarginTop', 'MarginVertical', 'Mars', 'MarsStroke', 'Martini', 'Maximize', 'Maximize2', 'Medal', 'Megaphone', 'MegaphoneOff', 'MemoryStick', 'Menu', 'Merge', 'MessageCircle', 'MessageCircleCheck', 'MessageCircleCode', 'MessageCircleDashed', 'MessageCircleDashedCheck', 'MessageCircleExclamationPoint', 'MessageCircleHeart', 'MessageCircleMore', 'MessageCircleOff', 'MessageCirclePlus', 'MessageCircleQuestionMark', 'MessageCircleReply', 'MessageCircleText', 'MessageCircleX', 'MessageSquare', 'MessageSquareCheck', 'MessageSquareCode', 'MessageSquareDashed', 'MessageSquareDiff', 'MessageSquareDot', 'MessageSquareExclamationPoint', 'MessageSquareHeart', 'MessageSquareLock', 'MessageSquareMore', 'MessageSquareOff', 'MessageSquarePlus', 'MessageSquareQuote', 'MessageSquareReply', 'MessageSquareShare', 'MessageSquareText', 'MessageSquareX', 'MessagesCircle', 'MessagesSquare', 'Metronome', 'Mic', 'MicAudioLines', 'MicOff', 'MicSignal', 'MicVocal', 'Microchip', 'Microscope', 'Microwave', 'MidiPort', 'Milestone', 'Milk', 'MilkOff', 'Minimize', 'Minimize2', 'Minus', 'MirrorRectangular', 'MirrorRound', 'Monitor', 'MonitorActivity', 'MonitorCheck', 'MonitorCloud', 'MonitorCog', 'MonitorDot', 'MonitorDown', 'MonitorOff', 'MonitorPause', 'MonitorPc', 'MonitorPlay', 'MonitorSmartphone', 'MonitorSpeaker', 'MonitorStop', 'MonitorUp', 'MonitorX', 'Moon', 'MoonStar', 'Mop', 'MopSparkles', 'Moped', 'Mosque', 'Motorbike', 'MoundShovel', 'Mountain', 'MountainSnow', 'Mouse', 'MouseLeft', 'MouseOff', 'MousePointer', 'MousePointer2', 'MousePointer2Off', 'MousePointerBan', 'MousePointerClick', 'MouseRight', 'Mouth', 'MouthOff', 'Move', 'Move3d', 'MoveDiagonal', 'MoveDiagonal2', 'MoveDown', 'MoveDownLeft', 'MoveDownRight', 'MoveHorizontal', 'MoveLeft', 'MoveRight', 'MoveUp', 'MoveUpLeft', 'MoveUpRight', 'MoveVertical', 'Navigation', 'Navigation2', 'Navigation2Off', 'NavigationOff', 'NepaliRupee', 'Network', 'Newspaper', 'Nfc', 'NigerianNaira', 'NonBinary', 'Notebook', 'NotebookDot', 'NotebookPen', 'NotebookTabs', 'NotebookText', 'NotepadText', 'NotepadTextDashed', 'Numbers', 'Nut', 'NutOff', 'Octagon', 'OctagonExclamationPoint', 'OctagonMinus', 'OctagonPause', 'OctagonX', 'Omega', 'Opacity', 'Option', 'Orbit', 'Origami', 'Package', 'Package2', 'PackageArrowBendUpLeft', 'PackageCheck', 'PackageMinus', 'PackageOpen', 'PackagePen', 'PackagePlus', 'PackageQuestionMark', 'PackageSearch', 'PackageX', 'PaintBucket', 'PaintGun', 'PaintRoller', 'Paintbrush', 'PaintbrushVertical', 'Palette', 'Panda', 'PanelBottom', 'PanelBottomClose', 'PanelBottomDashed', 'PanelBottomOpen', 'PanelLeft', 'PanelLeftClose', 'PanelLeftDashed', 'PanelLeftOpen', 'PanelLeftRightDashed', 'PanelRight', 'PanelRightClose', 'PanelRightDashed', 'PanelRightOpen', 'PanelTop', 'PanelTopBottomDashed', 'PanelTopClose', 'PanelTopDashed', 'PanelTopOpen', 'PanelsLeftBottom', 'PanelsRightBottom', 'PanelsTopLeft', 'PaperBag', 'Paperclip', 'Parasol', 'Parentheses', 'Park', 'ParkingMeter', 'PartyPopper', 'Pause', 'PawPrint', 'PcCase', 'Pen', 'PenLine', 'PenOff', 'PenTool', 'Pencil', 'PencilLine', 'PencilOff', 'PencilRuler', 'PencilSparkles', 'Pentagon', 'Percent', 'PerfumeBottle', 'PersonStanding', 'Phi', 'PhilippinePeso', 'Phone', 'PhoneCall', 'PhoneForwarded', 'PhoneIncoming', 'PhoneLog', 'PhoneMissed', 'PhoneOff', 'PhoneOutgoing', 'Pi', 'Piano', 'Pickaxe', 'PictureInPicture', 'PictureInPicture2', 'PiggyBank', 'Pilcrow', 'PilcrowLeft', 'PilcrowRight', 'Pill', 'PillBottle', 'Pin', 'PinOff', 'Pipette', 'Pizza', 'Plane', 'PlaneLanding', 'PlaneTakeoff', 'PlantPot', 'Play', 'PlayOff', 'PlayingCard', 'PlayingCards', 'PlayingCardsFan', 'Plug', 'Plug2', 'PlugZap', 'Plus', 'PocketKnife', 'Podium', 'Pointer', 'PointerOff', 'Popcorn', 'Popsicle', 'PoundSterling', 'Power', 'PowerOff', 'Presentation', 'Printer', 'Printer3d', 'PrinterCheck', 'PrinterX', 'Projector', 'Proportions', 'Puzzle', 'Pyramid', 'QrCode', 'QuestionMark', 'Quote', 'Rabbit', 'Radar', 'Radiation', 'Radical', 'Radio', 'RadioOff', 'RadioReceiver', 'RadioTower', 'Radius', 'Rainbow', 'Rat', 'Ratio', 'Receipt', 'ReceiptCent', 'ReceiptEuro', 'ReceiptIndianRupee', 'ReceiptJapaneseYen', 'ReceiptPoundSterling', 'ReceiptRussianRuble', 'ReceiptSwissFranc', 'ReceiptText', 'ReceiptTurkishLira', 'RectangleCircle', 'RectangleEllipsis', 'RectangleGoggles', 'RectangleHorizontal', 'RectangleLandscapePlay', 'RectangleVertical', 'Recycle', 'Redo', 'Redo2', 'RedoDot', 'RefreshCcw', 'RefreshCcwDot', 'RefreshCw', 'RefreshCwOff', 'Refrigerator', 'Regex', 'RemoveFormatting', 'Repeat', 'Repeat1', 'Repeat2', 'RepeatOff', 'Replace', 'ReplaceAll', 'Reply', 'ReplyAll', 'Rewind', 'Ribbon', 'Road', 'RobotArm', 'RobotVacuum', 'Rocket', 'RockingChair', 'RollerCoaster', 'Rose', 'Rotate3d', 'RotateCcw', 'RotateCcwClock', 'RotateCcwKey', 'RotateCcwSquare', 'RotateCw', 'RotateCwClock', 'RotateCwFadingClock', 'RotateCwSquare', 'Route', 'RouteArrowRight', 'RouteOff', 'Router', 'Rows2', 'Rows3', 'Rows4', 'Rss', 'RugbyBall', 'Ruler', 'RulerDimensionLine', 'RussianRuble', 'Sailboat', 'Salad', 'Sandwich', 'Satellite', 'SatelliteDish', 'SaudiRiyal', 'Save', 'SaveAll', 'SaveCheck', 'SaveOff', 'SavePen', 'SavePlus', 'Scale', 'Scale3d', 'Scaling', 'Scan', 'ScanBarcode', 'ScanBox', 'ScanEye', 'ScanFace', 'ScanHeart', 'ScanLine', 'ScanQrCode', 'ScanSearch', 'ScanSquare', 'ScanText', 'School', 'Scissors', 'ScissorsLineDashed', 'Scooter', 'ScratchBlocks', 'ScreenShare', 'ScreenShareOff', 'Screw', 'Scroll', 'ScrollText', 'Search', 'SearchCheck', 'SearchCode', 'SearchExclamationPoint', 'SearchSlash', 'SearchX', 'Section', 'Send', 'SendHorizontal', 'SendToBack', 'SeparatorHorizontal', 'SeparatorVertical', 'Server', 'ServerCog', 'ServerCrash', 'ServerNas', 'ServerOff', 'ServerPlus', 'Settings', 'Settings2', 'Shapes', 'Share', 'Share2', 'Sheet', 'Shell', 'ShelvingUnit', 'Shield', 'ShieldBan', 'ShieldCheck', 'ShieldCog', 'ShieldCogCorner', 'ShieldEllipsis', 'ShieldExclamationPoint', 'ShieldHalf', 'ShieldHouse', 'ShieldKeyhole', 'ShieldLock', 'ShieldMinus', 'ShieldOff', 'ShieldPlus', 'ShieldQuestionMark', 'ShieldUser', 'ShieldX', 'Ship', 'ShipCargo', 'ShipWheel', 'Shirt', 'ShoppingBag', 'ShoppingBasket', 'ShoppingCart', 'ShoppingCartMinus', 'ShoppingCartPlus', 'Shovel', 'ShowerHead', 'Shredder', 'Shrimp', 'ShrimpOff', 'Shrink', 'Shrub', 'Shuffle', 'Sigma', 'Signal', 'SignalHigh', 'SignalLow', 'SignalMedium', 'SignalZero', 'Signature', 'Signpost', 'SignpostBig', 'Siren', 'SirenOff', 'SixteenthNotes', 'SkipBack', 'SkipForward', 'Skull', 'Slash', 'Slice', 'SlidersHorizontal', 'SlidersVertical', 'Smartphone', 'SmartphoneCharging', 'SmartphoneNfc', 'SmartphoneUserRound', 'Snail', 'Snowflake', 'SoapDispenserDroplet', 'Sofa', 'SolarPanel', 'Soup', 'Space', 'Spade', 'Sparkle', 'Sparkles', 'Speaker', 'Speech', 'SpellCheck', 'SpellCheck2', 'Spline', 'SplinePointer', 'Split', 'Spool', 'SportShoe', 'Spotlight', 'SprayCan', 'Sprout', 'Square', 'SquareActivity', 'SquareArrowDown', 'SquareArrowDownEnter', 'SquareArrowDownExit', 'SquareArrowDownLeft', 'SquareArrowDownLeftEnter', 'SquareArrowDownLeftExit', 'SquareArrowDownRight', 'SquareArrowDownRightEnter', 'SquareArrowDownRightExit', 'SquareArrowLeft', 'SquareArrowLeftEnter', 'SquareArrowLeftExit', 'SquareArrowRight', 'SquareArrowRightEnter', 'SquareArrowRightExit', 'SquareArrowUp', 'SquareArrowUpEnter', 'SquareArrowUpExit', 'SquareArrowUpLeft', 'SquareArrowUpLeftEnter', 'SquareArrowUpLeftExit', 'SquareArrowUpRight', 'SquareArrowUpRightEnter', 'SquareArrowUpRightExit', 'SquareAsterisk', 'SquareAxisDashedHorizontal', 'SquareAxisDashedVertical', 'SquareAxisHorizontal', 'SquareAxisVertical', 'SquareBookmark', 'SquareBottomDashedScissors', 'SquareChartGantt', 'SquareCheck', 'SquareCheckBig', 'SquareChevronDown', 'SquareChevronLeft', 'SquareChevronRight', 'SquareChevronUp', 'SquareChevronsDown', 'SquareChevronsLeft', 'SquareChevronsRight', 'SquareChevronsUp', 'SquareCode', 'SquareDashed', 'SquareDashedBottom', 'SquareDashedBottomCode', 'SquareDashedKanban', 'SquareDashedMousePointer', 'SquareDashedPlus', 'SquareDashedSearch', 'SquareDashedText', 'SquareDashedTopSolid', 'SquareDashedX', 'SquareDashedXCorner', 'SquareDimensions', 'SquareDivide', 'SquareDot', 'SquareEqual', 'SquareExclamationPoint', 'SquareFunction', 'SquareKanban', 'SquareKanbanPlus', 'SquareLetterA', 'SquareLetterB', 'SquareLetterC', 'SquareLetterD', 'SquareLetterE', 'SquareLetterF', 'SquareLetterG', 'SquareLetterH', 'SquareLetterI', 'SquareLetterJ', 'SquareLetterK', 'SquareLetterL', 'SquareLetterM', 'SquareLetterN', 'SquareLetterO', 'SquareLetterP', 'SquareLetterPOff', 'SquareLetterQ', 'SquareLetterR', 'SquareLetterS', 'SquareLetterT', 'SquareLetterU', 'SquareLetterV', 'SquareLetterW', 'SquareLetterX', 'SquareLetterY', 'SquareLetterZ', 'SquareLibrary', 'SquareMenu', 'SquareMinus', 'SquareMousePointer', 'SquareOff', 'SquarePadding', 'SquarePaddingBottom', 'SquarePaddingHorizontal', 'SquarePaddingLeft', 'SquarePaddingRight', 'SquarePaddingTop', 'SquarePaddingVertical', 'SquarePause', 'SquarePen', 'SquarePercent', 'SquarePi', 'SquarePilcrow', 'SquarePlay', 'SquarePlus', 'SquarePlusCorner', 'SquarePower', 'SquareRadical', 'SquareRoundCorner', 'SquareScissors', 'SquareSigma', 'SquareSlash', 'SquareSparkles', 'SquareSplitHorizontal', 'SquareSplitVertical', 'SquareSquare', 'SquareStack', 'SquareStar', 'SquareStop', 'SquareTerminal', 'SquareText', 'SquareUser', 'SquareUserRound', 'SquareX', 'SquaresExclude', 'SquaresIntersect', 'SquaresSubtract', 'SquaresUnite', 'Squircle', 'SquircleDashed', 'Squirrel', 'Stamp', 'Star', 'StarCheck', 'StarHalf', 'StarMinus', 'StarOff', 'StarPlus', 'StarX', 'StepBack', 'StepForward', 'Stethoscope', 'Sticker', 'StickyNote', 'StickyNoteCheck', 'StickyNoteMinus', 'StickyNoteOff', 'StickyNotePlus', 'StickyNoteX', 'StickyNotes', 'Stone', 'Store', 'StretchHorizontal', 'StretchVertical', 'Strikethrough', 'StrokeLineCapButt', 'StrokeLineCapRound', 'StrokeLineCapSquare', 'StrokeLineJoinBevel', 'StrokeLineJoinMiter', 'StrokeLineJoinRound', 'StrokeWidth', 'Subscript', 'Summary', 'Sun', 'SunDim', 'SunMedium', 'SunMoon', 'SunSnow', 'Sunrise', 'Sunset', 'Superscript', 'SwatchBook', 'SwissFranc', 'SwitchCamera', 'Sword', 'Swords', 'Syringe', 'Table', 'Table2', 'TableCellsMerge', 'TableCellsSplit', 'TableColumnsSplit', 'TableOfContents', 'TableProperties', 'TableRowsSplit', 'Tablet', 'TabletSmartphone', 'Tablets', 'Tag', 'TagPlus', 'TagX', 'Tags', 'Tally1', 'Tally2', 'Tally3', 'Tally4', 'Tally5', 'Tangent', 'Target', 'Telescope', 'Tent', 'TentTree', 'Terminal', 'TestTube', 'TestTubeDiagonal', 'TestTubes', 'TextAlignCenter', 'TextAlignEnd', 'TextAlignJustify', 'TextAlignJustifyCenter', 'TextAlignJustifyEnd', 'TextAlignJustifyStart', 'TextAlignStart', 'TextCursor', 'TextCursorInput', 'TextInitial', 'TextPen', 'TextQuote', 'TextSearch', 'TextWrap', 'Theater', 'Thermometer', 'ThermometerSnowflake', 'ThermometerSun', 'ThumbsDown', 'ThumbsUp', 'TicTacToe', 'Ticket', 'TicketCheck', 'TicketMinus', 'TicketPercent', 'TicketPlus', 'TicketSlash', 'TicketX', 'Tickets', 'TicketsPlane', 'Timeline', 'Timer', 'TimerOff', 'TimerReset', 'ToggleLeft', 'ToggleRight', 'Toilet', 'Tombstone', 'ToolCase', 'Toolbox', 'Toothbrush', 'ToothbrushSparkles', 'Tornado', 'Torus', 'Touchpad', 'TouchpadOff', 'TowelRack', 'TowerControl', 'ToyBrick', 'Tractor', 'TrafficCone', 'Trailer', 'TrainFront', 'TrainFrontTunnel', 'TrainTrack', 'TramFront', 'Transgender', 'Trash', 'TrashOff', 'TreeDeciduous', 'TreePalm', 'TreePine', 'Trees', 'TrendingDown', 'TrendingUp', 'TrendingUpDown', 'Triangle', 'TriangleDashed', 'TriangleExclamationPoint', 'TriangleRight', 'Trophy', 'Truck', 'TruckElectric', 'TubeLotion', 'TurkishLira', 'Turntable', 'Turtle', 'Tv', 'TvMinimal', 'TvMinimalPlay', 'Type', 'TypeOutline', 'Umbrella', 'UmbrellaOff', 'Underline', 'Undo', 'Undo2', 'UndoDot', 'Ungroup', 'University', 'Unlink', 'Unlink2', 'Unplug', 'Upload', 'Usb', 'UsbCPort', 'User', 'UserCheck', 'UserCog', 'UserExclamationPoint', 'UserGroup', 'UserKey', 'UserLock', 'UserMinus', 'UserPen', 'UserPlus', 'UserRound', 'UserRoundArrowLeft', 'UserRoundCheck', 'UserRoundClock', 'UserRoundCog', 'UserRoundExclamationPoint', 'UserRoundGroup', 'UserRoundKey', 'UserRoundMinus', 'UserRoundPen', 'UserRoundPlus', 'UserRoundSearch', 'UserRoundShield', 'UserRoundStar', 'UserRoundX', 'UserSearch', 'UserShield', 'UserStar', 'UserX', 'Users', 'UsersCollaboration', 'UsersRound', 'UsersRoundCollaboration', 'Utensils', 'UtensilsCrossed', 'UtilityPole', 'Van', 'Variable', 'Vault', 'VectorPolygon', 'VectorSquare', 'Vegan', 'VenetianMask', 'Venus', 'VenusAndMars', 'Vibrate', 'VibrateOff', 'Video', 'VideoOff', 'Videotape', 'View', 'Virus', 'VirusOff', 'Voicemail', 'Volleyball', 'Volume', 'Volume1', 'Volume2', 'VolumeOff', 'VolumeX', 'Vote', 'Wallet', 'WalletCards', 'WalletMinimal', 'Wallpaper', 'Wand', 'WandSparkles', 'Warehouse', 'WarehouseWaves', 'WashingMachine', 'Watch', 'WavesArrowDown', 'WavesArrowUp', 'WavesHorizontal', 'WavesLadder', 'WavesVertical', 'Waypoints', 'Webcam', 'WebcamOff', 'Webhook', 'WebhookOff', 'Weight', 'WeightTilde', 'Wheat', 'WheatOff', 'Whistle', 'WholeWord', 'Wifi', 'WifiCog', 'WifiHigh', 'WifiLock', 'WifiLow', 'WifiOff', 'WifiPen', 'WifiSync', 'WifiZero', 'Wind', 'WindArrowDown', 'WindArrowUp', 'Wine', 'WineOff', 'Workflow', 'Worm', 'Wrench', 'WrenchOff', 'X', 'XLineTop', 'Zap', 'ZapOff', 'ZodiacAquarius', 'ZodiacAries', 'ZodiacCancer', 'ZodiacCapricorn', 'ZodiacGemini', 'ZodiacLeo', 'ZodiacLibra', 'ZodiacOphiuchus', 'ZodiacPisces', 'ZodiacSagittarius', 'ZodiacScorpio', 'ZodiacTaurus', 'ZodiacVirgo', 'ZoomIn', 'ZoomOut');
  CREATE TYPE "public"."enum__pages_v_blocks_bento_grid_items_icon_name" AS ENUM('', 'Globe', 'Cloud', 'Layers', 'Hammer', 'ShieldCheck', 'Accessibility', 'Database', 'Server', 'Zap', 'Code', 'Terminal', 'Rocket', 'Lock', 'Gauge', 'Network', 'Box', 'Workflow', 'Cpu', 'GitBranch', 'Bot', 'Users', 'Heart');
  CREATE TYPE "public"."enum__pages_v_blocks_tech_radar_quadrants_items_tier" AS ENUM('core', 'proven', 'focus');
  CREATE TYPE "public"."enum__pages_v_blocks_skillset_items_icon_name" AS ENUM('', 'Globe', 'Cloud', 'Layers', 'Hammer', 'ShieldCheck', 'Accessibility', 'Database', 'Server', 'Zap', 'Code', 'Terminal', 'Rocket', 'Lock', 'Gauge', 'Network', 'Box', 'Workflow', 'Cpu', 'GitBranch', 'Bot', 'Users', 'Heart');
  CREATE TYPE "public"."enum__pages_v_blocks_feature_grid_features_icon_name" AS ENUM('AArrowDown', 'AArrowUp', 'ALargeSmall', 'Accessibility', 'Activity', 'Ad', 'AirVent', 'Airplay', 'AlarmClock', 'AlarmClockCheck', 'AlarmClockMinus', 'AlarmClockOff', 'AlarmClockPlus', 'AlarmSmoke', 'AlignCenterHorizontal', 'AlignCenterVertical', 'AlignEndHorizontal', 'AlignEndVertical', 'AlignHorizontalDistributeCenter', 'AlignHorizontalDistributeEnd', 'AlignHorizontalDistributeStart', 'AlignHorizontalJustifyCenter', 'AlignHorizontalJustifyEnd', 'AlignHorizontalJustifyStart', 'AlignHorizontalSpaceAround', 'AlignHorizontalSpaceBetween', 'AlignStartHorizontal', 'AlignStartVertical', 'AlignVerticalDistributeCenter', 'AlignVerticalDistributeEnd', 'AlignVerticalDistributeStart', 'AlignVerticalJustifyCenter', 'AlignVerticalJustifyEnd', 'AlignVerticalJustifyStart', 'AlignVerticalSpaceAround', 'AlignVerticalSpaceBetween', 'Ambulance', 'Ampersand', 'Ampersands', 'Amphora', 'Anchor', 'Angle', 'Antenna', 'Anvil', 'Aperture', 'AppWindow', 'AppWindowMac', 'AppWindowPlus', 'Apple', 'Archive', 'ArchiveArrowDown', 'ArchiveArrowUp', 'ArchiveX', 'Armchair', 'ArmenianDram', 'ArrowBigDown', 'ArrowBigDownDash', 'ArrowBigLeft', 'ArrowBigLeftDash', 'ArrowBigRight', 'ArrowBigRightDash', 'ArrowBigUp', 'ArrowBigUpDash', 'ArrowDown', 'ArrowDown01', 'ArrowDown10', 'ArrowDownAZ', 'ArrowDownFromLine', 'ArrowDownLeft', 'ArrowDownNarrowWide', 'ArrowDownRight', 'ArrowDownToDot', 'ArrowDownToLine', 'ArrowDownUp', 'ArrowDownWideNarrow', 'ArrowDownZA', 'ArrowLeft', 'ArrowLeftFromLine', 'ArrowLeftRight', 'ArrowLeftToLine', 'ArrowRight', 'ArrowRightFromLine', 'ArrowRightLeft', 'ArrowRightToLine', 'ArrowUp', 'ArrowUp01', 'ArrowUp10', 'ArrowUpAZ', 'ArrowUpDown', 'ArrowUpFromDot', 'ArrowUpFromLine', 'ArrowUpLeft', 'ArrowUpNarrowWide', 'ArrowUpRight', 'ArrowUpToLine', 'ArrowUpWideNarrow', 'ArrowUpZA', 'ArrowsFromAxisDashedHorizontal', 'ArrowsFromAxisDashedVertical', 'ArrowsFromAxisHorizontal', 'ArrowsFromAxisVertical', 'ArrowsToAxisDashedHorizontal', 'ArrowsToAxisDashedVertical', 'ArrowsToAxisHorizontal', 'ArrowsToAxisVertical', 'ArrowsUpFromLine', 'Asterisk', 'Asterism', 'Astroid', 'AtSign', 'Atom', 'AudioLines', 'AudioLinesOff', 'AudioLinesX', 'AudioWaveform', 'Avocado', 'Award', 'Axe', 'Axis3d', 'AzerbaijaniManat', 'Baby', 'Backpack', 'Bacon', 'Badge', 'BadgeCent', 'BadgeCheck', 'BadgeDollarSign', 'BadgeEuro', 'BadgeExclamationPoint', 'BadgeIndianRupee', 'BadgeInfo', 'BadgeJapaneseYen', 'BadgeMinus', 'BadgePercent', 'BadgePlus', 'BadgePoundSterling', 'BadgeQuestionMark', 'BadgeRussianRuble', 'BadgeSwissFranc', 'BadgeTurkishLira', 'BadgeX', 'BaggageClaim', 'BallWave', 'Balloon', 'Ban', 'Banana', 'Bandage', 'BangladeshiTaka', 'Banknote', 'BanknoteArrowDown', 'BanknoteArrowUp', 'BanknoteCheck', 'BanknoteX', 'Barcode', 'Barrel', 'Baseline', 'Bath', 'Battery', 'BatteryCharging', 'BatteryExclamationPoint', 'BatteryFull', 'BatteryLow', 'BatteryMedium', 'BatteryPlus', 'Beaker', 'Bean', 'BeanOff', 'Bed', 'BedDouble', 'BedSingle', 'Beef', 'BeefOff', 'Beer', 'BeerOff', 'BelarusianRuble', 'Bell', 'BellCheck', 'BellDot', 'BellElectric', 'BellMinus', 'BellOff', 'BellPlus', 'BellRing', 'BetweenHorizontalEnd', 'BetweenHorizontalStart', 'BetweenVerticalEnd', 'BetweenVerticalStart', 'BicepsFlexed', 'Bike', 'Binary', 'Binoculars', 'Biohazard', 'Bird', 'Birdhouse', 'Bitcoin', 'Blend', 'Blender', 'Blinds', 'Blocks', 'Bluetooth', 'BluetoothConnected', 'BluetoothOff', 'BluetoothSearching', 'Bolt', 'Bomb', 'Bone', 'BoneFracture', 'Book', 'BookA', 'BookAudio', 'BookBookmark', 'BookCheck', 'BookCopy', 'BookDashed', 'BookDown', 'BookExclamationPoint', 'BookHeadphones', 'BookHeart', 'BookImage', 'BookKey', 'BookLock', 'BookMinus', 'BookOpen', 'BookOpenCheck', 'BookOpenText', 'BookPlus', 'BookSearch', 'BookText', 'BookType', 'BookUp', 'BookUp2', 'BookUser', 'BookX', 'Bookmark', 'BookmarkCheck', 'BookmarkMinus', 'BookmarkOff', 'BookmarkPlus', 'BookmarkX', 'BoomBox', 'Bot', 'BotCheck', 'BotMessageSquare', 'BotMinus', 'BotOff', 'BotPlus', 'BotX', 'BottleWine', 'BowArrow', 'Box', 'BoxDashed', 'Boxes', 'BoxesLinked', 'Braces', 'Brackets', 'Brain', 'BrainCircuit', 'BrainCog', 'BrainOff', 'BrickWall', 'BrickWallFire', 'BrickWallShield', 'Bridge', 'Briefcase', 'BriefcaseBusiness', 'BriefcaseConveyorBelt', 'BriefcaseMedical', 'BriefcasePlus', 'BringToFront', 'Broccoli', 'Broom', 'BroomSparkles', 'Brush', 'BrushCleaning', 'Bubbles', 'Bug', 'BugOff', 'BugPlay', 'Building', 'BuildingComplex', 'BuildingComplexPlus', 'Bus', 'BusFront', 'Cable', 'CableCar', 'Cake', 'CakeSlice', 'Calculator', 'Calendar', 'Calendar1', 'CalendarArrowDown', 'CalendarArrowLeft', 'CalendarArrowRight', 'CalendarArrowUp', 'CalendarCheck', 'CalendarCheck2', 'CalendarChevronsLeft', 'CalendarChevronsRight', 'CalendarClock', 'CalendarCog', 'CalendarDays', 'CalendarFold', 'CalendarHeart', 'CalendarMinus', 'CalendarMinus2', 'CalendarOff', 'CalendarPlus', 'CalendarPlus2', 'CalendarRange', 'CalendarSearch', 'CalendarSync', 'CalendarX', 'CalendarX2', 'Calendars', 'Camera', 'CameraOff', 'Can', 'CanSoda', 'Candy', 'CandyCane', 'CandyOff', 'Cannabis', 'CannabisOff', 'Cap', 'Captions', 'CaptionsOff', 'Car', 'CarBattery', 'CarFront', 'CarTaxiFront', 'Caravan', 'CardSim', 'CaretsFromAxisDashedHorizontal', 'CaretsFromAxisDashedVertical', 'CaretsFromAxisHorizontal', 'CaretsFromAxisVertical', 'CaretsToAxisDashedHorizontal', 'CaretsToAxisDashedVertical', 'CaretsToAxisHorizontal', 'CaretsToAxisVertical', 'Carrot', 'Carton', 'CartonOff', 'CaseLower', 'CaseSensitive', 'CaseUpper', 'CassetteTape', 'Cast', 'Castle', 'Cat', 'Cctv', 'CctvOff', 'Certificate', 'ChartArea', 'ChartBar', 'ChartBarBig', 'ChartBarDecreasing', 'ChartBarIncreasing', 'ChartBarStacked', 'ChartBellCurve', 'ChartCandlestick', 'ChartColumn', 'ChartColumnBig', 'ChartColumnDecreasing', 'ChartColumnIncreasing', 'ChartColumnStacked', 'ChartGantt', 'ChartLine', 'ChartNetwork', 'ChartNoAxesColumn', 'ChartNoAxesColumnDecreasing', 'ChartNoAxesColumnIncreasing', 'ChartNoAxesCombined', 'ChartNoAxesGantt', 'ChartPie', 'ChartQuadrant', 'ChartRadar', 'ChartScatter', 'ChartSpline', 'Check', 'CheckCheck', 'CheckLine', 'Cheese', 'ChefHat', 'Cherry', 'ChessBishop', 'ChessKing', 'ChessKnight', 'ChessPawn', 'ChessQueen', 'ChessRook', 'ChevronDown', 'ChevronFirst', 'ChevronLast', 'ChevronLeft', 'ChevronRight', 'ChevronUp', 'ChevronsDown', 'ChevronsDownUp', 'ChevronsFromAxisDashedHorizontal', 'ChevronsFromAxisDashedVertical', 'ChevronsFromAxisHorizontal', 'ChevronsFromAxisVertical', 'ChevronsLeft', 'ChevronsLeftRight', 'ChevronsLeftRightEllipsis', 'ChevronsRight', 'ChevronsRightLeft', 'ChevronsToAxisDashedHorizontal', 'ChevronsToAxisDashedVertical', 'ChevronsToAxisHorizontal', 'ChevronsToAxisVertical', 'ChevronsUp', 'ChevronsUpDown', 'ChocolateBar', 'Church', 'Cigarette', 'CigaretteOff', 'Cinema', 'Circle', 'CircleArrowDown', 'CircleArrowDownLeftExit', 'CircleArrowDownRightExit', 'CircleArrowLeft', 'CircleArrowRight', 'CircleArrowUp', 'CircleArrowUpLeftExit', 'CircleArrowUpRightExit', 'CircleBounce', 'CircleCheck', 'CircleCheckBig', 'CircleChevronDown', 'CircleChevronLeft', 'CircleChevronRight', 'CircleChevronUp', 'CircleChevronsDown', 'CircleChevronsLeft', 'CircleChevronsRight', 'CircleChevronsUp', 'CircleDashed', 'CircleDashedCheck', 'CircleDivide', 'CircleDollarSign', 'CircleDot', 'CircleDotDashed', 'CircleEllipsis', 'CircleEqual', 'CircleEuro', 'CircleExclamationPoint', 'CircleFadingArrowUp', 'CircleFadingCheck', 'CircleFadingPlay', 'CircleFadingPlus', 'CircleGauge', 'CircleLetterA', 'CircleLetterB', 'CircleLetterC', 'CircleLetterD', 'CircleLetterE', 'CircleLetterF', 'CircleLetterG', 'CircleLetterH', 'CircleLetterI', 'CircleLetterJ', 'CircleLetterK', 'CircleLetterL', 'CircleLetterM', 'CircleLetterN', 'CircleLetterO', 'CircleLetterP', 'CircleLetterPOff', 'CircleLetterQ', 'CircleLetterR', 'CircleLetterS', 'CircleLetterT', 'CircleLetterU', 'CircleLetterV', 'CircleLetterW', 'CircleLetterX', 'CircleLetterY', 'CircleLetterZ', 'CircleMinus', 'CircleOff', 'CirclePause', 'CirclePercent', 'CirclePersonArmsSpread', 'CirclePile', 'CirclePlay', 'CirclePlus', 'CirclePoundSterling', 'CirclePower', 'CircleQuestionMark', 'CircleSlash', 'CircleSlash2', 'CircleSmall', 'CircleSpeedLines', 'CircleStar', 'CircleStop', 'CircleUser', 'CircleUserRound', 'CircleX', 'CircuitBoard', 'Citrus', 'Clapperboard', 'ClefAlto', 'ClefBass', 'ClefTreble', 'Clipboard', 'ClipboardCheck', 'ClipboardClock', 'ClipboardCopy', 'ClipboardList', 'ClipboardMinus', 'ClipboardPaste', 'ClipboardPen', 'ClipboardPenLine', 'ClipboardPlus', 'ClipboardType', 'ClipboardX', 'Clock', 'Clock1', 'Clock10', 'Clock11', 'Clock12', 'Clock2', 'Clock3', 'Clock4', 'Clock5', 'Clock6', 'Clock7', 'Clock8', 'Clock9', 'ClockArrowDown', 'ClockArrowLeft', 'ClockArrowRight', 'ClockArrowUp', 'ClockCheck', 'ClockExclamationPoint', 'ClockFading', 'ClockPlus', 'ClosedCaption', 'Cloud', 'CloudBackup', 'CloudCheck', 'CloudCog', 'CloudDownload', 'CloudDrizzle', 'CloudExclamationPoint', 'CloudFog', 'CloudHail', 'CloudLightning', 'CloudMoon', 'CloudMoonRain', 'CloudOff', 'CloudRain', 'CloudRainWind', 'CloudSnow', 'CloudSun', 'CloudSunRain', 'CloudSync', 'CloudUpload', 'Cloudy', 'Clover', 'Club', 'Code', 'CodeXml', 'Coffee', 'Cog', 'Coins', 'Columns2', 'Columns3', 'Columns3Cog', 'Columns4', 'Combine', 'Command', 'Compass', 'Component', 'Computer', 'ConciergeBell', 'Cone', 'Construction', 'Contact', 'ContactRound', 'Container', 'Contrast', 'Cookie', 'CookingPot', 'Copy', 'CopyCheck', 'CopyMinus', 'CopyPlus', 'CopySlash', 'CopyX', 'Copyleft', 'CornerDownLeft', 'CornerDownRight', 'CornerLeftDown', 'CornerLeftUp', 'CornerRightDown', 'CornerRightUp', 'CornerUpLeft', 'CornerUpRight', 'Cpu', 'CpuAi', 'CreativeCommons', 'CreditCard', 'CreditCardCheck', 'CreditCardMinus', 'CreditCardPlus', 'CreditCardReader', 'CreditCardX', 'Croissant', 'Crop', 'Cross', 'Crosshair', 'Crown', 'Cuboid', 'CupSoda', 'Cupcake', 'Currency', 'Cylinder', 'Dam', 'Database', 'DatabaseArrowDown', 'DatabaseArrowUp', 'DatabaseBackup', 'DatabaseCheck', 'DatabaseCog', 'DatabaseMinus', 'DatabasePlus', 'DatabaseSearch', 'DatabaseX', 'DatabaseZap', 'DecimalsArrowLeft', 'DecimalsArrowRight', 'Delete', 'Dessert', 'DiagramFlowHorizontal', 'DiagramFlowVertical', 'DiagramSankey', 'Diameter', 'Diamond', 'DiamondMinus', 'DiamondPercent', 'DiamondPlus', 'Dice1', 'Dice2', 'Dice3', 'Dice4', 'Dice5', 'Dice6', 'Dices', 'Diff', 'Disc', 'Disc2', 'Disc3', 'DiscAlbum', 'Divide', 'Dna', 'DnaOff', 'Dock', 'Dog', 'Doghouse', 'DollarSign', 'Dome', 'Donut', 'DoorClosed', 'DoorClosedCog', 'DoorClosedLocked', 'DoorClosedPackage', 'DoorOpen', 'DoorStairwell', 'Dot', 'Download', 'DraftingCompass', 'Drama', 'Drill', 'Drone', 'Droplet', 'DropletOff', 'Droplets', 'Drum', 'Drumstick', 'Dumbbell', 'Ear', 'EarOff', 'Earbuds', 'EarbudsOff', 'Earth', 'EarthLock', 'Eclipse', 'Egg', 'EggFried', 'EggOff', 'EighthNote', 'EighthNotes', 'Eject', 'Ellipse', 'Ellipsis', 'EllipsisVertical', 'EmiratiDirham', 'Engine', 'Equal', 'EqualApproximately', 'EqualApproximatelyNot', 'EqualNot', 'Eraser', 'EthernetPort', 'Euro', 'EvCharger', 'ExclamationMark', 'Expand', 'ExternalLink', 'Eye', 'EyeClosed', 'EyeDashed', 'EyeOff', 'FaceAngry', 'FaceExpressionless', 'FaceGrinning', 'FaceNeutral', 'FaceSlightlyFrowning', 'FaceSlightlySmiling', 'FaceSlightlySmilingPlus', 'Factory', 'Fan', 'FastForward', 'Faucet', 'Feather', 'Fence', 'FerrisWheel', 'File', 'FileArchive', 'FileAxis3d', 'FileBadge', 'FileBox', 'FileBraces', 'FileBracesCorner', 'FileChartColumn', 'FileChartColumnIncreasing', 'FileChartLine', 'FileChartPie', 'FileCheck', 'FileCheckCorner', 'FileClock', 'FileCode', 'FileCodeCorner', 'FileCog', 'FileDatabase', 'FileDiff', 'FileDigit', 'FileDown', 'FileExclamationPoint', 'FileHeadphone', 'FileHeart', 'FileImage', 'FileInput', 'FileKey', 'FileLock', 'FileMinus', 'FileMinusCorner', 'FileMusic', 'FileOutput', 'FilePen', 'FilePenLine', 'FilePlay', 'FilePlus', 'FilePlusCorner', 'FileQuestionMark', 'FileScan', 'FileSearch', 'FileSearchCorner', 'FileSignal', 'FileSliders', 'FileSpreadsheet', 'FileStack', 'FileSymlink', 'FileTerminal', 'FileText', 'FileType', 'FileTypeCorner', 'FileUp', 'FileUser', 'FileVideoCamera', 'FileVolume', 'FileX', 'FileXCorner', 'Files', 'Film', 'FingerprintPattern', 'FireExtinguisher', 'Fish', 'FishOff', 'FishSymbol', 'FishingHook', 'FishingRod', 'Flag', 'FlagOff', 'FlagTriangleLeft', 'FlagTriangleRight', 'Flame', 'FlameKindling', 'Flashlight', 'FlashlightOff', 'FlaskConical', 'FlaskConicalOff', 'FlaskRound', 'Flower', 'Flower2', 'Focus', 'Folder', 'FolderArchive', 'FolderBookmark', 'FolderCheck', 'FolderClock', 'FolderClosed', 'FolderCode', 'FolderCog', 'FolderDot', 'FolderDown', 'FolderGit', 'FolderGit2', 'FolderHeart', 'FolderInput', 'FolderKanban', 'FolderKey', 'FolderLock', 'FolderMinus', 'FolderNetwork', 'FolderOpen', 'FolderOpenDot', 'FolderOutput', 'FolderPen', 'FolderPlus', 'FolderPlusCorner', 'FolderRoot', 'FolderSearch', 'FolderSearch2', 'FolderSymlink', 'FolderSync', 'FolderTree', 'FolderUp', 'FolderUser', 'FolderUsers', 'FolderX', 'Folders', 'Footprints', 'Forklift', 'Form', 'Forward', 'Frame', 'Fuel', 'Fullscreen', 'Funnel', 'FunnelPlus', 'FunnelX', 'Galaxy', 'GalleryHorizontal', 'GalleryHorizontalEnd', 'GalleryThumbnails', 'GalleryVertical', 'GalleryVerticalEnd', 'Gamepad', 'Gamepad2', 'GamepadDirectional', 'GapHorizontal', 'GapVertical', 'Gauge', 'Gavel', 'Gem', 'GeorgianLari', 'Germ', 'GermOff', 'Ghost', 'Gift', 'GitBranch', 'GitBranchMinus', 'GitBranchPlus', 'GitCommitHorizontal', 'GitCommitVertical', 'GitCompare', 'GitCompareArrows', 'GitFork', 'GitGraph', 'GitMerge', 'GitMergeConflict', 'GitPullRequest', 'GitPullRequestArrow', 'GitPullRequestClosed', 'GitPullRequestCreate', 'GitPullRequestCreateArrow', 'GitPullRequestDraft', 'GlassWater', 'Glasses', 'Globe', 'GlobeBan', 'GlobeCheck', 'GlobeCode', 'GlobeLock', 'GlobeOff', 'GlobePlus', 'GlobeX', 'Goal', 'Gpu', 'GraduationCap', 'Grape', 'GraphHub', 'GraphPath', 'GraphRing', 'GraphStar', 'Grid2x2', 'Grid2x2Check', 'Grid2x2Plus', 'Grid2x2X', 'Grid3x2', 'Grid3x3', 'Grid3x3Off', 'Grip', 'GripHorizontal', 'GripVertical', 'Groceries', 'Group', 'Guitar', 'GuitarElectric', 'HalfNote', 'Ham', 'Hamburger', 'Hammer', 'Hand', 'HandCoins', 'HandFist', 'HandGrab', 'HandHeart', 'HandHelping', 'HandMetal', 'HandPlatter', 'HandTruck', 'Handbag', 'HandleBottomRight', 'Handshake', 'HardDrive', 'HardDriveDownload', 'HardDriveUpload', 'HardHat', 'Hash', 'HatGlasses', 'Haze', 'Hd', 'HdmiPort', 'Heading1', 'Heading2', 'Heading3', 'Heading4', 'Heading5', 'Heading6', 'HeadphoneOff', 'Headphones', 'Headset', 'Heart', 'HeartCrack', 'HeartHandshake', 'HeartMinus', 'HeartOff', 'HeartPlus', 'HeartPulse', 'HeartX', 'Heater', 'Helicopter', 'Hexagon', 'Highlighter', 'HikingStick', 'HockeyStick', 'Hole', 'Hop', 'HopOff', 'Hospital', 'HotAirBalloon', 'Hotel', 'Hourglass', 'HourglassCog', 'House', 'HouseArrowLeft', 'HouseArrowRight', 'HouseCog', 'HouseHeart', 'HousePlug', 'HousePlus', 'HouseWifi', 'Houses', 'IceCreamBowl', 'IceCreamCone', 'IdCard', 'IdCardLanyard', 'Image', 'ImageDown', 'ImageMinus', 'ImageOff', 'ImagePlay', 'ImagePlus', 'ImageUp', 'ImageUpscale', 'Images', 'Import', 'Inbox', 'IndianRupee', 'Infinity', 'Info', 'InspectionPanel', 'Italic', 'IterationCcw', 'IterationCw', 'IvBag', 'Jacket', 'JapaneseYen', 'Joystick', 'Kanban', 'Kayak', 'KazakhTenge', 'Key', 'KeyRound', 'KeySquare', 'Keyboard', 'KeyboardMusic', 'KeyboardOff', 'Lambda', 'Lamp', 'LampCeiling', 'LampDesk', 'LampFloor', 'LampWallDown', 'LampWallUp', 'LandPlot', 'Landmark', 'Languages', 'Laptop', 'LaptopMinimal', 'LaptopMinimalCheck', 'Laser', 'Lasso', 'LassoSelect', 'LayerArrowDown', 'LayerArrowUp', 'Layers', 'Layers2', 'LayersArrowDown', 'LayersArrowUp', 'LayersMinus', 'LayersPlus', 'LayoutArrowDown', 'LayoutArrowRight', 'LayoutDashboard', 'LayoutFreeform', 'LayoutGrid', 'LayoutGridCircles', 'LayoutGridPlus', 'LayoutList', 'LayoutPanelLeft', 'LayoutPanelTop', 'LayoutTemplate', 'Leaf', 'LeafyGreen', 'Lectern', 'Lens', 'LensConcave', 'LensConvex', 'LetterA', 'LetterB', 'LetterC', 'LetterD', 'LetterE', 'LetterF', 'LetterG', 'LetterH', 'LetterI', 'LetterJ', 'LetterK', 'LetterL', 'LetterM', 'LetterN', 'LetterO', 'LetterP', 'LetterQ', 'LetterR', 'LetterS', 'LetterSpacing', 'LetterT', 'LetterU', 'LetterV', 'LetterW', 'LetterX', 'LetterY', 'LetterZ', 'Letters', 'Library', 'LibraryBig', 'LifeBuoy', 'Ligature', 'Lightbulb', 'LightbulbOff', 'Lighthouse', 'LineDotBottomVertical', 'LineDotLeftHorizontal', 'LineDotRightHorizontal', 'LineDotTopVertical', 'LineHeight', 'LineSquiggle', 'LineStyle', 'Link', 'Link2', 'Link2Off', 'List', 'ListCheck', 'ListChecks', 'ListChevronsDownUp', 'ListChevronsUpDown', 'ListClock', 'ListCollapse', 'ListEnd', 'ListFilter', 'ListFilterPlus', 'ListIndentDecrease', 'ListIndentIncrease', 'ListMinus', 'ListMusic', 'ListOrdered', 'ListPlus', 'ListRestart', 'ListSortAscending', 'ListSortDescending', 'ListStart', 'ListTodo', 'ListTree', 'ListVideo', 'ListX', 'Loader', 'LoaderCircle', 'LoaderPinwheel', 'Locate', 'LocateFixed', 'LocateOff', 'Lock', 'LockKeyhole', 'LockKeyholeOpen', 'LockOpen', 'LogIn', 'LogOut', 'Logs', 'Lollipop', 'Luggage', 'Magnet', 'Mail', 'MailBadge', 'MailCheck', 'MailClock', 'MailDot', 'MailExclamationPoint', 'MailMinus', 'MailOpen', 'MailPen', 'MailPlus', 'MailQuestionMark', 'MailSearch', 'MailX', 'Mailbox', 'Mails', 'Mango', 'Map', 'MapMinus', 'MapPin', 'MapPinCheck', 'MapPinCheckInside', 'MapPinHouse', 'MapPinMinus', 'MapPinMinusInside', 'MapPinOff', 'MapPinPen', 'MapPinPlus', 'MapPinPlusInside', 'MapPinSearch', 'MapPinX', 'MapPinXInside', 'MapPinned', 'MapPlus', 'Margin', 'MarginBottom', 'MarginHorizontal', 'MarginLeft', 'MarginRight', 'MarginTop', 'MarginVertical', 'Mars', 'MarsStroke', 'Martini', 'Maximize', 'Maximize2', 'Medal', 'Megaphone', 'MegaphoneOff', 'MemoryStick', 'Menu', 'Merge', 'MessageCircle', 'MessageCircleCheck', 'MessageCircleCode', 'MessageCircleDashed', 'MessageCircleDashedCheck', 'MessageCircleExclamationPoint', 'MessageCircleHeart', 'MessageCircleMore', 'MessageCircleOff', 'MessageCirclePlus', 'MessageCircleQuestionMark', 'MessageCircleReply', 'MessageCircleText', 'MessageCircleX', 'MessageSquare', 'MessageSquareCheck', 'MessageSquareCode', 'MessageSquareDashed', 'MessageSquareDiff', 'MessageSquareDot', 'MessageSquareExclamationPoint', 'MessageSquareHeart', 'MessageSquareLock', 'MessageSquareMore', 'MessageSquareOff', 'MessageSquarePlus', 'MessageSquareQuote', 'MessageSquareReply', 'MessageSquareShare', 'MessageSquareText', 'MessageSquareX', 'MessagesCircle', 'MessagesSquare', 'Metronome', 'Mic', 'MicAudioLines', 'MicOff', 'MicSignal', 'MicVocal', 'Microchip', 'Microscope', 'Microwave', 'MidiPort', 'Milestone', 'Milk', 'MilkOff', 'Minimize', 'Minimize2', 'Minus', 'MirrorRectangular', 'MirrorRound', 'Monitor', 'MonitorActivity', 'MonitorCheck', 'MonitorCloud', 'MonitorCog', 'MonitorDot', 'MonitorDown', 'MonitorOff', 'MonitorPause', 'MonitorPc', 'MonitorPlay', 'MonitorSmartphone', 'MonitorSpeaker', 'MonitorStop', 'MonitorUp', 'MonitorX', 'Moon', 'MoonStar', 'Mop', 'MopSparkles', 'Moped', 'Mosque', 'Motorbike', 'MoundShovel', 'Mountain', 'MountainSnow', 'Mouse', 'MouseLeft', 'MouseOff', 'MousePointer', 'MousePointer2', 'MousePointer2Off', 'MousePointerBan', 'MousePointerClick', 'MouseRight', 'Mouth', 'MouthOff', 'Move', 'Move3d', 'MoveDiagonal', 'MoveDiagonal2', 'MoveDown', 'MoveDownLeft', 'MoveDownRight', 'MoveHorizontal', 'MoveLeft', 'MoveRight', 'MoveUp', 'MoveUpLeft', 'MoveUpRight', 'MoveVertical', 'Navigation', 'Navigation2', 'Navigation2Off', 'NavigationOff', 'NepaliRupee', 'Network', 'Newspaper', 'Nfc', 'NigerianNaira', 'NonBinary', 'Notebook', 'NotebookDot', 'NotebookPen', 'NotebookTabs', 'NotebookText', 'NotepadText', 'NotepadTextDashed', 'Numbers', 'Nut', 'NutOff', 'Octagon', 'OctagonExclamationPoint', 'OctagonMinus', 'OctagonPause', 'OctagonX', 'Omega', 'Opacity', 'Option', 'Orbit', 'Origami', 'Package', 'Package2', 'PackageArrowBendUpLeft', 'PackageCheck', 'PackageMinus', 'PackageOpen', 'PackagePen', 'PackagePlus', 'PackageQuestionMark', 'PackageSearch', 'PackageX', 'PaintBucket', 'PaintGun', 'PaintRoller', 'Paintbrush', 'PaintbrushVertical', 'Palette', 'Panda', 'PanelBottom', 'PanelBottomClose', 'PanelBottomDashed', 'PanelBottomOpen', 'PanelLeft', 'PanelLeftClose', 'PanelLeftDashed', 'PanelLeftOpen', 'PanelLeftRightDashed', 'PanelRight', 'PanelRightClose', 'PanelRightDashed', 'PanelRightOpen', 'PanelTop', 'PanelTopBottomDashed', 'PanelTopClose', 'PanelTopDashed', 'PanelTopOpen', 'PanelsLeftBottom', 'PanelsRightBottom', 'PanelsTopLeft', 'PaperBag', 'Paperclip', 'Parasol', 'Parentheses', 'Park', 'ParkingMeter', 'PartyPopper', 'Pause', 'PawPrint', 'PcCase', 'Pen', 'PenLine', 'PenOff', 'PenTool', 'Pencil', 'PencilLine', 'PencilOff', 'PencilRuler', 'PencilSparkles', 'Pentagon', 'Percent', 'PerfumeBottle', 'PersonStanding', 'Phi', 'PhilippinePeso', 'Phone', 'PhoneCall', 'PhoneForwarded', 'PhoneIncoming', 'PhoneLog', 'PhoneMissed', 'PhoneOff', 'PhoneOutgoing', 'Pi', 'Piano', 'Pickaxe', 'PictureInPicture', 'PictureInPicture2', 'PiggyBank', 'Pilcrow', 'PilcrowLeft', 'PilcrowRight', 'Pill', 'PillBottle', 'Pin', 'PinOff', 'Pipette', 'Pizza', 'Plane', 'PlaneLanding', 'PlaneTakeoff', 'PlantPot', 'Play', 'PlayOff', 'PlayingCard', 'PlayingCards', 'PlayingCardsFan', 'Plug', 'Plug2', 'PlugZap', 'Plus', 'PocketKnife', 'Podium', 'Pointer', 'PointerOff', 'Popcorn', 'Popsicle', 'PoundSterling', 'Power', 'PowerOff', 'Presentation', 'Printer', 'Printer3d', 'PrinterCheck', 'PrinterX', 'Projector', 'Proportions', 'Puzzle', 'Pyramid', 'QrCode', 'QuestionMark', 'Quote', 'Rabbit', 'Radar', 'Radiation', 'Radical', 'Radio', 'RadioOff', 'RadioReceiver', 'RadioTower', 'Radius', 'Rainbow', 'Rat', 'Ratio', 'Receipt', 'ReceiptCent', 'ReceiptEuro', 'ReceiptIndianRupee', 'ReceiptJapaneseYen', 'ReceiptPoundSterling', 'ReceiptRussianRuble', 'ReceiptSwissFranc', 'ReceiptText', 'ReceiptTurkishLira', 'RectangleCircle', 'RectangleEllipsis', 'RectangleGoggles', 'RectangleHorizontal', 'RectangleLandscapePlay', 'RectangleVertical', 'Recycle', 'Redo', 'Redo2', 'RedoDot', 'RefreshCcw', 'RefreshCcwDot', 'RefreshCw', 'RefreshCwOff', 'Refrigerator', 'Regex', 'RemoveFormatting', 'Repeat', 'Repeat1', 'Repeat2', 'RepeatOff', 'Replace', 'ReplaceAll', 'Reply', 'ReplyAll', 'Rewind', 'Ribbon', 'Road', 'RobotArm', 'RobotVacuum', 'Rocket', 'RockingChair', 'RollerCoaster', 'Rose', 'Rotate3d', 'RotateCcw', 'RotateCcwClock', 'RotateCcwKey', 'RotateCcwSquare', 'RotateCw', 'RotateCwClock', 'RotateCwFadingClock', 'RotateCwSquare', 'Route', 'RouteArrowRight', 'RouteOff', 'Router', 'Rows2', 'Rows3', 'Rows4', 'Rss', 'RugbyBall', 'Ruler', 'RulerDimensionLine', 'RussianRuble', 'Sailboat', 'Salad', 'Sandwich', 'Satellite', 'SatelliteDish', 'SaudiRiyal', 'Save', 'SaveAll', 'SaveCheck', 'SaveOff', 'SavePen', 'SavePlus', 'Scale', 'Scale3d', 'Scaling', 'Scan', 'ScanBarcode', 'ScanBox', 'ScanEye', 'ScanFace', 'ScanHeart', 'ScanLine', 'ScanQrCode', 'ScanSearch', 'ScanSquare', 'ScanText', 'School', 'Scissors', 'ScissorsLineDashed', 'Scooter', 'ScratchBlocks', 'ScreenShare', 'ScreenShareOff', 'Screw', 'Scroll', 'ScrollText', 'Search', 'SearchCheck', 'SearchCode', 'SearchExclamationPoint', 'SearchSlash', 'SearchX', 'Section', 'Send', 'SendHorizontal', 'SendToBack', 'SeparatorHorizontal', 'SeparatorVertical', 'Server', 'ServerCog', 'ServerCrash', 'ServerNas', 'ServerOff', 'ServerPlus', 'Settings', 'Settings2', 'Shapes', 'Share', 'Share2', 'Sheet', 'Shell', 'ShelvingUnit', 'Shield', 'ShieldBan', 'ShieldCheck', 'ShieldCog', 'ShieldCogCorner', 'ShieldEllipsis', 'ShieldExclamationPoint', 'ShieldHalf', 'ShieldHouse', 'ShieldKeyhole', 'ShieldLock', 'ShieldMinus', 'ShieldOff', 'ShieldPlus', 'ShieldQuestionMark', 'ShieldUser', 'ShieldX', 'Ship', 'ShipCargo', 'ShipWheel', 'Shirt', 'ShoppingBag', 'ShoppingBasket', 'ShoppingCart', 'ShoppingCartMinus', 'ShoppingCartPlus', 'Shovel', 'ShowerHead', 'Shredder', 'Shrimp', 'ShrimpOff', 'Shrink', 'Shrub', 'Shuffle', 'Sigma', 'Signal', 'SignalHigh', 'SignalLow', 'SignalMedium', 'SignalZero', 'Signature', 'Signpost', 'SignpostBig', 'Siren', 'SirenOff', 'SixteenthNotes', 'SkipBack', 'SkipForward', 'Skull', 'Slash', 'Slice', 'SlidersHorizontal', 'SlidersVertical', 'Smartphone', 'SmartphoneCharging', 'SmartphoneNfc', 'SmartphoneUserRound', 'Snail', 'Snowflake', 'SoapDispenserDroplet', 'Sofa', 'SolarPanel', 'Soup', 'Space', 'Spade', 'Sparkle', 'Sparkles', 'Speaker', 'Speech', 'SpellCheck', 'SpellCheck2', 'Spline', 'SplinePointer', 'Split', 'Spool', 'SportShoe', 'Spotlight', 'SprayCan', 'Sprout', 'Square', 'SquareActivity', 'SquareArrowDown', 'SquareArrowDownEnter', 'SquareArrowDownExit', 'SquareArrowDownLeft', 'SquareArrowDownLeftEnter', 'SquareArrowDownLeftExit', 'SquareArrowDownRight', 'SquareArrowDownRightEnter', 'SquareArrowDownRightExit', 'SquareArrowLeft', 'SquareArrowLeftEnter', 'SquareArrowLeftExit', 'SquareArrowRight', 'SquareArrowRightEnter', 'SquareArrowRightExit', 'SquareArrowUp', 'SquareArrowUpEnter', 'SquareArrowUpExit', 'SquareArrowUpLeft', 'SquareArrowUpLeftEnter', 'SquareArrowUpLeftExit', 'SquareArrowUpRight', 'SquareArrowUpRightEnter', 'SquareArrowUpRightExit', 'SquareAsterisk', 'SquareAxisDashedHorizontal', 'SquareAxisDashedVertical', 'SquareAxisHorizontal', 'SquareAxisVertical', 'SquareBookmark', 'SquareBottomDashedScissors', 'SquareChartGantt', 'SquareCheck', 'SquareCheckBig', 'SquareChevronDown', 'SquareChevronLeft', 'SquareChevronRight', 'SquareChevronUp', 'SquareChevronsDown', 'SquareChevronsLeft', 'SquareChevronsRight', 'SquareChevronsUp', 'SquareCode', 'SquareDashed', 'SquareDashedBottom', 'SquareDashedBottomCode', 'SquareDashedKanban', 'SquareDashedMousePointer', 'SquareDashedPlus', 'SquareDashedSearch', 'SquareDashedText', 'SquareDashedTopSolid', 'SquareDashedX', 'SquareDashedXCorner', 'SquareDimensions', 'SquareDivide', 'SquareDot', 'SquareEqual', 'SquareExclamationPoint', 'SquareFunction', 'SquareKanban', 'SquareKanbanPlus', 'SquareLetterA', 'SquareLetterB', 'SquareLetterC', 'SquareLetterD', 'SquareLetterE', 'SquareLetterF', 'SquareLetterG', 'SquareLetterH', 'SquareLetterI', 'SquareLetterJ', 'SquareLetterK', 'SquareLetterL', 'SquareLetterM', 'SquareLetterN', 'SquareLetterO', 'SquareLetterP', 'SquareLetterPOff', 'SquareLetterQ', 'SquareLetterR', 'SquareLetterS', 'SquareLetterT', 'SquareLetterU', 'SquareLetterV', 'SquareLetterW', 'SquareLetterX', 'SquareLetterY', 'SquareLetterZ', 'SquareLibrary', 'SquareMenu', 'SquareMinus', 'SquareMousePointer', 'SquareOff', 'SquarePadding', 'SquarePaddingBottom', 'SquarePaddingHorizontal', 'SquarePaddingLeft', 'SquarePaddingRight', 'SquarePaddingTop', 'SquarePaddingVertical', 'SquarePause', 'SquarePen', 'SquarePercent', 'SquarePi', 'SquarePilcrow', 'SquarePlay', 'SquarePlus', 'SquarePlusCorner', 'SquarePower', 'SquareRadical', 'SquareRoundCorner', 'SquareScissors', 'SquareSigma', 'SquareSlash', 'SquareSparkles', 'SquareSplitHorizontal', 'SquareSplitVertical', 'SquareSquare', 'SquareStack', 'SquareStar', 'SquareStop', 'SquareTerminal', 'SquareText', 'SquareUser', 'SquareUserRound', 'SquareX', 'SquaresExclude', 'SquaresIntersect', 'SquaresSubtract', 'SquaresUnite', 'Squircle', 'SquircleDashed', 'Squirrel', 'Stamp', 'Star', 'StarCheck', 'StarHalf', 'StarMinus', 'StarOff', 'StarPlus', 'StarX', 'StepBack', 'StepForward', 'Stethoscope', 'Sticker', 'StickyNote', 'StickyNoteCheck', 'StickyNoteMinus', 'StickyNoteOff', 'StickyNotePlus', 'StickyNoteX', 'StickyNotes', 'Stone', 'Store', 'StretchHorizontal', 'StretchVertical', 'Strikethrough', 'StrokeLineCapButt', 'StrokeLineCapRound', 'StrokeLineCapSquare', 'StrokeLineJoinBevel', 'StrokeLineJoinMiter', 'StrokeLineJoinRound', 'StrokeWidth', 'Subscript', 'Summary', 'Sun', 'SunDim', 'SunMedium', 'SunMoon', 'SunSnow', 'Sunrise', 'Sunset', 'Superscript', 'SwatchBook', 'SwissFranc', 'SwitchCamera', 'Sword', 'Swords', 'Syringe', 'Table', 'Table2', 'TableCellsMerge', 'TableCellsSplit', 'TableColumnsSplit', 'TableOfContents', 'TableProperties', 'TableRowsSplit', 'Tablet', 'TabletSmartphone', 'Tablets', 'Tag', 'TagPlus', 'TagX', 'Tags', 'Tally1', 'Tally2', 'Tally3', 'Tally4', 'Tally5', 'Tangent', 'Target', 'Telescope', 'Tent', 'TentTree', 'Terminal', 'TestTube', 'TestTubeDiagonal', 'TestTubes', 'TextAlignCenter', 'TextAlignEnd', 'TextAlignJustify', 'TextAlignJustifyCenter', 'TextAlignJustifyEnd', 'TextAlignJustifyStart', 'TextAlignStart', 'TextCursor', 'TextCursorInput', 'TextInitial', 'TextPen', 'TextQuote', 'TextSearch', 'TextWrap', 'Theater', 'Thermometer', 'ThermometerSnowflake', 'ThermometerSun', 'ThumbsDown', 'ThumbsUp', 'TicTacToe', 'Ticket', 'TicketCheck', 'TicketMinus', 'TicketPercent', 'TicketPlus', 'TicketSlash', 'TicketX', 'Tickets', 'TicketsPlane', 'Timeline', 'Timer', 'TimerOff', 'TimerReset', 'ToggleLeft', 'ToggleRight', 'Toilet', 'Tombstone', 'ToolCase', 'Toolbox', 'Toothbrush', 'ToothbrushSparkles', 'Tornado', 'Torus', 'Touchpad', 'TouchpadOff', 'TowelRack', 'TowerControl', 'ToyBrick', 'Tractor', 'TrafficCone', 'Trailer', 'TrainFront', 'TrainFrontTunnel', 'TrainTrack', 'TramFront', 'Transgender', 'Trash', 'TrashOff', 'TreeDeciduous', 'TreePalm', 'TreePine', 'Trees', 'TrendingDown', 'TrendingUp', 'TrendingUpDown', 'Triangle', 'TriangleDashed', 'TriangleExclamationPoint', 'TriangleRight', 'Trophy', 'Truck', 'TruckElectric', 'TubeLotion', 'TurkishLira', 'Turntable', 'Turtle', 'Tv', 'TvMinimal', 'TvMinimalPlay', 'Type', 'TypeOutline', 'Umbrella', 'UmbrellaOff', 'Underline', 'Undo', 'Undo2', 'UndoDot', 'Ungroup', 'University', 'Unlink', 'Unlink2', 'Unplug', 'Upload', 'Usb', 'UsbCPort', 'User', 'UserCheck', 'UserCog', 'UserExclamationPoint', 'UserGroup', 'UserKey', 'UserLock', 'UserMinus', 'UserPen', 'UserPlus', 'UserRound', 'UserRoundArrowLeft', 'UserRoundCheck', 'UserRoundClock', 'UserRoundCog', 'UserRoundExclamationPoint', 'UserRoundGroup', 'UserRoundKey', 'UserRoundMinus', 'UserRoundPen', 'UserRoundPlus', 'UserRoundSearch', 'UserRoundShield', 'UserRoundStar', 'UserRoundX', 'UserSearch', 'UserShield', 'UserStar', 'UserX', 'Users', 'UsersCollaboration', 'UsersRound', 'UsersRoundCollaboration', 'Utensils', 'UtensilsCrossed', 'UtilityPole', 'Van', 'Variable', 'Vault', 'VectorPolygon', 'VectorSquare', 'Vegan', 'VenetianMask', 'Venus', 'VenusAndMars', 'Vibrate', 'VibrateOff', 'Video', 'VideoOff', 'Videotape', 'View', 'Virus', 'VirusOff', 'Voicemail', 'Volleyball', 'Volume', 'Volume1', 'Volume2', 'VolumeOff', 'VolumeX', 'Vote', 'Wallet', 'WalletCards', 'WalletMinimal', 'Wallpaper', 'Wand', 'WandSparkles', 'Warehouse', 'WarehouseWaves', 'WashingMachine', 'Watch', 'WavesArrowDown', 'WavesArrowUp', 'WavesHorizontal', 'WavesLadder', 'WavesVertical', 'Waypoints', 'Webcam', 'WebcamOff', 'Webhook', 'WebhookOff', 'Weight', 'WeightTilde', 'Wheat', 'WheatOff', 'Whistle', 'WholeWord', 'Wifi', 'WifiCog', 'WifiHigh', 'WifiLock', 'WifiLow', 'WifiOff', 'WifiPen', 'WifiSync', 'WifiZero', 'Wind', 'WindArrowDown', 'WindArrowUp', 'Wine', 'WineOff', 'Workflow', 'Worm', 'Wrench', 'WrenchOff', 'X', 'XLineTop', 'Zap', 'ZapOff', 'ZodiacAquarius', 'ZodiacAries', 'ZodiacCancer', 'ZodiacCapricorn', 'ZodiacGemini', 'ZodiacLeo', 'ZodiacLibra', 'ZodiacOphiuchus', 'ZodiacPisces', 'ZodiacSagittarius', 'ZodiacScorpio', 'ZodiacTaurus', 'ZodiacVirgo', 'ZoomIn', 'ZoomOut');
  CREATE TABLE "pages_blocks_status_block_network_topics" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"topic" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "pages_blocks_status_block" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"badge_label" varchar DEFAULT 'Status',
  	"title" varchar,
  	"description" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_bento_grid_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"highlight" varchar,
  	"title" varchar,
  	"description" varchar,
  	"cta_label" varchar,
  	"cta_link" varchar,
  	"icon_name" "enum_pages_blocks_bento_grid_items_icon_name",
  	"featured" boolean DEFAULT false,
  	"_uuid" varchar
  );
  
  CREATE TABLE "pages_blocks_bento_grid" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "arch_pri" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "arch_lay" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"subtitle" varchar,
  	"summary" varchar,
  	"stack" varchar,
  	"metric_label" varchar,
  	"metric_value" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "pages_blocks_architecture_diagram" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"section_label" varchar DEFAULT 'Architektur',
  	"heading" varchar,
  	"description" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_case_study" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"client" varchar,
  	"period" varchar,
  	"context" varchar,
  	"solution" varchar,
  	"contribution" varchar,
  	"role" varchar,
  	"link" varchar,
  	"link_label" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_tech_radar_quadrants_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"tier" "enum_pages_blocks_tech_radar_quadrants_items_tier",
  	"description" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "pages_blocks_tech_radar_quadrants" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "pages_blocks_tech_radar" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_skillset_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"level" varchar,
  	"description" varchar,
  	"icon_name" "enum_pages_blocks_skillset_items_icon_name",
  	"highlight" boolean DEFAULT false,
  	"_uuid" varchar
  );
  
  CREATE TABLE "pages_blocks_skillset" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"description" varchar,
  	"cta_label" varchar,
  	"cta_link" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_testimonial_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"quote" varchar,
  	"author" varchar,
  	"role" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "pages_blocks_testimonial" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_feature_grid_features" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"description" varchar,
  	"icon_name" "enum_pages_blocks_feature_grid_features_icon_name",
  	"_uuid" varchar
  );
  
  CREATE TABLE "pages_blocks_feature_grid" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_texts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"text" varchar,
  	"locale" "_locales"
  );
  
  CREATE TABLE "_pages_v_blocks_status_block_network_topics" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"topic" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_status_block" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"badge_label" varchar DEFAULT 'Status',
  	"title" varchar,
  	"description" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_bento_grid_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"highlight" varchar,
  	"title" varchar,
  	"description" varchar,
  	"cta_label" varchar,
  	"cta_link" varchar,
  	"icon_name" "enum__pages_v_blocks_bento_grid_items_icon_name",
  	"featured" boolean DEFAULT false,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_bento_grid" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_arch_pri_v" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_arch_lay_v" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"subtitle" varchar,
  	"summary" varchar,
  	"stack" varchar,
  	"metric_label" varchar,
  	"metric_value" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_architecture_diagram" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"section_label" varchar DEFAULT 'Architektur',
  	"heading" varchar,
  	"description" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_case_study" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"client" varchar,
  	"period" varchar,
  	"context" varchar,
  	"solution" varchar,
  	"contribution" varchar,
  	"role" varchar,
  	"link" varchar,
  	"link_label" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_tech_radar_quadrants_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"tier" "enum__pages_v_blocks_tech_radar_quadrants_items_tier",
  	"description" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_tech_radar_quadrants" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_tech_radar" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_skillset_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"level" varchar,
  	"description" varchar,
  	"icon_name" "enum__pages_v_blocks_skillset_items_icon_name",
  	"highlight" boolean DEFAULT false,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_skillset" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"description" varchar,
  	"cta_label" varchar,
  	"cta_link" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_testimonial_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"quote" varchar,
  	"author" varchar,
  	"role" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_testimonial" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_feature_grid_features" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"description" varchar,
  	"icon_name" "enum__pages_v_blocks_feature_grid_features_icon_name",
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_feature_grid" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_texts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"text" varchar,
  	"locale" "_locales"
  );
  
  ALTER TABLE "pages_blocks_status_block_network_topics" ADD CONSTRAINT "pages_blocks_status_block_network_topics_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_status_block"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_status_block" ADD CONSTRAINT "pages_blocks_status_block_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_bento_grid_items" ADD CONSTRAINT "pages_blocks_bento_grid_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_bento_grid"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_bento_grid" ADD CONSTRAINT "pages_blocks_bento_grid_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "arch_pri" ADD CONSTRAINT "arch_pri_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."arch_lay"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "arch_lay" ADD CONSTRAINT "arch_lay_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_architecture_diagram"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_architecture_diagram" ADD CONSTRAINT "pages_blocks_architecture_diagram_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_case_study" ADD CONSTRAINT "pages_blocks_case_study_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_tech_radar_quadrants_items" ADD CONSTRAINT "pages_blocks_tech_radar_quadrants_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_tech_radar_quadrants"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_tech_radar_quadrants" ADD CONSTRAINT "pages_blocks_tech_radar_quadrants_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_tech_radar"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_tech_radar" ADD CONSTRAINT "pages_blocks_tech_radar_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_skillset_items" ADD CONSTRAINT "pages_blocks_skillset_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_skillset"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_skillset" ADD CONSTRAINT "pages_blocks_skillset_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_testimonial_items" ADD CONSTRAINT "pages_blocks_testimonial_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_testimonial"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_testimonial" ADD CONSTRAINT "pages_blocks_testimonial_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_feature_grid_features" ADD CONSTRAINT "pages_blocks_feature_grid_features_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_feature_grid"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_feature_grid" ADD CONSTRAINT "pages_blocks_feature_grid_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_texts" ADD CONSTRAINT "pages_texts_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_status_block_network_topics" ADD CONSTRAINT "_pages_v_blocks_status_block_network_topics_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_status_block"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_status_block" ADD CONSTRAINT "_pages_v_blocks_status_block_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_bento_grid_items" ADD CONSTRAINT "_pages_v_blocks_bento_grid_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_bento_grid"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_bento_grid" ADD CONSTRAINT "_pages_v_blocks_bento_grid_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_arch_pri_v" ADD CONSTRAINT "_arch_pri_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_arch_lay_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_arch_lay_v" ADD CONSTRAINT "_arch_lay_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_architecture_diagram"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_architecture_diagram" ADD CONSTRAINT "_pages_v_blocks_architecture_diagram_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_case_study" ADD CONSTRAINT "_pages_v_blocks_case_study_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_tech_radar_quadrants_items" ADD CONSTRAINT "_pages_v_blocks_tech_radar_quadrants_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_tech_radar_quadrants"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_tech_radar_quadrants" ADD CONSTRAINT "_pages_v_blocks_tech_radar_quadrants_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_tech_radar"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_tech_radar" ADD CONSTRAINT "_pages_v_blocks_tech_radar_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_skillset_items" ADD CONSTRAINT "_pages_v_blocks_skillset_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_skillset"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_skillset" ADD CONSTRAINT "_pages_v_blocks_skillset_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_testimonial_items" ADD CONSTRAINT "_pages_v_blocks_testimonial_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_testimonial"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_testimonial" ADD CONSTRAINT "_pages_v_blocks_testimonial_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_feature_grid_features" ADD CONSTRAINT "_pages_v_blocks_feature_grid_features_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_feature_grid"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_feature_grid" ADD CONSTRAINT "_pages_v_blocks_feature_grid_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_texts" ADD CONSTRAINT "_pages_v_texts_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_blocks_status_block_network_topics_order_idx" ON "pages_blocks_status_block_network_topics" USING btree ("_order");
  CREATE INDEX "pages_blocks_status_block_network_topics_parent_id_idx" ON "pages_blocks_status_block_network_topics" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "pages_blocks_status_block_network_topics_parent_uuid_idx" ON "pages_blocks_status_block_network_topics" USING btree ("_parent_id","_locale","_uuid");
  CREATE INDEX "pages_blocks_status_block_network_topics_locale_idx" ON "pages_blocks_status_block_network_topics" USING btree ("_locale");
  CREATE INDEX "pages_blocks_status_block_order_idx" ON "pages_blocks_status_block" USING btree ("_order");
  CREATE INDEX "pages_blocks_status_block_parent_id_idx" ON "pages_blocks_status_block" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_status_block_path_idx" ON "pages_blocks_status_block" USING btree ("_path");
  CREATE INDEX "pages_blocks_status_block_locale_idx" ON "pages_blocks_status_block" USING btree ("_locale");
  CREATE INDEX "pages_blocks_bento_grid_items_order_idx" ON "pages_blocks_bento_grid_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_bento_grid_items_parent_id_idx" ON "pages_blocks_bento_grid_items" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "pages_blocks_bento_grid_items_parent_uuid_idx" ON "pages_blocks_bento_grid_items" USING btree ("_parent_id","_locale","_uuid");
  CREATE INDEX "pages_blocks_bento_grid_items_locale_idx" ON "pages_blocks_bento_grid_items" USING btree ("_locale");
  CREATE INDEX "pages_blocks_bento_grid_order_idx" ON "pages_blocks_bento_grid" USING btree ("_order");
  CREATE INDEX "pages_blocks_bento_grid_parent_id_idx" ON "pages_blocks_bento_grid" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_bento_grid_path_idx" ON "pages_blocks_bento_grid" USING btree ("_path");
  CREATE INDEX "pages_blocks_bento_grid_locale_idx" ON "pages_blocks_bento_grid" USING btree ("_locale");
  CREATE INDEX "arch_pri_order_idx" ON "arch_pri" USING btree ("_order");
  CREATE INDEX "arch_pri_parent_id_idx" ON "arch_pri" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "arch_pri_parent_uuid_idx" ON "arch_pri" USING btree ("_parent_id","_locale","_uuid");
  CREATE INDEX "arch_pri_locale_idx" ON "arch_pri" USING btree ("_locale");
  CREATE INDEX "arch_lay_order_idx" ON "arch_lay" USING btree ("_order");
  CREATE INDEX "arch_lay_parent_id_idx" ON "arch_lay" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "arch_lay_parent_uuid_idx" ON "arch_lay" USING btree ("_parent_id","_locale","_uuid");
  CREATE INDEX "arch_lay_locale_idx" ON "arch_lay" USING btree ("_locale");
  CREATE INDEX "pages_blocks_architecture_diagram_order_idx" ON "pages_blocks_architecture_diagram" USING btree ("_order");
  CREATE INDEX "pages_blocks_architecture_diagram_parent_id_idx" ON "pages_blocks_architecture_diagram" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_architecture_diagram_path_idx" ON "pages_blocks_architecture_diagram" USING btree ("_path");
  CREATE INDEX "pages_blocks_architecture_diagram_locale_idx" ON "pages_blocks_architecture_diagram" USING btree ("_locale");
  CREATE INDEX "pages_blocks_case_study_order_idx" ON "pages_blocks_case_study" USING btree ("_order");
  CREATE INDEX "pages_blocks_case_study_parent_id_idx" ON "pages_blocks_case_study" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_case_study_path_idx" ON "pages_blocks_case_study" USING btree ("_path");
  CREATE INDEX "pages_blocks_case_study_locale_idx" ON "pages_blocks_case_study" USING btree ("_locale");
  CREATE INDEX "pages_blocks_tech_radar_quadrants_items_order_idx" ON "pages_blocks_tech_radar_quadrants_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_tech_radar_quadrants_items_parent_id_idx" ON "pages_blocks_tech_radar_quadrants_items" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "pages_blocks_tech_radar_quadrants_items_parent_uuid_idx" ON "pages_blocks_tech_radar_quadrants_items" USING btree ("_parent_id","_locale","_uuid");
  CREATE INDEX "pages_blocks_tech_radar_quadrants_items_locale_idx" ON "pages_blocks_tech_radar_quadrants_items" USING btree ("_locale");
  CREATE INDEX "pages_blocks_tech_radar_quadrants_order_idx" ON "pages_blocks_tech_radar_quadrants" USING btree ("_order");
  CREATE INDEX "pages_blocks_tech_radar_quadrants_parent_id_idx" ON "pages_blocks_tech_radar_quadrants" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "pages_blocks_tech_radar_quadrants_parent_uuid_idx" ON "pages_blocks_tech_radar_quadrants" USING btree ("_parent_id","_locale","_uuid");
  CREATE INDEX "pages_blocks_tech_radar_quadrants_locale_idx" ON "pages_blocks_tech_radar_quadrants" USING btree ("_locale");
  CREATE INDEX "pages_blocks_tech_radar_order_idx" ON "pages_blocks_tech_radar" USING btree ("_order");
  CREATE INDEX "pages_blocks_tech_radar_parent_id_idx" ON "pages_blocks_tech_radar" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_tech_radar_path_idx" ON "pages_blocks_tech_radar" USING btree ("_path");
  CREATE INDEX "pages_blocks_tech_radar_locale_idx" ON "pages_blocks_tech_radar" USING btree ("_locale");
  CREATE INDEX "pages_blocks_skillset_items_order_idx" ON "pages_blocks_skillset_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_skillset_items_parent_id_idx" ON "pages_blocks_skillset_items" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "pages_blocks_skillset_items_parent_uuid_idx" ON "pages_blocks_skillset_items" USING btree ("_parent_id","_locale","_uuid");
  CREATE INDEX "pages_blocks_skillset_items_locale_idx" ON "pages_blocks_skillset_items" USING btree ("_locale");
  CREATE INDEX "pages_blocks_skillset_order_idx" ON "pages_blocks_skillset" USING btree ("_order");
  CREATE INDEX "pages_blocks_skillset_parent_id_idx" ON "pages_blocks_skillset" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_skillset_path_idx" ON "pages_blocks_skillset" USING btree ("_path");
  CREATE INDEX "pages_blocks_skillset_locale_idx" ON "pages_blocks_skillset" USING btree ("_locale");
  CREATE INDEX "pages_blocks_testimonial_items_order_idx" ON "pages_blocks_testimonial_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_testimonial_items_parent_id_idx" ON "pages_blocks_testimonial_items" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "pages_blocks_testimonial_items_parent_uuid_idx" ON "pages_blocks_testimonial_items" USING btree ("_parent_id","_locale","_uuid");
  CREATE INDEX "pages_blocks_testimonial_items_locale_idx" ON "pages_blocks_testimonial_items" USING btree ("_locale");
  CREATE INDEX "pages_blocks_testimonial_order_idx" ON "pages_blocks_testimonial" USING btree ("_order");
  CREATE INDEX "pages_blocks_testimonial_parent_id_idx" ON "pages_blocks_testimonial" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_testimonial_path_idx" ON "pages_blocks_testimonial" USING btree ("_path");
  CREATE INDEX "pages_blocks_testimonial_locale_idx" ON "pages_blocks_testimonial" USING btree ("_locale");
  CREATE INDEX "pages_blocks_feature_grid_features_order_idx" ON "pages_blocks_feature_grid_features" USING btree ("_order");
  CREATE INDEX "pages_blocks_feature_grid_features_parent_id_idx" ON "pages_blocks_feature_grid_features" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "pages_blocks_feature_grid_features_parent_uuid_idx" ON "pages_blocks_feature_grid_features" USING btree ("_parent_id","_locale","_uuid");
  CREATE INDEX "pages_blocks_feature_grid_features_locale_idx" ON "pages_blocks_feature_grid_features" USING btree ("_locale");
  CREATE INDEX "pages_blocks_feature_grid_order_idx" ON "pages_blocks_feature_grid" USING btree ("_order");
  CREATE INDEX "pages_blocks_feature_grid_parent_id_idx" ON "pages_blocks_feature_grid" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_feature_grid_path_idx" ON "pages_blocks_feature_grid" USING btree ("_path");
  CREATE INDEX "pages_blocks_feature_grid_locale_idx" ON "pages_blocks_feature_grid" USING btree ("_locale");
  CREATE INDEX "pages_texts_order_parent" ON "pages_texts" USING btree ("order","parent_id");
  CREATE INDEX "pages_texts_locale_parent" ON "pages_texts" USING btree ("locale","parent_id");
  CREATE INDEX "_pages_v_blocks_status_block_network_topics_order_idx" ON "_pages_v_blocks_status_block_network_topics" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_status_block_network_topics_parent_id_idx" ON "_pages_v_blocks_status_block_network_topics" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_status_block_network_topics_locale_idx" ON "_pages_v_blocks_status_block_network_topics" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_status_block_order_idx" ON "_pages_v_blocks_status_block" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_status_block_parent_id_idx" ON "_pages_v_blocks_status_block" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_status_block_path_idx" ON "_pages_v_blocks_status_block" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_status_block_locale_idx" ON "_pages_v_blocks_status_block" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_bento_grid_items_order_idx" ON "_pages_v_blocks_bento_grid_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_bento_grid_items_parent_id_idx" ON "_pages_v_blocks_bento_grid_items" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_bento_grid_items_locale_idx" ON "_pages_v_blocks_bento_grid_items" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_bento_grid_order_idx" ON "_pages_v_blocks_bento_grid" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_bento_grid_parent_id_idx" ON "_pages_v_blocks_bento_grid" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_bento_grid_path_idx" ON "_pages_v_blocks_bento_grid" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_bento_grid_locale_idx" ON "_pages_v_blocks_bento_grid" USING btree ("_locale");
  CREATE INDEX "_arch_pri_v_order_idx" ON "_arch_pri_v" USING btree ("_order");
  CREATE INDEX "_arch_pri_v_parent_id_idx" ON "_arch_pri_v" USING btree ("_parent_id");
  CREATE INDEX "_arch_pri_v_locale_idx" ON "_arch_pri_v" USING btree ("_locale");
  CREATE INDEX "_arch_lay_v_order_idx" ON "_arch_lay_v" USING btree ("_order");
  CREATE INDEX "_arch_lay_v_parent_id_idx" ON "_arch_lay_v" USING btree ("_parent_id");
  CREATE INDEX "_arch_lay_v_locale_idx" ON "_arch_lay_v" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_architecture_diagram_order_idx" ON "_pages_v_blocks_architecture_diagram" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_architecture_diagram_parent_id_idx" ON "_pages_v_blocks_architecture_diagram" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_architecture_diagram_path_idx" ON "_pages_v_blocks_architecture_diagram" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_architecture_diagram_locale_idx" ON "_pages_v_blocks_architecture_diagram" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_case_study_order_idx" ON "_pages_v_blocks_case_study" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_case_study_parent_id_idx" ON "_pages_v_blocks_case_study" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_case_study_path_idx" ON "_pages_v_blocks_case_study" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_case_study_locale_idx" ON "_pages_v_blocks_case_study" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_tech_radar_quadrants_items_order_idx" ON "_pages_v_blocks_tech_radar_quadrants_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_tech_radar_quadrants_items_parent_id_idx" ON "_pages_v_blocks_tech_radar_quadrants_items" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_tech_radar_quadrants_items_locale_idx" ON "_pages_v_blocks_tech_radar_quadrants_items" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_tech_radar_quadrants_order_idx" ON "_pages_v_blocks_tech_radar_quadrants" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_tech_radar_quadrants_parent_id_idx" ON "_pages_v_blocks_tech_radar_quadrants" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_tech_radar_quadrants_locale_idx" ON "_pages_v_blocks_tech_radar_quadrants" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_tech_radar_order_idx" ON "_pages_v_blocks_tech_radar" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_tech_radar_parent_id_idx" ON "_pages_v_blocks_tech_radar" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_tech_radar_path_idx" ON "_pages_v_blocks_tech_radar" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_tech_radar_locale_idx" ON "_pages_v_blocks_tech_radar" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_skillset_items_order_idx" ON "_pages_v_blocks_skillset_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_skillset_items_parent_id_idx" ON "_pages_v_blocks_skillset_items" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_skillset_items_locale_idx" ON "_pages_v_blocks_skillset_items" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_skillset_order_idx" ON "_pages_v_blocks_skillset" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_skillset_parent_id_idx" ON "_pages_v_blocks_skillset" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_skillset_path_idx" ON "_pages_v_blocks_skillset" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_skillset_locale_idx" ON "_pages_v_blocks_skillset" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_testimonial_items_order_idx" ON "_pages_v_blocks_testimonial_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_testimonial_items_parent_id_idx" ON "_pages_v_blocks_testimonial_items" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_testimonial_items_locale_idx" ON "_pages_v_blocks_testimonial_items" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_testimonial_order_idx" ON "_pages_v_blocks_testimonial" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_testimonial_parent_id_idx" ON "_pages_v_blocks_testimonial" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_testimonial_path_idx" ON "_pages_v_blocks_testimonial" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_testimonial_locale_idx" ON "_pages_v_blocks_testimonial" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_feature_grid_features_order_idx" ON "_pages_v_blocks_feature_grid_features" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_feature_grid_features_parent_id_idx" ON "_pages_v_blocks_feature_grid_features" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_feature_grid_features_locale_idx" ON "_pages_v_blocks_feature_grid_features" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_feature_grid_order_idx" ON "_pages_v_blocks_feature_grid" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_feature_grid_parent_id_idx" ON "_pages_v_blocks_feature_grid" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_feature_grid_path_idx" ON "_pages_v_blocks_feature_grid" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_feature_grid_locale_idx" ON "_pages_v_blocks_feature_grid" USING btree ("_locale");
  CREATE INDEX "_pages_v_texts_order_parent" ON "_pages_v_texts" USING btree ("order","parent_id");
  CREATE INDEX "_pages_v_texts_locale_parent" ON "_pages_v_texts" USING btree ("locale","parent_id");`);
}
