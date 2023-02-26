/**
 * Filter a collection of Items by type, and optionally sort them
 * @param {Array} collection The list of Items
 * @param {String} type The Type of item we're looking for
 * @param {Boolean} [sort] Whether the collection should be sorted (default false)
 * @returns The filtered, sorted list
 */
export const filter_items = (collection, type, sort = false) => {
  let items = collection.filter((element) => element.type === type)

  items.forEach((item) => {
    item.results = fetchTableResultsForItem(item)
  })

  if (sort) {
    return items.sort((a, b) => (a.name < b.name ? -1 : 1))
  }

  return items.sort((a, b) => (a.sort < b.sort ? -1 : 1))
}

/**
 * Look up a table for an Item and return its results
 * @param {Item} item An Item Document
 * @returns An Array of results for this item's RollTable
 */
export const fetchTableResultsForItem = (item) => {
  if (!item) return []
  const table_id = item.system.table_id
  if (!table_id) return []
  const table = fetchTableById(table_id)
  if (!table) return []
  return fetchTableResults(table)
}

/**
 * Fetch a RollTable using its ID
 * @param {String} tableId The ID of the table to look for
 * @returns the RollTable instance or null
 */
export const fetchTableById = (uuid) => {
  const tableId = uuid.split('.')[1]
  return game.tables.get(tableId)
}

/**
 * Fetch the possible results from the RollTable
 * associated with an Item.
 * @param {SalvageUnionItem} item The item
 * @returns The results sorted by range
 */
export const fetchTableResults = (table) => {
  if (!table) return null
  return table.results.contents.sort((a, b) =>
    a.range[0] < b.range[1] ? 1 : -1,
  )
}

/**
 * Restrict a value to within a range
 * @param {Number} value The value to restrict
 * @param {Number} min The minimum acceptable value
 * @param {Number} max The maximum acceptable value
 * @returns The clamped value
 */
export const clamp = (value, max, min = 0) =>
  Math.min(max, Math.max(min, value))
