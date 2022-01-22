import { filter_items } from "../helpers.js";
import * as Dice from "../dice.js";
import * as Helpers from "../helpers.js";

export default class SalvageUnionActorSheet extends ActorSheet {
  get template(){
    return `systems/salvage-union/templates/sheets/actors/${this.actor.data.type}-sheet.hbs`;
  };

  static get defaultOptions(){
    return mergeObject(super.defaultOptions, {
      width: 1000,
      height: 750
    });
  }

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

  /**
   * Context menu for editing and deleting items from the sheet
   */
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
    context.config = CONFIG.SALVAGE;

    // Fetch all the salvage
    let salvage = filter_items(context.data.items, "salvage");
    context.salvage = salvage;

    // Common inventory format
    const inventory = {
      capacity: 0,
      used: 0,
      items: []
    }
    
    // Common item categories
    let modules, systems, abilities;
    
    switch (context.data.type) {
      case "mech":
        context.activeStatus = CONFIG.SALVAGE.statusTypes.ACTIVE;

        const chassis = filter_items(context.data.items, "chassis")[0];
        let moduleSlots = 0, systemSlots = 0, heatMax = 0;
        if(chassis){
          const chassisDefaults = context.config.chassisTypes[chassis.data.size]
          chassis.results = this.fetchTableResults(chassis);

          inventory.capacity += chassis.data.cargo;
          moduleSlots = chassis.data.moduleSlots || chassisDefaults.modules;
          systemSlots = chassis.data.systemSlots || chassisDefaults.systems;
          heatMax = chassis.data.heat || chassisDefaults.heat;
        }
        context.chassis = chassis;
        context.moduleSlots = moduleSlots;
        context.systemSlots = systemSlots;
        context.heatMax = heatMax;

        modules = filter_items(context.data.items, "module");
        let moduleSlotsUsed = 0;
        modules.forEach(item => {
          item.results = this.fetchTableResults(item);
          moduleSlotsUsed += item.data.slots;
          inventory.capacity += item.data.cargo;
        });
        context.modules = modules;
        context.moduleSlotsUsed = moduleSlotsUsed;

        systems = filter_items(context.data.items, "system");
        let systemSlotsUsed = 0;
        systems.forEach(system => {
          system.results = this.fetchTableResults(system);
          systemSlotsUsed += system.data.slots;
          inventory.capacity += system.data.cargo;
        });
        context.systems = systems;
        context.systemSlotsUsed = systemSlotsUsed;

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

        // TODO: find a cleaner way of handling this stuff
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

    // Pad out the inventory with empty items, until we hit capacity
    while(inventory.items.length < inventory.capacity){
      inventory.items.push(undefined);
    }
    context.inventory = inventory;

    return context;
  }

  activateListeners(html){
    if(this.isEditable){
      if(this.actor.isOwner){
        new ContextMenu(html, ".item-context-menu", this.itemContextMenu);

        html.find('.rollable-table-roll').click(this._rollItemTable.bind(this));

        if(this.actor.type == 'mech' || this.actor.type == 'pilot'){
          html.find('.capacityRoll').click(this._rollCapacity.bind(this));
        }
        if(this.actor.type == 'mech' || this.actor.type == 'npc-mech'){
          html.find('.toggleDamage').click(this._toggleDamage.bind(this));
        }
      }
    }
    html.find('.sendToChat').click(this._sendItemToChat.bind(this));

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
    const table = Helpers.fetchTableById(item.data.table_id);
    if(!table) return [];
    return Helpers.fetchTableResults(table);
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

  /**
   * Post an item into the Chat
   * @param {Event} event The triggering event
   */
  _sendItemToChat(event){
    event.preventDefault();
    const item = this.actor.items.get(event.currentTarget.dataset.itemId);
    item.toChat();
  }

  /**
   * Roll a d20 vs. current Heat and post the result
   * @param {Event} event The triggering event
   */
  _rollCapacity(event){
    event.preventDefault();
    const target = event.currentTarget.dataset;
    const type = target.type
    const value = target.value;
    Dice.CapacityRoll(value, type);
  }

  /**
   * Change a mech's System or Module repair status
   * @param {Event} event The triggering event
   */
  _toggleDamage(event){
    event.preventDefault();
    const item = this.actor.items.get(event.currentTarget.dataset.itemId);
    let newStatus = (item.data.data.status || 0) + 1;
    if(newStatus > 2) newStatus = 0;
    item.update({
      data: {
        status: newStatus
      }
    });
  }
};
