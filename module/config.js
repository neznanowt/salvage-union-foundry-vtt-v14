export const SALVAGE = {};

SALVAGE.techLevels = {
  'T1': 'salvage-union.salvage.T1',
  'T2': 'salvage-union.salvage.T2',
  'T3': 'salvage-union.salvage.T3',
  'T4': 'salvage-union.salvage.T4',
  'T5': 'salvage-union.salvage.T5',
  'T6': 'salvage-union.salvage.T6'
}

SALVAGE.statusTypes = {
  ACTIVE: 0,
  DAMAGED: 1,
  DESTROYED: 2
}

SALVAGE.statusClasses = {
  0: 'active',
  1: 'damaged',
  2: 'destroyed'
}

SALVAGE.statusLabels = {
  0: 'salvage-union.status.active',
  1: 'salvage-union.status.damaged',
  2: 'salvage-union.status.destroyed'
}

SALVAGE.defaultTokens = {
  // Actors
  "pilot": "systems/salvage-union/images/tokens/pilot.png",
  "mech": "systems/salvage-union/images/tokens/mech.png",
  "union-crawler": "systems/salvage-union/images/tokens/union-crawler.png",
  "npc": "systems/salvage-union/images/tokens/npc.png",
  "npc-mech": "systems/salvage-union/images/tokens/npc-mech.png",
  // Items
  "equipment": "systems/salvage-union/images/tokens/equipment.png",
  "ability": "systems/salvage-union/images/tokens/ability.png",
  "npc-ability": "systems/salvage-union/images/tokens/ability.png",
  "chassis": "systems/salvage-union/images/tokens/chassis.png",
  "system": "systems/salvage-union/images/tokens/system.png",
  "module": "systems/salvage-union/images/tokens/module.png",
  "salvage": "systems/salvage-union/images/tokens/salvage.png"
}

SALVAGE.crawlerTech = {
  1: { sp: 20 },
  2: { sp: 25 },
  3: { sp: 30 },
  4: { sp: 35 },
  5: { sp: 40 },
  6: { sp: 50 }
}
