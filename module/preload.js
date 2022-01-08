export default async function preloadHandlebarsTemplates(){
  const templatePaths = [
    "systems/salvage-union/templates/partials/description-editor.hbs"
    // "systems/salvage-union/templates/partials/move-card.hbs",
    // "systems/salvage-union/templates/partials/condition-card.hbs",
    // "systems/salvage-union/templates/partials/technique-card.hbs",
    // "systems/salvage-union/templates/partials/labelled-input.hbs",
    // "systems/salvage-union/templates/partials/npc-principle-card.hbs",
    // "templates/dice/roll.html"
  ];

  return loadTemplates(templatePaths);
};