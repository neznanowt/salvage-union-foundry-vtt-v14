import { filter_items } from "../helpers.js";
import * as Dice from "../dice.js";
import * as Helpers from "../helpers.js";

export default class SalvageUnionActorSheet extends ActorSheet {
  get template(){
    return `systems/salvage-union/templates/sheets/actors/${this.actor.data.type}-sheet.hbs`;
  };

  async _onDropItemCreate(itemData) {
    const items = Array.isArray(itemData) ? itemData : [ itemData ];

    for (const item of items) {
      if(item.data["actor-type"] == this.actor.type || item.data["actor-type"] == "all"){
        return await super._onDropItemCreate(itemData);
      } else {
        let message = game.i18n.format("salvage-union.notifications.drop-item-rejected", { item: item.type, actor: this.actor.type })
        ui.notifications.error(message);
        return null;
      }
    }
  }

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
        let chassis = filter_items(context.data.items, "chassis")[0];
        if(chassis) chassis.results = this.fetchTableResults(chassis);
        context.chassis = chassis;

        let modules = filter_items(context.data.items, "module");
        let moduleSlots = 0;
        modules.forEach(module => {
          module.results = this.fetchTableResults(module);
          moduleSlots += module.data.slots;
        });
        context.modules = modules;
        context.moduleSlots = moduleSlots;

        let systems = filter_items(context.data.items, "system");
        let systemSlots = 0;
        systems.forEach(system => {
          system.results = this.fetchTableResults(system);
          systemSlots += system.data.slots;
        });
        context.systems = systems;
        context.systemSlots = systemSlots;

        context.data.data.health = {
          value: context.data.data.sp.value,
          max: context.data.data.sp.max
        }
        break;

      case "pilot":
        let equipment = filter_items(context.data.items, "equipment");
        let inventorySlots = 0;
        equipment.forEach(equip => {
          equip.results = this.fetchTableResults(equip);
          inventorySlots += 1;
        });
        context.equipment = equipment;
        context.inventorySlots = inventorySlots;

        let abilities = filter_items(context.data.items, "ability");
        abilities.forEach(ability => {
          ability.results = this.fetchTableResults(ability);
        });
        context.abilities = abilities;

        context.data.data.health = {
          value: context.data.data.hp.value,
          max: context.data.data.hp.max
        }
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

  fetchTableResults(item){
    if(!item) return [];
    let table = Helpers.fetchTableById(item.data.table_id);
    if(!table) return [];
    return table.data.results.contents.sort((a,b) => {
      if(a.data.range[0] < b.data.range[1]) return 1;
      return -1;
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
