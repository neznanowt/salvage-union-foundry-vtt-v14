import * as Helpers from './helpers.js'

/**
 * Roll on the RollTable associated with an Item.
 * @param {SalvageUnionItem} item The item
 * @returns A ChatMessage.create response
 */
export async function RollItemTable(item){
  const tableId = item.data.table_id;
  if(!tableId) return null;

  const table = Helpers.fetchTableById(tableId);
  if(table){
    const result = await table.draw({ displayChat: false });

    // Setup the roll template
    const messageTemplate = 'systems/salvage-union/templates/chat/item-table-roll.hbs';
    const templateContext = {
      name: item.name,
      result: result.results[0],
      data: item.data,
      roll: result.roll,
      activeStatus: CONFIG.SALVAGE.statusTypes.ACTIVE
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

export async function CapacityRoll(value, type){
  const roll = await new Roll('1d20').roll();

  const result = roll.total;
  const fail = (result <= value);

  const description = fail ? `${type}-fail` : `${type}-pass`;
  const messageTemplate = 'systems/salvage-union/templates/chat/roll.hbs';

  const templateContext = {
    name: `salvage-union.chat.${type}-roll`,
    value: value,
    roll: roll,
    fail: fail,
    description: description
  }

  const chatData = {
    user: game.user._id,
    speaker: ChatMessage.getSpeaker(),
    roll: roll,
    content: await renderTemplate(messageTemplate, templateContext),
    sound: CONFIG.sounds.dice,
    type: CONST.CHAT_MESSAGE_TYPES.ROLL
  };

  return ChatMessage.create(chatData);
}
