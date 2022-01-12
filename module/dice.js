import * as Helpers from "./helpers.js"

/**
 * Roll a table using its ID
 * @param {String} table_id The ID of the table to roll
 * @returns The result
 */
export async function RollTableById(tableId){
  let result;
  let table = Helpers.fetchTableById(tableId);
  if(table){
    // TODO: Custom chat message
    result = await table.draw();
    if(game.dice3d) await game.dice3d.showForRoll(result.roll);
  }
  return result;
}

/**
 * Roll on the RollTable associated with an Item.
 * @param {SalvageUnionItem} item The item
 * @returns A ChatMessage.create response
 */
export async function RollItemTable(item){
  let tableId = item.data.table_id;
  let table = Helpers.fetchTableById(tableId);

  if(table){
    let result = await table.draw({displayChat: false});

    // Setup the roll template
    const messageTemplate = "systems/salvage-union/templates/chat/item-table-roll.hbs";
    let templateContext = {
      name: item.name,
      result: result.results[0],
      data: item.data,
      roll: result.roll
    }

    // Setup the chat message
    let chatData = {
      user: game.user._id,
      speaker: ChatMessage.getSpeaker(),
      roll: result.roll,
      content: await renderTemplate(messageTemplate, templateContext),
      sound: CONFIG.sounds.dice,
      type: CONST.CHAT_MESSAGE_TYPES.OTHER
    };

    if(game.dice3d) await game.dice3d.showForRoll(result.roll);
    return ChatMessage.create(chatData);
  }
}
