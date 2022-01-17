export const salvage = {};

salvage.chassisTypes = {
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

salvage.colorClasses = {
  "atlas": "coral",
  "gopher": "blue",
  "brawler": "olive",
  "mantis": "pink",
  "magpie": "steel",
  "jackhammer": "rust"
};

salvage.techLevels = {
  "tech-1": "salvage-union.salvage.tech-1",
  "tech-2": "salvage-union.salvage.tech-2",
  "tech-3": "salvage-union.salvage.tech-3",
  "exotic": "salvage-union.salvage.exotic"
}
