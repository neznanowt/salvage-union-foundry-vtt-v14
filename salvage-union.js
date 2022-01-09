import { salvage } from "./module/config.js";
import SalvageUnionItem from "./module/SalvageUnionItem.js";
import SalvageUnionItemSheet from "./module/sheets/SalvageUnionItemSheet.js";
import SalvageUnionActorSheet from "./module/sheets/SalvageUnionActorSheet.js";
import preloadHandlebarsTemplates from "./module/preload.js";

Hooks.once("init", function(){
  console.log("salvage-union | Initialising Salvage Union system...");

  CONFIG.salvage = salvage;
  CONFIG.Item.documentClass = SalvageUnionItem;

  // Item sheets
  Items.registerSheet("salvage-union", SalvageUnionItemSheet, { makeDefault: true });

  // Actor sheets
  Actors.registerSheet("salvage-union", SalvageUnionActorSheet, { makeDefault: true });

  // Preload templates
  preloadHandlebarsTemplates();

  // Handlebar helpers
  Handlebars.registerHelper("range", function(range) {
    if(range[0] == range[1]){
      return range[0];
    }
    else{
      return ""+range[0]+"&ndash;"+range[1];
    }
  });
});
