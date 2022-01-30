/**
 * Filter a collection of Items by type, and optionally sort them
 * @param {Array} collection The list of Items
 * @param {String} type The Type of item we're looking for
 * @param {Boolean} [sort] Whether the collection should be sorted (default false)
 * @returns The filtered, sorted list
 */
export function filter_items(collection, type, sort=false) {
  let items = collection.filter(element => {
    return element.type == type;
  });

  items.forEach(item => {
    item.results = fetchTableResultsForItem(item);
  });

  if(sort){
    return items.sort((a, b) => {
      if(a.name < b.name) return -1;
      return 1;
    });
  }

  return items;
};

/**
 * Look up a table for an Item and return its results
 * @param {Item} item An Item Document
 * @returns An Array of results for this item's RollTable
 */
export function fetchTableResultsForItem(item){
  if(!item) return [];
  const table_id = item.data.table_id;
  if(!table_id) return [];
  const table = fetchTableById(table_id);
  if(!table) return [];
  return fetchTableResults(table);
}


/**
 * Fetch a RollTable using its ID
 * @param {String} tableId The ID of the table to look for
 * @returns the RollTable instance or null
 */
export function fetchTableById(tableId) {
  return game.tables.find(table => {
    return table.id == tableId;
  });
}

/**
 * Fetch the possible results from the RollTable
 * associated with an Item.
 * @param {SalvageUnionItem} item The item
 * @returns The results sorted by range
 */
export function fetchTableResults(table){
  if(!table) return null;
  return table.data.results.contents.sort((a, b) => {
    if(a.data.range[0] < b.data.range[1]) return 1;
    return -1;
  });
}
