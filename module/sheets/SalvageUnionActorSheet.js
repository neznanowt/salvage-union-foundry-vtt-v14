import { filter_items } from '../helpers.js';
import * as Dice from '../dice.js';

export default class SalvageUnionActorSheet extends ActorSheet {
  get template(){
    return `systems/salvage-union/templates/sheets/actors/${this.actor.data.type}-sheet.hbs`;
  };

  static get defaultOptions(){
    return mergeObject(super.defaultOptions, { width: 1000, height: 750 });
  }

  /**
   * Run validation on an Item before adding it to an Actor's sheet.
   * @param {Object} itemData Data of the dropped item
   * @returns
   */
  async _onDropItemCreate(itemData) {
    const items = Array.isArray(itemData) ? itemData : [ itemData ];

    for (const item of items) {
      if(this.actor.type.includes(item.data['actor-type']) || item.data['actor-type'] == 'all'){
        return await super._onDropItemCreate(itemData);
      } else {
        let message = game.i18n.format('salvage-union.notifications.drop-item-rejected', { item: item.type, actor: this.actor.type })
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
      name: game.i18n.localize('salvage-union.common.edit'),
      icon: '<i class="fas fa-edit"></i>',
      callback: element => {
        let itemId = element.closest('.item-context-menu').data('item-id');
        const item = this.actor.items.get(itemId);
        item.sheet.render(true);
      }
    },
    {
      name: game.i18n.localize('salvage-union.common.delete'),
      icon: '<i class="fas fa-trash"></i>',
      callback: element => {
        let itemId = element.closest('.item-context-menu').data('item-id');
        this.actor.deleteEmbeddedDocuments('Item', [itemId])
      }
    }
  ];

  getData(){
    const context = super.getData();
    context.config = CONFIG.SALVAGE;
    context.activeStatus = CONFIG.SALVAGE.statusTypes.ACTIVE;

    // Fetch all the salvage
    context.salvage = filter_items(context.data.items, 'salvage');

    // Common inventory format
    context.inventory = {
      capacity: 0,
      used: 0,
      items: []
    }
    
    switch (context.data.type) {
      case 'mech':
        const chassis = filter_items(context.data.items, 'chassis')[0];
        let moduleSlots = 0, systemSlots = 0, heatMax = 0, chassisSize;
        if(chassis){
          const chassisDefaults = context.config.chassisTypes[chassis.data.size];
          context.inventory.capacity += chassis.data.cargo;
          moduleSlots = (chassis.data.moduleSlots === null) ? chassisDefaults.modules : chassis.data.moduleSlots;
          systemSlots = (chassis.data.systemSlots === null) ? chassisDefaults.systems : chassis.data.systemSlots;
          heatMax = (chassis.data.heat === null) ? chassisDefaults.heat : chassis.data.heat;
          chassisSize = chassis.data.size;
        }
        context.chassis = chassis;
        context.moduleSlots = moduleSlots;
        context.systemSlots = systemSlots;
        context.heatMax = heatMax;
        context.chassisSize = chassisSize;

        context.moduleSlotsUsed = 0;
        context.modules = filter_items(context.data.items, 'module');
        context.modules.forEach(item => {
          context.moduleSlotsUsed += item.data.slots;
          context.inventory.capacity += item.data.cargo;
        });

        context.systemSlotsUsed = 0;
        context.systems = filter_items(context.data.items, 'system');
        context.systems.forEach(item => {
          context.systemSlotsUsed += item.data.slots;
          context.inventory.capacity += item.data.cargo;
        });

        context.salvage.forEach(item => {
          context.inventory.items.push(item.name);
          context.inventory.used += 1;
        });
        break;

      case 'pilot':
        context.inventory.capacity = 6;

        context.equipment = filter_items(context.data.items, 'equipment');
        context.equipment.forEach(item => {
          if(item.data.inventorySlot){
            context.inventory.items.push(item.name);
            context.inventory.used += 1;
          }
        });

        context.abilities = filter_items(context.data.items, 'ability');
        context.abilities.forEach(item => {
          if(item.data.inventorySlot){
            context.inventory.items.push(item.name);
            context.inventory.used += 1;
          }
        });

        // TODO: find a cleaner way of handling this stuff
        context.salvage.forEach(item => {
          context.inventory.items.push(item.name);
          context.inventory.items.push(item.name);
          context.inventory.used += 2;
        });
        break;

      case 'npc-mech':
        context.modules = filter_items(context.data.items, 'module');
        context.systems = filter_items(context.data.items, 'system');
        context.abilities = filter_items(context.data.items, 'npc-ability');
        break;

      case 'npc':
        context.abilities = filter_items(context.data.items, 'npc-ability');
        break;

      default:
        break;
    }

    // Pad out the inventory with empty items, until we hit capacity
    while(context.inventory.items.length < context.inventory.capacity){
      context.inventory.items.push(undefined);
    }

    return context;
  }

  activateListeners(html){
    if(this.isEditable){
      if(this.actor.isOwner){
        new ContextMenu(html, '.item-context-menu', this.itemContextMenu);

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
    Dice.CapacityRoll(target.value, target.type);
  }

  /**
   * Change a mech's System or Module repair status
   * @param {Event} event The triggering event
   */
  _toggleDamage(event){
    event.preventDefault();
    const item = this.actor.items.get(event.currentTarget.dataset.itemId);
    let newStatus = (item.data.data.status || CONFIG.SALVAGE.statusTypes.ACTIVE) + 1;
    if(newStatus > CONFIG.SALVAGE.statusTypes.DESTROYED) newStatus = CONFIG.SALVAGE.statusTypes.ACTIVE;
    item.update({
      data: {
        status: newStatus
      }
    });
  }
};
