import * as Helpers from '../helpers.js'

export default class SalvageUnionItemSheet extends ItemSheet {
  get template() {
    return 'systems/salvage-union/templates/sheets/item-sheet.hbs'
  }

  static get defaultOptions() {
    return mergeObject(super.defaultOptions, { width: 500, height: 750 })
  }

  async getData() {
    const context = super.getData()
    context.config = CONFIG.SALVAGE
    context.system = this.item.system

    context.hasDamage = CONFIG.SALVAGE.itemsWithDamage.includes(this.item.type)
    context.hasRange = CONFIG.SALVAGE.itemsWithRange.includes(this.item.type)
    context.hasAction = CONFIG.SALVAGE.itemsWithAction.includes(this.item.type)

    context.hasTraits = CONFIG.SALVAGE.itemsWithTraits.includes(this.item.type)
    context.traits = this.item.system.traits

    return context
  }

  activateListeners(html) {
    const dragDrop = new DragDrop({
      dropSelector: '.rollable-table-drop-target',
      callbacks: { drop: this._onDropTable.bind(this) },
    })
    dragDrop.bind(html[0])

    html.find('.rollable-table-clear').click(this._onClearTable.bind(this))

    html.find('.add-trait').click(this._onTraitCreate.bind(this))
    html.find('.trait-name').keydown(this._onTraitCreate.bind(this))
    html.find('.remove-trait').click(this._onTraitDelete.bind(this))

    super.activateListeners(html)
  }

  /**
   * Drop a rollable table into the sheet.
   * @param {Event} event
   */
  async _onDropTable(event) {
    event.preventDefault()
    let dropData
    try {
      dropData = JSON.parse(event.dataTransfer.getData('text/plain'))
    } catch (err) {
      return false
    }
    if (dropData === undefined || dropData.type !== 'RollTable') return false

    await this.item.update({
      system: {
        table_id: dropData.uuid,
      },
    })
  }

  /**
   * Clear the RollTable association with this item
   * @param {Event} event
   */
  _onClearTable(event) {
    event.preventDefault()
    this.item.update({ system: { table_id: null } })
  }

  /**
   * Add a Trait
   * @param {Event} event
   */
  _onTraitCreate(event) {
    // Trigger the action on enter or comma
    if (event.type === 'keydown') {
      if (event.keyCode === 13 || event.keyCode === 188) {
        this.createTrait(event)
      } else {
        return null
      }
    } else {
      // Fallback for other events calling this method
      this.createTrait(event)
    }
  }

  /**
   * Perform the actions to save the Trait
   * @param {Event} event
   */
  createTrait(event) {
    const newTrait = $(event.currentTarget.closest('.traits'))
      .find('.trait-name')[0]
      .value.trim()
    if (newTrait === '') return null

    const traits = this.item.system.traits || []
    traits.push(newTrait)
    this.item.update({
      system: {
        traits: traits,
      },
    })
  }

  /**
   * Remove a Trait from the list
   * @param {Event} event
   */
  _onTraitDelete(event) {
    event.preventDefault()
    const traitToRemove = event.currentTarget.dataset.trait
    const traits = this.item.system.traits
    traits.splice(traits.indexOf(traitToRemove), 1)
    this.item.update({
      system: {
        traits: traits,
      },
    })
  }
}
