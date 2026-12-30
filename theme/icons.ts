import type { Ionicons } from '@expo/vector-icons';
import type { AndroidSymbol } from 'expo-symbols';
import type { SFSymbol } from 'sf-symbols-typescript';

type IconSource = { sf: SFSymbol; md: AndroidSymbol; ion: keyof typeof Ionicons.glyphMap };

// SF Symbols on iOS, Material Symbols on Android, Ionicons on web.
export const icons = {
  today: { sf: 'sun.max.fill', md: 'today', ion: 'sunny' },
  habits: { sf: 'checklist', md: 'checklist', ion: 'list' },
  leaderboard: { sf: 'trophy.fill', md: 'emoji_events', ion: 'trophy' },
  profile: { sf: 'person.crop.circle.fill', md: 'account_circle', ion: 'person-circle' },
  flame: { sf: 'flame.fill', md: 'local_fire_department', ion: 'flame' },
  star: { sf: 'star.fill', md: 'star', ion: 'star' },
  check: { sf: 'checkmark', md: 'check', ion: 'checkmark' },
  close: { sf: 'xmark', md: 'close', ion: 'close' },
  plus: { sf: 'plus', md: 'add', ion: 'add' },
  chevron: { sf: 'chevron.right', md: 'chevron_right', ion: 'chevron-forward' },
  bell: { sf: 'bell.fill', md: 'notifications', ion: 'notifications' },
  camera: { sf: 'camera.fill', md: 'photo_camera', ion: 'camera' },
  archive: { sf: 'archivebox', md: 'archive', ion: 'archive-outline' },
  edit: { sf: 'pencil', md: 'edit', ion: 'create-outline' },
  follow: { sf: 'person.badge.plus', md: 'person_add', ion: 'person-add' },
  following: { sf: 'person.fill.checkmark', md: 'how_to_reg', ion: 'person' },
  globe: { sf: 'globe', md: 'public', ion: 'globe-outline' },
  lock: { sf: 'lock.fill', md: 'lock', ion: 'lock-closed' },
  logout: { sf: 'rectangle.portrait.and.arrow.right', md: 'logout', ion: 'log-out-outline' },
  calendar: { sf: 'calendar', md: 'calendar_month', ion: 'calendar-outline' },
  sparkles: { sf: 'sparkles', md: 'auto_awesome', ion: 'sparkles' },
  info: { sf: 'info.circle', md: 'info', ion: 'information-circle-outline' },
  mail: { sf: 'envelope.fill', md: 'mail', ion: 'mail' },
  // Habit icons: the keys are stored in habits.icon.
  walk: { sf: 'figure.walk', md: 'directions_walk', ion: 'walk' },
  book: { sf: 'book.fill', md: 'menu_book', ion: 'book' },
  water: { sf: 'drop.fill', md: 'water_drop', ion: 'water' },
  leaf: { sf: 'leaf.fill', md: 'eco', ion: 'leaf' },
  barbell: { sf: 'dumbbell.fill', md: 'fitness_center', ion: 'barbell' },
  moon: { sf: 'moon.stars.fill', md: 'dark_mode', ion: 'moon' },
  chatbubbles: { sf: 'bubble.left.and.bubble.right.fill', md: 'forum', ion: 'chatbubbles' },
  footsteps: { sf: 'shoeprints.fill', md: 'footprint', ion: 'footsteps' },
  pencil: { sf: 'pencil.line', md: 'edit_note', ion: 'pencil' },
  bed: { sf: 'bed.double.fill', md: 'bed', ion: 'bed' },
  'no-phone': { sf: 'iphone.slash', md: 'mobile_off', ion: 'phone-portrait-outline' },
  body: { sf: 'figure.yoga', md: 'self_improvement', ion: 'body' },
  school: { sf: 'graduationcap.fill', md: 'school', ion: 'school' },
  call: { sf: 'phone.fill', md: 'call', ion: 'call' },
  restaurant: { sf: 'fork.knife', md: 'restaurant', ion: 'restaurant' },
  language: { sf: 'character.bubble.fill', md: 'translate', ion: 'language' },
  wallet: { sf: 'creditcard.fill', md: 'account_balance_wallet', ion: 'wallet' },
  code: { sf: 'chevron.left.forwardslash.chevron.right', md: 'code', ion: 'code-slash' },
  'color-palette': { sf: 'paintpalette.fill', md: 'palette', ion: 'color-palette' },
} as const satisfies Record<string, IconSource>;

export type IconName = keyof typeof icons;

export const HABIT_ICONS = [
  'walk',
  'book',
  'water',
  'leaf',
  'barbell',
  'moon',
  'chatbubbles',
  'footsteps',
  'pencil',
  'bed',
  'no-phone',
  'body',
  'school',
  'call',
  'restaurant',
  'language',
  'wallet',
  'code',
  'color-palette',
] as const satisfies readonly IconName[];

export type HabitIcon = (typeof HABIT_ICONS)[number];

export function habitIcon(value: string | null | undefined): HabitIcon {
  return (HABIT_ICONS as readonly string[]).includes(value ?? '') ? (value as HabitIcon) : 'leaf';
}
