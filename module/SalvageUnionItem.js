import { SALVAGE } from './config.js'
import { enrich } from './helpers.js'

export default class SalvageUnionItem extends Item {
  static getDefaultArtwork(data) {
    return {
      img: CONFIG.SALVAGE.defaultTokens[data.type],
    }
  }

  get withUses() {
    return parseInt(this.system.uses?.max) > 0
  }
  get hasCost() {
    return CONFIG.SALVAGE.itemsWithCost.includes(this.type)
  }
  get hasTechLevel() {
    return CONFIG.SALVAGE.itemsWithTechLevel.includes(this.type)
  }
  get hasDamage() {
    return CONFIG.SALVAGE.itemsWithDamage.includes(this.type)
  }
  get hasRange() {
    return CONFIG.SALVAGE.itemsWithRange.includes(this.type)
  }
  get hasAction() {
    return CONFIG.SALVAGE.itemsWithAction.includes(this.type)
  }
  get hasTable() {
    return CONFIG.SALVAGE.itemsWithTable.includes(this.type)
  }
  get hasUses() {
    return CONFIG.SALVAGE.itemsWithUses.includes(this.type)
  }
  get permittedOwners() {
    return Object.keys(SALVAGE.permittedItems).filter((key) => SALVAGE.permittedItems[key].includes(this.type))
  }
  get isSalvage() {
    return this.type === 'salvage'
  }
  get isAbility() {
    return this.type === 'ability'
  }

  chatTemplate = 'systems/salvage-union/templates/chat/item.hbs'

  async prepareData() {
    await super.prepareData()

    this.system.enrichedDescription = await enrich(this.system.description)

    // Override traits
    // Order: Action, Range, Damage, ...Traits
    const traits = []

    if (this.system.action) {
      traits.push(game.i18n.localize(`salvage-union.sheets.items.action.${this.system.action}`))
    }

    if (this.system.range) {
      const range = game.i18n.localize(`salvage-union.sheets.items.range.${this.system.range}`)
      const rangeTrait = game.i18n.format('salvage-union.sheets.items.range.trait', { range: range })
      traits.push(rangeTrait)
    }

    if (this.system.damage) {
      traits.push(
        game.i18n.format('salvage-union.sheets.items.damage.trait', {
          damage: this.system.damage,
        }),
      )
    }

    // Include user-defined traits
    if (this.system.traits)
      traits.push(...this.system.traits.sort((a, b) => (a.toLocaleLowerCase() > b.toLocaleLowerCase() ? 1 : -1)))

    this.system.combinedTraits = traits

    if (this.system.ep == 0) {
      this.system.ep = null
    }

    if (this.system.ap == 0) {
      this.system.ap = null
    }

    if (this.system.table_id) {
      this.system.table = await fromUuid(this.system.table_id)

      if (this.system.table) {
        this.system.tableResults = this.system.table.results.contents.sort((a, b) => (a.range[0] < b.range[1] ? 1 : -1))
      }
    }

    this.system.inventorySlots ||= 0

    if (['ability', 'npc-ability'].includes(this.type)) this.system.status = CONFIG.SALVAGE.statusTypes.ACTIVE
  }

  /**
   * Look up an item's details and send it to the chat
   * @returns Promise
   */
  async toChat() {
    const chatData = {
      user: game.user._id,
      speaker: ChatMessage.getSpeaker(),
    }

    const owner_id = this.actor !== undefined ? this.actor.id : null

    const cardData = {
      item: this,
      activeStatus: CONFIG.SALVAGE.statusTypes.ACTIVE,
      owner: owner_id,
    }

    chatData.content = await renderTemplate(this.chatTemplate, cardData)
    return ChatMessage.create(chatData)
  }

  inlineAbilities() {
    const regex = /<h[\d]>{cost=(?<cost>[\dX]+[EAX]P)}\s*(?<name>.+)<\/h[\d]>/gm
    const matches = this.system.description.matchAll(regex)
    const abilities = []
    for (const match of matches) {
      abilities.push(match.groups)
    }
    return abilities
  }

  async use() {
    if (!this.withUses) return
    const value = Math.max(0, parseInt(this.system.uses.value) - 1)
    this.update({
      system: {
        uses: {
          value,
        },
      },
    })
  }

  async resetUses() {
    if (!this.withUses) return
    const max = parseInt(this.system.uses.max)
    this.update({
      system: {
        uses: {
          value: max,
        },
      },
    })
  }

  async toggleVisible() {
    const visibility = !!this.system.visible
    this.update({
      system: {
        visible: !visibility,
      },
    })
  }
}
