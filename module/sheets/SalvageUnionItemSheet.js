export default class SalvageUnionItemSheet extends ItemSheet {
  get template(){
    return `systems/salvage-union/templates/sheets/items/${this.item.data.type}-sheet.hbs`;
  };

  getData(){
    const context = super.getData();
    context.config = CONFIG.salvage;
    console.log(context);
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

    html.find('.rollable-table-clear').click(this._onClear.bind(this));

    super.activateListeners(html);
  }

  /**
   * Drop a rollable table into the sheet.
   * @param {Event} event
   */
  _onDrop(event){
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

  _onClear(event){
    this.item.update({
      data: {
        table_id: null
      }
    })
  }
};
