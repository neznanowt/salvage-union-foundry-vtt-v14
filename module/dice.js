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
    let roll = await table.roll();
    if(game.dice3d) await game.dice3d.showForRoll(roll.roll);
    // TODO: Custom chat message
    result = await table.draw(roll);
  }
  return result;
}
