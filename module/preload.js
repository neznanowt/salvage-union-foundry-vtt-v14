export default async function preloadHandlebarsTemplates(){
  const templatePaths = [
    "systems/salvage-union/templates/partials/description-editor.hbs",
    "systems/salvage-union/templates/partials/inventory.hbs",
    "systems/salvage-union/templates/partials/item-card.hbs",
    "systems/salvage-union/templates/partials/salvage.hbs"
  ];

  return loadTemplates(templatePaths);
};
