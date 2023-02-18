import * as Helpers from './helpers.js';

export default class SalvageUnionItem extends Item {
  _preCreate(data, _options, _userId){
    const img = CONFIG.SALVAGE.defaultTokens[data.type];
    this.updateSource({ img: img });
  }

  chatTemplate = 'systems/salvage-union/templates/chat/item.hbs';

  /**
   * Look up an item's details and send it to the chat
   * @returns Promise
   */
  async toChat(){
    const chatData = {
      user: game.user._id,
      speaker: ChatMessage.getSpeaker()
    };

    const owner_id = (this.actor !== undefined ? this.actor.id : null)

    if(this.system.table_id){
      const table = Helpers.fetchTableById(this.system.table_id);
      this.system.results = Helpers.fetchTableResults(table);
    }

    const cardData = {
      item: this,
      activeStatus: CONFIG.SALVAGE.statusTypes.ACTIVE,
      owner: owner_id
    }

    chatData.content = await renderTemplate(this.chatTemplate, cardData);
    return ChatMessage.create(chatData);
  }
}
