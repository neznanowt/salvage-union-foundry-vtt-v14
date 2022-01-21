export const SALVAGE = {};

SALVAGE.chassisTypes = {
  light: {
    label: "salvage-union.sheets.actor.mech.light",
    systems: 8,
    modules: 4,
    sp: 5,
    ep: 10,
    heat: 10
  },
  standard: {
    label: "salvage-union.sheets.actor.mech.standard",
    systems: 12,
    modules: 3,
    sp: 10,
    ep: 10,
    heat: 10
  },
  heavy: {
    label: "salvage-union.sheets.actor.mech.heavy",
    systems: 16,
    modules: 2,
    sp: 15,
    ep: 10,
    heat: 10
  }
}

SALVAGE.colorClasses = {
  "atlas": "coral",
  "gopher": "blue",
  "brawler": "olive",
  "mantis": "pink",
  "magpie": "steel",
  "jackhammer": "rust"
};

SALVAGE.techLevels = {
  "tech-1": "salvage-union.salvage.tech-1",
  "tech-2": "salvage-union.salvage.tech-2",
  "tech-3": "salvage-union.salvage.tech-3",
  "exotic": "salvage-union.salvage.exotic"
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
