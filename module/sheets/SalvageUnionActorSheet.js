import { filter_items } from "../helpers.js";
import * as Dice from "../dice.js";
import * as Helpers from "../helpers.js";

export default class SalvageUnionActorSheet extends ActorSheet {
  get template(){
    return `systems/salvage-union/templates/sheets/actors/${this.actor.data.type}-sheet.hbs`;
  };

  /**
   * Run validation on an Item before adding it to an Actor's sheet.
   * @param {Object} itemData Data of the dropped item
   * @returns
   */
  async _onDropItemCreate(itemData) {
    const items = Array.isArray(itemData) ? itemData : [ itemData ];

    for (const item of items) {
      if(this.actor.type.includes(item.data["actor-type"]) || item.data["actor-type"] == "all"){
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

    let salvage = filter_items(context.data.items, "salvage");
    context.salvage = salvage;

    const inventory = {
      capacity: 0,
      used: 0,
      items: []
    }

    let modules, systems, abilities;

    // TODO: DRY this up as much as possible
    switch (context.data.type) {
      case "mech":
        let chassis = filter_items(context.data.items, "chassis")[0];
        if(chassis){
          chassis.results = this.fetchTableResults(chassis);
        }
        context.chassis = chassis;

        modules = filter_items(context.data.items, "module");
        let moduleSlots = 0;
        modules.forEach(item => {
          item.results = this.fetchTableResults(item);
          moduleSlots += item.data.slots;
          inventory.capacity += item.data.cargo;
        });
        context.modules = modules;
        context.moduleSlots = moduleSlots;

        systems = filter_items(context.data.items, "system");
        let systemSlots = 0;
        systems.forEach(system => {
          system.results = this.fetchTableResults(system);
          systemSlots += system.data.slots;
          inventory.capacity += system.data.cargo;
        });
        context.systems = systems;
        context.systemSlots = systemSlots;

        salvage.forEach(item => {
          inventory.items.push(item.name);
          inventory.used += 1;
        });
        break;

      case "pilot":
        inventory.capacity = 6;
        let equipment = filter_items(context.data.items, "equipment");
        equipment.forEach(item => {
          item.results = this.fetchTableResults(item);
          if(item.data.inventorySlot){
            inventory.items.push(item.name);
            inventory.used += 1;
          }
        });
        context.equipment = equipment;

        abilities = filter_items(context.data.items, "ability");
        abilities.forEach(item => {
          item.results = this.fetchTableResults(item);
          if(item.data.inventorySlot){
            inventory.items.push(item.name);
            inventory.used += 1;
          }
        });
        context.abilities = abilities;

        salvage.forEach(item => {
          inventory.items.push(item.name);
          inventory.items.push(item.name);
          inventory.used += 2;
        });
        break;

      case "npc-mech":
        modules = filter_items(context.data.items, "module");
        modules.forEach(module => {
          module.results = this.fetchTableResults(module);
        });
        context.modules = modules;

        systems = filter_items(context.data.items, "system");
        systems.forEach(system => {
          system.results = this.fetchTableResults(system);
        });
        context.systems = systems;

        abilities = filter_items(context.data.items, "npc-ability");
        abilities.forEach(ability => {
          ability.results = this.fetchTableResults(ability);
        });
        context.abilities = abilities;
        break;

      case "npc":
        abilities = filter_items(context.data.items, "npc-ability");
        abilities.forEach(ability => {
          ability.results = this.fetchTableResults(ability);
        });
        context.abilities = abilities;
        break;

      default:
        break;
    }

    while(inventory.items.length < inventory.capacity){
      inventory.items.push(undefined);
    }
    context.inventory = inventory;

    console.log(context);

    return context;
  }

  activateListeners(html){
    if(this.isEditable){
      if(this.actor.isOwner){
        html.find('.rollable-table-roll').click(this._rollItemTable.bind(this));
        new ContextMenu(html, ".item-context-menu", this.itemContextMenu);
      }
    }

    super.activateListeners(html);
  }

  /**
   * Fetch the possible results from the RollTable
   * associated with an Item.
   * @param {SalvageUnionItem} item The item
   * @returns
   */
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
   * Roll on a table when a button is clicked
   * @param {Event} event The triggering event
   */
  _rollOnTable(event){
    event.preventDefault();
    const tableId = event.currentTarget.dataset.tableId;
    Dice.RollTableById(tableId);
  }

  /**
   * Roll on the table associated with an Item
   * @param {Event} event The triggering event
   */
  _rollItemTable(event){
    event.preventDefault();
    const item = this.actor.items.get(event.currentTarget.dataset.itemId);
    Dice.RollItemTable(item.data);
  }
};
