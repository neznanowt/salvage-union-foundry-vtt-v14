import * as Dice from '../dice.js'
import { fieldToChat } from '../chat.js'
import { clamp, addTrait, removeTrait } from '../helpers.js'

export default class SalvageUnionActorSheet extends ActorSheet {
  get template() {
    return `systems/salvage-union/templates/sheets/actors/${this.actor.type}-sheet.hbs`
  }

  static get defaultOptions() {
    return mergeObject(super.defaultOptions, {
      width: 1000,
      height: 750,
      tabs: [
        {
          navSelector: '.tabs',
          contentSelector: '.tab-content',
          initial: 'main',
        },
      ],
    })
  }

  /**
   * Run validation on an Item before adding it to an Actor's sheet.
   * @param {Object} itemData Data of the dropped item
   * @returns
   */
  async _onDropItemCreate(itemData) {
    const items = Array.isArray(itemData) ? itemData : [itemData]

    for (const item of items) {
      const itemType = game.i18n.localize(
        `salvage-union.sheets.type.${item.type}`,
      )
      if (CONFIG.SALVAGE.permittedItems[this.actor.type].includes(item.type)) {
        if (['chassis'].includes(item.type)) {
          const count = this.actor.items.filter(
            (i) => i.type === item.type,
          ).length
          if (count > 0) {
            const message = game.i18n.format(
              'salvage-union.notifications.drop-item-max',
              { type: itemType },
            )
            ui.notifications.error(message)
            return null
          }
        }
        return await super._onDropItemCreate(itemData)
      } else {
        const actorType = game.i18n.localize(
          `salvage-union.sheets.type.${this.actor.type}`,
        )
        const message = game.i18n.format(
          'salvage-union.notifications.drop-item-rejected',
          { item: itemType, actor: actorType },
        )
        ui.notifications.error(message)
        return null
      }
    }
  }

  /**
   * Context menu for editing and deleting items from the sheet
   */
  itemContextMenu = [
    {
      name: game.i18n.localize('salvage-union.common.edit'),
      icon: '<i class="fas fa-edit"></i>',
      callback: (element) => {
        let itemId = element.closest('.item-context-menu').data('item-id')
        this.actor.items.get(itemId).sheet.render(true)
      },
    },
    {
      name: game.i18n.localize('salvage-union.common.delete'),
      icon: '<i class="fas fa-trash"></i>',
      callback: (element) => {
        let itemId = element.closest('.item-context-menu').data('item-id')
        this.actor.deleteEmbeddedDocuments('Item', [itemId])
      },
    },
  ]

  getData() {
    const context = super.getData()
    context.config = CONFIG.SALVAGE
    context.activeStatus = CONFIG.SALVAGE.statusTypes.ACTIVE

    context.system = this.actor.system

    context.displayMechScrapTotal =
      this.actor.type === 'mech'
        ? game.settings.get('salvage-union', 'displayMechScrapTotal')
        : false

    context.crawlerUpgradeScrapRequired =
      this.actor.type === 'union-crawler'
        ? game.settings.get('salvage-union', 'crawlerUpgradeScrapRequired')
        : 0

    return context
  }

  activateListeners(html) {
    if (this.isEditable) {
      if (this.actor.isOwner) {
        new ContextMenu(html, '.item-context-menu', this.itemContextMenu)

        html.find('.rollable-table-roll').click(this._rollItemTable.bind(this))

        if (this.actor.type === 'mech') {
          html.find('.capacityRoll').click(this._rollCapacity.bind(this))
        }
        if (
          ['mech', 'npc-mech', 'union-crawler', 'vehicle'].includes(
            this.actor.type,
          )
        ) {
          html.find('.toggleDamage').click(this._toggleDamage.bind(this))
        }
        if (this.actor.type === 'union-crawler') {
          html
            .find('.crawler-npc-hp')
            .click(this._adjustCrawlerNpcHealth.bind(this))
        }

        if (['pilot', 'mech'].includes(this.actor.type)) {
          html.find('.sendFieldToChat').click(this._sendFieldToChat.bind(this))
          html.find('.rollProfile').click(this._rollProfileField.bind(this))
        }

        html.find('.add-salvage').click(this._addSalvage.bind(this))
      }
    }

    if (['npc', 'vehicle'].includes(this.actor.type)) {
      html.find('.add-trait').click(this._onTraitCreate.bind(this))
      html.find('.trait-name').keydown(this._onTraitCreate.bind(this))
      html.find('.remove-trait').click(this._onTraitDelete.bind(this))
    }

    html.find('.sendToChat').click(this._sendItemToChat.bind(this))

    super.activateListeners(html)
  }

  /**
   * Roll on the table associated with an Item
   * @param {Event} event The triggering event
   */
  _rollItemTable(event) {
    event.preventDefault()
    const item = this.actor.items.get(event.currentTarget.dataset.itemId)
    Dice.RollItemTable(item)
  }

  /**
   * Post an item into the Chat
   * @param {Event} event The triggering event
   */
  _sendItemToChat(event) {
    event.preventDefault()
    const item = this.actor.items.get(event.currentTarget.dataset.itemId)
    item.toChat()
  }

  _sendFieldToChat(event) {
    event.preventDefault()
    const field = event.currentTarget.dataset.fieldName
    const value = this.actor.system[field]

    if (!value) return

    fieldToChat(
      game.i18n.localize(`salvage-union.sheets.actor.pilot.${field}`),
      value,
    )
  }

  /**
   * Roll a d20 vs. current Heat and post the result
   * @param {Event} event The triggering event
   */
  _rollCapacity(event) {
    event.preventDefault()
    const target = event.currentTarget.dataset
    Dice.CapacityRoll(target.value, target.type)
  }

  /**
   * Change a mech's System or Module repair status
   * @param {Event} event The triggering event
   */
  _toggleDamage(event) {
    event.preventDefault()
    const item = this.actor.items.get(event.currentTarget.dataset.itemId)
    let newStatus =
      (item.system.status || CONFIG.SALVAGE.statusTypes.ACTIVE) + 1
    if (newStatus > CONFIG.SALVAGE.statusTypes.DESTROYED)
      newStatus = CONFIG.SALVAGE.statusTypes.ACTIVE
    item.update({
      system: {
        status: newStatus,
      },
    })
  }

  /**
   * Change a Crawler NPC's health
   * @param {Event} event The triggering event
   */
  _adjustCrawlerNpcHealth = (event) => {
    event.preventDefault()
    const dataset = event.currentTarget.dataset
    const change = parseInt(dataset.change)

    const item = this.actor.items.get(event.currentTarget.dataset.itemId)
    if (!item) return

    const value = item.system.hp.value + change
    const max = item.system.hp.max

    item.update({
      system: {
        hp: {
          value: clamp(value, max),
        },
      },
    })
  }

  _deleteItem(event) {
    event.preventDefault()
    const dataset = event.currentTarget.dataset
    let itemId = dataset.itemId
    this.actor.deleteEmbeddedDocuments('Item', [itemId])
  }

  /**
   * Add a Trait
   * @param {Event} event
   */
  _onTraitCreate(event) {
    const newTrait = $(event.currentTarget.closest('.traits'))
      .find('.trait-name')[0]
      .value.trim()

    if (event.type === 'keydown') {
      // Trigger the action on enter or comma
      if (event.keyCode === 13 || event.keyCode === 188)
        addTrait(this.actor, newTrait)
    } else {
      // Fallback for other events calling this method
      addTrait(this.actor, newTrait)
    }
  }

  /**
   * Remove a Trait from the list
   * @param {Event} event
   */
  _onTraitDelete(event) {
    event.preventDefault()
    const traitToRemove = event.currentTarget.dataset.trait
    removeTrait(this.actor, traitToRemove)
  }

  /**
   * Add an empty Salvage entry
   * @param {Event} event
   */
  async _addSalvage(event) {
    event.preventDefault()
    const itemType = 'salvage'
    const defaultData = {
      techLevel: 'T1',
    }

    const itemData = {
      name: game.i18n.localize('salvage-union.sheets.new-salvage'),
      type: itemType,
      data: {
        description: game.i18n.localize(
          'salvage-union.sheets.new-salvage-description',
        ),
        ...defaultData,
      },
    }

    const docs = await this.actor.createEmbeddedDocuments('Item', [itemData])

    docs.forEach((salvage) => salvage.sheet.render(true))
  }

  async _rollProfileField(event) {
    event.preventDefault()
    const fieldName = event.currentTarget.dataset.field
    let result = ''

    switch (fieldName) {
      case 'motto':
        result = await this._rollTable('TnCUB0IpTOeKTcUD')
        break
      case 'keepsake':
        result = await this._rollTable('oNmW8N3ZZRefBEQB')
        break
      case 'background':
        result = await this._rollTable('qLjj3SFXVKK2FAVg')
        break
      case 'quirk':
        result = await this._rollTable('yzNQCYbXgsZV8Fdi')
        break
      case 'appearance':
        result = await this._rollTable('HHDgxAYMKLysRS9k')
        break
      default:
        break
    }

    this.actor.update({
      system: {
        [fieldName]: result,
      },
    })
  }

  async _rollTable(tableId) {
    const table = await fromUuid(`Compendium.salvage-union.tables.${tableId}`)
    const result = await table.draw({ displayChat: false })

    return result?.results[0]?.text
  }
}
