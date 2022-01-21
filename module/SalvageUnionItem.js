import * as Helpers from "./helpers.js";

export default class SalvageUnionItem extends Item {
  chatTemplate = "systems/salvage-union/templates/chat/item.hbs";

  get heatMax(){
    if(this.type !== "chassis") return null;
    const chassisDefaults = CONFIG.salvage.chassisTypes[this.data.size];
    const myHeatValue = this.data.heat;

    if(myHeatValue) return myHeatValue;
    return chassisDefaults.heat;
  }

  /**
   * Look up an item's details and send it to the chat
   * @returns Promise
   */
  async toChat(){
    const chatData = {
      user: game.user._id,
      speaker: ChatMessage.getSpeaker()
    };

    const owner_id = (this.actor != undefined ? this.actor.id : null)

    if(this.data.data.table_id){
      const table = Helpers.fetchTableById(this.data.data.table_id);
      this.data.results = Helpers.fetchTableResults(table);
    }

    const cardData = {
      ...this.data,
      owner: owner_id
    }
    
    chatData.content = await renderTemplate(this.chatTemplate, cardData);
    chatData.roll = true;
    return ChatMessage.create(chatData);
  }
}
