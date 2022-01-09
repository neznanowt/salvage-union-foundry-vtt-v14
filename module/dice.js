/**
 * Roll a table using its ID
 * @param {String} table_id The ID of the table to roll
 * @returns The result
 */
export async function RollTableById(table_id){
  let result;
  let table = game.tables.contents.filter(table => {
    return table.id == table_id;
  })[0];
  if(table){
    let roll = await table.roll();
    if(game.dice3d) await game.dice3d.showForRoll(roll.roll);
    // TODO: Custom chat message
    result = await table.draw(roll);
  }
  return result;
}
