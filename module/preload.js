export default async function preloadHandlebarsTemplates(){
  const templatePaths = [
    "systems/salvage-union/templates/partials/description-editor.hbs",
    "systems/salvage-union/templates/partials/item-card.hbs"
  ];

  return loadTemplates(templatePaths);
};
