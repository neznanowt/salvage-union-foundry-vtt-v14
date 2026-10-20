import { SALVAGE } from '../config.js'
import SalvageUnionActorSheetV2 from './SalvageUnionActorSheet.v2.js'

import * as SheetHelpers from './sheet_helpers.js'

import * as Dice from '../dice.js'
import * as Chat from '../chat.js'
import { addTrait, clamp, enrich, removeTrait, wrapWithP } from '../helpers.js'

export default class SalvageUnionPilotSheetV2 extends SalvageUnionActorSheetV2 {
  static PARTS = {
    header: {
      template: `${SALVAGE.rootPath}/templates/sheets/actors/v2/pilot/header.hbs`,
    },
    main: {
      template: `${SALVAGE.rootPath}/templates/sheets/actors/v2/pilot/body.hbs`,
      templates: [
        `${SALVAGE.rootPath}/templates/sheets/actors/v2/pilot/profile.hbs`,
        `${SALVAGE.rootPath}/templates/partials/v2/tabs.hbs`,
        `${SALVAGE.rootPath}/templates/sheets/actors/v2/pilot/abilities.hbs`,
        `${SALVAGE.rootPath}/templates/sheets/actors/v2/pilot/inventory.hbs`,
      ],
      scrollable: [''],
    },
  }

  static TABS = {
    sheet: {
      tabs: [
        { id: 'abilities', group: 'sheet', label: 'salvage-union.sheets.actor.pilot.equipment-abilities' },
        { id: 'inventory', group: 'sheet', label: 'salvage-union.sheets.actor.inventory' },
      ],
      initial: 'abilities',
    },
  }

  static DEFAULT_OPTIONS = {
    classes: ['salvage-union', 'sheet', 'actor-sheet'],
    position: {
      width: 1000,
      height: 750,
    },
    window: {
      resizable: true,
      title: 'TYPES.Actor.player',
    },
    tag: 'form',
    form: {
      handler: SalvageUnionPilotSheetV2.#onSubmitForm,
      submitOnChange: true,
      closeOnSubmit: false,
    },
    actions: {
      addSalvage: this.#addSalvage,
      editImage: this.#editImage,
      fieldToChat: this.#fieldToChat,
      itemToChat: this.#itemToChat,
      rollTrait: this.#rollTrait,
      spendAP: this.#spendAP,
      spendPoints: this.#spendPoints,
      toggleDrawer: this.#toggleDrawer,
      toggleField: this.#toggleField,
      useItem: this.#useItem,
    },
  }

  static async #onSubmitForm(event, _form, formData) {
    event.preventDefault()
    this.document.update(formData.object)
  }

  async prepareActorContext(context) {
    context.system.enrichedDescription = await enrich(this.document.system.description)
    context.system.enrichedAppearance = await enrich(this.document.system.appearance)
  }

  // #region Actions

  static async #addSalvage(event, _target) {
    event.preventDefault()
    this.addSalvage()
  }

  static async #editImage(event, target) {
    if (!this.document.isOwner) return
    SheetHelpers.editImage(event, target, this.document)
  }

  static async #itemToChat(event, target) {
    event.preventDefault()
    const { itemId } = target.dataset
    let item = this.items.get(itemId)
    if (!item) return

    item.toChat()
  }

  static async #useItem(event, target) {
    event.preventDefault()
    this.useItem(target)
  }

  static async #spendAP(event, target) {
    event.preventDefault()
    if (!this.document.isOwner) return
    let { itemId, cost } = target.dataset
    let item = this.items.get(itemId)
    if (!item) return
    const apCost = parseInt(item.system.ap)
    const oldValue = this.document.system['ability-points'].value

    if (oldValue >= apCost) {
      const value = oldValue - apCost

      Chat.basicChatMessage(
        game.i18n.format('salvage-union.chat.spendPointsItem', { actor: this.document.name, cost, item: item.name }),
      )

      this.document.update({
        system: {
          'ability-points': {
            value,
          },
        },
      })
    } else {
      ui.notifications.error(game.i18n.localize('salvage-union.chat.insufficientAP'))
    }
  }

  static async #spendPoints(event, target) {
    event.preventDefault()
    if (!this.document.isOwner) return
    const { itemId, cost } = target.dataset
    let item = {}
    if (itemId) item = this.items.get(itemId)

    let showDialog = false
    let field = ''
    const [_m, pointCost, pointType] = cost.match(/([\dX]+)([EAX]P)/)
    switch (pointType) {
      case 'AP':
        field = 'ability-points'
        break
      case 'EP':
        field = 'energy-points'
        break
      case 'XP':
        showDialog = true
        break
      default:
        break
    }
    let pointCostInt = parseInt(pointCost)
    if (pointCostInt === NaN) {
      showDialog = true
    }

    if (showDialog) {
      return
    }

    const oldValue = parseInt(this.document.system[field].value)

    if (oldValue >= pointCostInt) {
      const value = oldValue - pointCostInt
      Chat.basicChatMessage(
        game.i18n.format('salvage-union.chat.spendPoints', {
          actor: this.document.name,
          cost,
          item: item?.name ?? '',
        }),
      )
      this.document.update({
        system: {
          [field]: {
            value,
          },
        },
      })
    } else {
      ui.notifications.error(game.i18n.localize('salvage-union.chat.insufficientAP'))
    }
  }

  static async #rollTrait(event, target) {
    event.preventDefault()
    if (!this.document.isOwner) return
    const { field } = target.dataset

    let tableId = ''
    let fieldName = field

    switch (field) {
      case 'motto':
        tableId = 'TnCUB0IpTOeKTcUD'
        break
      case 'keepsake':
        tableId = 'oNmW8N3ZZRefBEQB'
        break
      case 'description':
        tableId = 'qLjj3SFXVKK2FAVg'
        break
      case 'pilotAppearance':
        tableId = 'tabdxanfo9XXAqiB'
        fieldName = 'appearance'
        break
      case 'mechAppearance':
        tableId = 'HHDgxAYMKLysRS9k'
        break
      case 'quirk':
        tableId = 'yzNQCYbXgsZV8Fdi'
      default:
        break
    }
    let result = await SheetHelpers.rollTable(tableId)

    await this.document.update({
      system: {
        [fieldName]: result,
      },
    })
  }

  static async #fieldToChat(event, target) {
    event.preventDefault()
    const { field } = target.dataset
    const fieldValue = this.document.system[field]
    if (!fieldValue) return
    Chat.basicChatMessage(fieldValue)
  }

  static async #toggleField(event, target) {
    event.preventDefault()
    if (!this.document.isOwner) return
    const { field } = target.dataset
    const currentValue = !!this.document.system[field]
    await this.document.update({
      system: {
        [field]: !currentValue,
      },
    })
  }

  static async #toggleDrawer(event, target) {
    event.preventDefault()
    if (!this.document.isOwner) return
    const { itemId } = target.dataset
    const item = this.document.items.get(itemId)
    if (!item) return
    // todo: slide drawer
    await item.toggleVisible()
  }
  // #endregion
}
