import { salvage } from "./module/config.js";
import SalvageUnionItem from "./module/SalvageUnionItem.js";
import SalvageUnionItemSheet from "./module/sheets/SalvageUnionItemSheet.js";
import SalvageUnionActorSheet from "./module/sheets/SalvageUnionActorSheet.js";
import preloadHandlebarsTemplates from "./module/preload.js";

Hooks.once("init", function(){
  console.log("salvage-union | Initialising Salvage Union (Unofficial) system...");

  CONFIG.salvage = salvage;
  CONFIG.Item.documentClass = SalvageUnionItem;

  // Item sheets
  Items.registerSheet("salvage-union", SalvageUnionItemSheet, { makeDefault: true });
  Items.unregisterSheet("core", ItemSheet);

  // Actor sheets
  Actors.registerSheet("salvage-union", SalvageUnionActorSheet, { makeDefault: true });
  Actors.unregisterSheet("core", ActorSheet);

  // Preload templates
  preloadHandlebarsTemplates();

  // Handlebar helpers
  Handlebars.registerHelper("range", function(range) {
    if(range[0] == range[1]) return range[0];
    return ""+range[0]+"&ndash;"+range[1];
  });

  Handlebars.registerHelper("tr_path", function(path, key){
    return path+"."+key;
  });
});
