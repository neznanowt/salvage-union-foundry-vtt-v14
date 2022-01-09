import { filter_items } from "../helpers.js";
import * as Dice from "../dice.js";
import * as Helpers from "../helpers.js";

export default class SalvageUnionActorSheet extends ActorSheet {
  get template(){
    return `systems/salvage-union/templates/sheets/actors/${this.actor.data.type}-sheet.hbs`;
  };

  itemContextMenu = [
    {
      name: game.i18n.localize("salvage-union.common.edit"),
      icon: '<i class="fas fa-edit"></i>',
      callback: element => {
        let itemId = element.closest('.item-context-menu').data('item-id');
        const item = this.actor.items.get(itemId);
        item.sheet.render(true);
      }
    },
    {
      name: game.i18n.localize("salvage-union.common.delete"),
      icon: '<i class="fas fa-trash"></i>',
      callback: element => {
        let itemId = element.closest('.item-context-menu').data('item-id');
        this.actor.deleteEmbeddedDocuments("Item", [itemId])
      }
    }
  ];

  getData(){
    const context = super.getData();
    context.config = CONFIG.salvage;

    switch (context.data.type) {
      case "mech":
        let modules = filter_items(context.data.items, "module");
        modules.forEach(module => {
          module.results = this.fetchTableResults(module);
        });
        context.modules = modules;

        let systems = filter_items(context.data.items, "system");
        systems.forEach(system => {
          system.results = this.fetchTableResults(system);
        });
        context.systems = systems;
        break;

      case "pilot":
        break;

      default:
        break;
    }

    console.log(context);
    return context;
  }

  activateListeners(html){
    html.find('.rollable-table-roll').click(this._rollOnTable.bind(this));

    new ContextMenu(html, ".item-context-menu", this.itemContextMenu);

    super.activateListeners(html);
  }

  fetchTableResults(system){
    let table = Helpers.fetchTableById(system.data.table_id);
    if(!table) return [];
    return table.data.results.contents.sort((a,b) => {
      if(a.data.range[0] < b.data.range[1]){
        return 1
      } else {
        return -1;
      }
    });
  }

  /**
   * Roll on a random table when the button is clicked
   * @param {Event} event The triggering event
   */
  _rollOnTable(event){
    event.preventDefault();
    let element = event.currentTarget;
    let table_id = element.dataset.tableId;
    Dice.RollTableById(table_id);
  }
};
