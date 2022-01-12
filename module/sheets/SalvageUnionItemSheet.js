import * as Helpers from "../helpers.js";

export default class SalvageUnionItemSheet extends ItemSheet {
  get template(){
    return `systems/salvage-union/templates/sheets/item-sheet.hbs`;
  };

  getData(){
    const context = super.getData();
    context.config = CONFIG.salvage;
    
    let table;
    let results;
    try {
      table = Helpers.fetchTableById(context.data.data.table_id);
      results = table.results.contents.sort((a,b) => {
        if(a.data.range[0] < b.data.range[1]){
          return 1
        } else {
          return -1;
        }
      });
    } catch (error) {
      console.log(error);
    }
    context.rollable = context.data.data.rollable;
    context.table = table;
    context.results = results;

    return context;
  }

  activateListeners(html){
    // let item = this;
    const dragDrop = new DragDrop({
      dropSelector: '.rollable-table-drop-target',
      // permissions: { drop: itemSheet._canDragDrop.bind(itemSheet) },
      callbacks: { drop: this._onDrop.bind(this) }
    });
    dragDrop.bind(html[0]);

    html.find('.rollable-table-edit').click(this._onEditTable.bind(this));
    html.find('.rollable-table-clear').click(this._onClear.bind(this));

    super.activateListeners(html);
  }

  /**
   * Drop a rollable table into the sheet.
   * @param {Event} event
   */
  _onDrop(event){
    event.preventDefault();
    let data;
    try{
      data = JSON.parse(event.dataTransfer.getData('text/plain'));
    }
    catch(err){
      return false;
    }
    if (data.type !== 'RollTable') return false;
    
    let item = this.item;
    item.update({
      data: {
        table_id: data.id
      }
    });
  }

  /**
   * Clear the RollTable association with this item
   * @param {Event} _event 
   */
  _onClear(_event){
    event.preventDefault();
    this.item.update({
      data: {
        table_id: null
      }
    });
  }

  /**
   * Bring up the RollTable editing App
   * @param {Event} event The triggering event
   */
  _onEditTable(event){
    event.preventDefault();
    let element = event.currentTarget;
    let tableId = element.dataset.tableId;
    let table = Helpers.fetchTableById(tableId);
    new RollTableConfig(table).render(true);
  }
};
