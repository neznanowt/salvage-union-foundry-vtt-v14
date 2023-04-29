export const SALVAGE = {}

SALVAGE.techLevels = {
  T1: 'salvage-union.salvage.T1',
  T2: 'salvage-union.salvage.T2',
  T3: 'salvage-union.salvage.T3',
  T4: 'salvage-union.salvage.T4',
  T5: 'salvage-union.salvage.T5',
  T6: 'salvage-union.salvage.T6',
}

SALVAGE.statusTypes = {
  ACTIVE: 0,
  DAMAGED: 1,
  DESTROYED: 2,
}

SALVAGE.statusClasses = {
  0: 'active',
  1: 'damaged',
  2: 'destroyed',
}

SALVAGE.statusLabels = {
  0: 'salvage-union.status.active',
  1: 'salvage-union.status.damaged',
  2: 'salvage-union.status.destroyed',
}

SALVAGE.defaultTokens = {
  // Actors
  pilot: 'systems/salvage-union/images/tokens/pilot.webp',
  mech: 'systems/salvage-union/images/tokens/mech.webp',
  'union-crawler': 'systems/salvage-union/images/tokens/union-crawler.webp',
  npc: 'systems/salvage-union/images/tokens/pilot.webp',
  'npc-mech': 'systems/salvage-union/images/tokens/mech.webp',
  'bio-titan': 'systems/salvage-union/images/tokens/bio-titan.webp',
  // Items
  equipment: 'systems/salvage-union/images/tokens/equipment.webp',
  ability: 'systems/salvage-union/images/tokens/ability.webp',
  'npc-ability': 'systems/salvage-union/images/tokens/ability.webp',
  chassis: 'systems/salvage-union/images/tokens/chassis.webp',
  system: 'systems/salvage-union/images/tokens/system.webp',
  module: 'systems/salvage-union/images/tokens/module.webp',
  salvage: 'systems/salvage-union/images/tokens/salvage.webp',
}

SALVAGE.crawlerTech = {
  1: { sp: 20 },
  2: { sp: 25 },
  3: { sp: 30 },
  4: { sp: 35 },
  5: { sp: 40 },
  6: { sp: 50 },
}

SALVAGE.abilityLevels = {
  core: 'salvage-union.sheets.items.level.core',
  advanced: 'salvage-union.sheets.items.level.advanced',
  hybrid: 'salvage-union.sheets.items.level.hybrid',
  legendary: 'salvage-union.sheets.items.level.legendary',
}

SALVAGE.actionTypes = {
  p: 'salvage-union.sheets.items.action.p',
  f: 'salvage-union.sheets.items.action.f',
  r: 'salvage-union.sheets.items.action.r',
  t: 'salvage-union.sheets.items.action.t',
  s: 'salvage-union.sheets.items.action.s',
  l: 'salvage-union.sheets.items.action.l',
  d: 'salvage-union.sheets.items.action.d',
}

SALVAGE.ranges = {
  melee: 'salvage-union.sheets.items.range.melee',
  close: 'salvage-union.sheets.items.range.close',
  medium: 'salvage-union.sheets.items.range.medium',
  long: 'salvage-union.sheets.items.range.long',
  far: 'salvage-union.sheets.items.range.far',
}

SALVAGE.itemsWithTraits = [
  'equipment',
  'ability',
  'system',
  'module',
  'npc-ability',
]
SALVAGE.itemsWithDamage = ['equipment', 'system', 'module', 'npc-ability']
SALVAGE.itemsWithRange = [
  'equipment',
  'ability',
  'system',
  'module',
  'npc-ability',
]
SALVAGE.itemsWithAction = [
  'equipment',
  'ability',
  'system',
  'module',
  'npc-ability',
]
