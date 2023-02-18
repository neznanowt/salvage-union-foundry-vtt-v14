import * as Dice from '../dice.js';
import { fieldToChat } from '../chat.js';

export default class SalvageUnionActorSheet extends ActorSheet {
  get template(){
    return `systems/salvage-union/templates/sheets/actors/${this.actor.type}-sheet.hbs`;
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
      if(this.actor.type.includes(item.system['actor-type']) || item.system['actor-type'] === 'all'){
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
        this.actor.items.get(itemId).sheet.render(true);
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

    context.system = this.actor.system;

    return context;
  }

  activateListeners(html){
    if(this.isEditable){
      if(this.actor.isOwner){
        new ContextMenu(html, '.item-context-menu', this.itemContextMenu);

        html.find('.rollable-table-roll').click(this._rollItemTable.bind(this));
        html.find('.sendFieldToChat').click(this._sendFieldToChat.bind(this));

        if(this.actor.type === 'mech' || this.actor.type === 'pilot'){
          html.find('.capacityRoll').click(this._rollCapacity.bind(this));
        }
        if(this.actor.type === 'mech' || this.actor.type === 'npc-mech' || this.actor.type === 'union-crawler'){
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
    Dice.RollItemTable(item);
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

  _sendFieldToChat(event){
    event.preventDefault();
    const field = event.currentTarget.dataset.fieldName;

    fieldToChat(
      game.i18n.localize(`salvage-union.sheets.actor.pilot.${field}`),
      this.actor.system[field]
    );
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
    let newStatus = (item.system.status || CONFIG.SALVAGE.statusTypes.ACTIVE) + 1;
    if(newStatus > CONFIG.SALVAGE.statusTypes.DESTROYED) newStatus = CONFIG.SALVAGE.statusTypes.ACTIVE;
    item.update({
      system: {
        status: newStatus
      }
    });
  }
};
