import * as Helpers from "./helpers.js"

/**
 * Roll on the RollTable associated with an Item.
 * @param {SalvageUnionItem} item The item
 * @returns A ChatMessage.create response
 */
export async function RollItemTable(item){
  const tableId = item.data.table_id;
  const table = Helpers.fetchTableById(tableId);

  if(table){
    const result = await table.draw({displayChat: false});

    // Setup the roll template
    const messageTemplate = "systems/salvage-union/templates/chat/item-table-roll.hbs";
    const templateContext = {
      name: item.name,
      result: result.results[0],
      data: item.data,
      roll: result.roll
    }

    // Setup the chat message
    const chatData = {
      user: game.user._id,
      speaker: ChatMessage.getSpeaker(),
      roll: result.roll,
      content: await renderTemplate(messageTemplate, templateContext),
      sound: CONFIG.sounds.dice,
      type: CONST.CHAT_MESSAGE_TYPES.ROLL
    };

    return ChatMessage.create(chatData);
  }
}
