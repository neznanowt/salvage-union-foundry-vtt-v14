import { filter_items } from "../helpers.js";
import * as Dice from "../dice.js";

export default class SalvageUnionActorSheet extends ActorSheet {
  get template(){
    return `systems/salvage-union/templates/sheets/actors/${this.actor.data.type}-sheet.hbs`;
  };

  getData(){
    const context = super.getData();
    context.config = CONFIG.salvage;

    switch (context.data.type) {
      case "mech":
        let systems = filter_items(context.data.items, "system");

        systems.forEach(system => {
          system.results = this.fetchTableResults(system);
        });
        context.systems = systems;
        break;
    
      default:
        break;
    }

    console.log(context);
    return context;
  }

  activateListeners(html){
    html.find('.rollable-table-roll').click(this._rollOnTable.bind(this));
    super.activateListeners(html);
  }

  fetchTableResults(system){
    let table = game.tables.contents.filter(table => {
      return table.id == system.data.table_id;
    })[0];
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
    alert(table_id);
    Dice.RollTableById(table_id);
  }
};
