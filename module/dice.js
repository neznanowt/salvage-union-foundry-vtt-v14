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
    // TODO: Custom chat message
    //result = await table.roll();
    result = await table.draw();
  }
  return result;
}
