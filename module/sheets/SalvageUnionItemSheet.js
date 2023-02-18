import * as Helpers from "../helpers.js";

export default class SalvageUnionItemSheet extends ItemSheet {
  get template(){
    return 'systems/salvage-union/templates/sheets/item-sheet.hbs';
  };

  static get defaultOptions(){
    return mergeObject(super.defaultOptions, { width: 500, height: 750 });
  }

  getData(){
    const context = super.getData();
    context.config = CONFIG.SALVAGE;
    context.system = this.item.system;

    const tableId = this.item.system.table_id;
    let table, results;
    if(tableId){
      table = Helpers.fetchTableById(tableId);
      results = Helpers.fetchTableResults(table);
    }
    context.table = table;
    context.results = results;

    return context;
  }

  activateListeners(html){
    const dragDrop = new DragDrop({
      dropSelector: '.rollable-table-drop-target',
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
    let dropData;
    try{
      dropData = JSON.parse(event.dataTransfer.getData('text/plain'));
    }
    catch(err){
      return false;
    }
    if(dropData === undefined || dropData.type !== 'RollTable') return false;

    this.item.update({ data: { table_id: dropData.uuid } });
  }

  /**
   * Clear the RollTable association with this item
   * @param {Event} event 
   */
  _onClear(event){
    event.preventDefault();
    this.item.update({ data: { table_id: null } });
  }

  /**
   * Bring up the RollTable editing App
   * @param {Event} event The triggering event
   */
  _onEditTable(event){
    event.preventDefault();
    const element = event.currentTarget;
    const tableId = element.dataset.tableId;
    if(!tableId) return null;
    const table = Helpers.fetchTableById(tableId);
    new RollTableConfig(table).render(true);
  }
};
