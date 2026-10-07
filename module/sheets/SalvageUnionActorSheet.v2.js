import { SALVAGE } from '../config.js'
import * as ActorHelpers from './sheet_helpers.js'
import * as Dice from '../dice.js'
import { fieldToChat, basicChatMessage } from '../chat.js'
import { addTrait, clamp, enrich, removeTrait, wrapWithP } from '../helpers.js'

const { ActorSheetV2 } = foundry.applications.sheets
const { HandlebarsApplicationMixin } = foundry.applications.api
const { ContextMenu } = foundry.applications.ux

export default class SalvageUnionActorSheetV2 extends HandlebarsApplicationMixin(ActorSheetV2) {
  async _prepareContext(options) {
    const secrets = this.actor.isOwner
    const { type, name, img, system, inventoryExceeded } = this.document
    const context = {
      ...(await super._prepareContext(options)),
      system,
      config: SALVAGE,
      source: this.document._source.system,
      type,
      name,
      img,
      inventoryExceeded,
      isOwner: this.document.isOwner,
      isGM: game.user.isGM,
    }

    if (context.system.inventory.items)
      for (const item of context.system.inventory.items) {
        item.enrichedDescription = await enrich(item.description, secrets)
      }

    await this.prepareActorContext(context)

    return context
  }

  async prepareActorContext(_context) {
    ui.notifications.warn('Not implemented')
  }

  async _onRender(context, options) {
    await super._onRender(context, options)

    if (this.isEditable) {
      $(this.element).on('contextmenu', '[data-action="useItem"]', (event) => {
        const { itemId } = event.currentTarget.dataset
        const item = this.document.items.get(itemId)
        if (!item) return
        item.resetUses()
      })

      const isOwner = this.document.isOwner

      new ContextMenu(
        this.element,
        '.itemContextMenu',
        [
          {
            label: 'salvage-union.common.edit',
            icon: 'fas fa-edit color-class',
            onClick: (event, target) => {
              event.preventDefault()
              const { itemId } = target.dataset
              const item = this.document.items.get(itemId)
              item?.sheet?.render({ force: true })
            },
            visible: isOwner,
          },
          {
            label: 'salvage-union.common.delete',
            icon: 'fas fa-trash color-class',
            onClick: (event, target) => {
              event.preventDefault()
              const { itemId } = target.dataset
              this.document.deleteEmbeddedDocuments('Item', [itemId])
            },
            visble: isOwner,
          },
        ],
        { jQuery: false },
      )
    }
  }

  get items() {
    return this.document.items
  }

  useItem(target) {
    if (!this.document.isOwner) return
    const { itemId } = target.dataset
    const item = this.document.items.get(itemId)
    if (!item) return
    item.use()
  }

  async addSalvage() {
    const itemType = 'salvage'
    const defaultData = {
      techLevel: 'T1',
    }

    const itemData = {
      name: game.i18n.localize('salvage-union.sheets.new-salvage'),
      type: itemType,
      data: {
        description: game.i18n.localize('salvage-union.sheets.new-salvage-description'),
        ...defaultData,
      },
    }

    const docs = await this.actor.createEmbeddedDocuments('Item', [itemData])

    docs.forEach((salvage) => salvage.sheet.render(true))
  }
}
