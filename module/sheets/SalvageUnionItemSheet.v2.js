import { SALVAGE } from '../config.js'
import * as SheetHelpers from './sheet_helpers.js'
import { enrich } from '../helpers.js'

const { ItemSheetV2 } = foundry.applications.sheets
const { HandlebarsApplicationMixin } = foundry.applications.api
const { ContextMenu } = foundry.applications.ux

export default class SalvageUnionItemSheetV2 extends HandlebarsApplicationMixin(ItemSheetV2) {
  static PARTS = {
    header: {
      template: `${SALVAGE.rootPath}/templates/sheets/items/v2/header.hbs`,
    },
    main: {
      template: `${SALVAGE.rootPath}/templates/sheets/items/v2/body.hbs`,
      scrollable: [''],
    },
  }

  static DEFAULT_OPTIONS = {
    classes: ['salvage-union', 'sheet', 'actor-sheet'],
    position: {
      width: 500,
      height: 750,
    },
    window: {
      resizable: true,
    },
    tag: 'form',
    form: {
      handler: SalvageUnionItemSheetV2.#onSubmitForm,
      submitOnChange: true,
      closeOnSubmit: false,
    },
    actions: {
      editImage: this.#editImage,
    },
  }

  static async #onSubmitForm(event, _form, formData) {
    event.preventDefault()
    this.document.update(formData.object)
  }

  async _prepareContext(options) {
    const {
      type,
      name,
      img,
      system,
      hasAction,
      hasCost,
      hasDamage,
      hasRange,
      hasTable,
      hasTechLevel,
      hasUses,
      permittedOwners,
      isSalvage,
      isAbility,
    } = this.document

    const context = {
      ...(await super._prepareContext(options)),
      system,
      config: SALVAGE,
      source: this.document._source.system,
      type,
      name,
      img,
      isOwner: this.document.isOwner,
      isGM: game.user.isGM,
      hasAction,
      hasCost,
      hasDamage,
      hasRange,
      hasTable,
      hasTechLevel,
      hasUses,
      permittedOwners,
      isSalvage,
      isAbility,
    }

    context.system.enrichedDescription = await enrich(context.system.description)

    return context
  }

  // #region Actions
  static async #editImage(event, target) {
    if (!this.document.isOwner) return
    SheetHelpers.editImage(event, target, this.document)
  }
  // #endregion
}
