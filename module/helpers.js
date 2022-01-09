/**
 * Filter a collection of Items by type, and optionally sort them
 * @param {Array} collection The list of Items
 * @param {String} type The Type of item we're looking for
 * @param {Boolean} [sort] Whether the collection should be sorted (default false)
 * @returns The filtered, sorted list
 */
 export function filter_items(collection, type, sort = false) {
  var items = collection.filter((element) => {
    return element.type == type;
  });

  if(sort){
    return items.sort((a,b) => {
      if(a.name < b.name) return -1;
      return 1;
    });
  }

  return items;
};
