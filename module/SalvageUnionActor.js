import * as Helpers from './helpers.js'

export default class SalvageUnionActor extends Actor {
  _preCreate(data, _options, _userId) {
    const img = CONFIG.SALVAGE.defaultTokens[data.type]
    this.updateSource({ img: img })
  }

  prepareData() {
    super.prepareData()

    this.system.inventory = {
      capacity: 0,
      used: 0,
      items: [],
    }

    switch (this.type) {
      case 'pilot':
        this._preparePilotData()
        break

      case 'mech':
        this._prepareMechData()
        break

      case 'union-crawler':
        this._prepareCrawlerData()
        break

      case 'npc':
        this._prepareNPCData()
        break

      case 'npc-mech':
        this._prepareNPCMechData()
        break

      default:
        break
    }
  }

  _preparePilotData() {
    // Inventory
    this.system.inventory.capacity = this.system.inventorySlots

    // Abilities
    this.system.abilities = Helpers.filter_items(this.items, 'ability')
    this.system.abilities.forEach((item) => {
      if (item.system.inventorySlot) {
        this.system.inventory.items.push(item.name)
        this.system.inventory.used += 1
      }
    })

    // Equipment
    this.system.equipment = Helpers.filter_items(this.items, 'equipment')
    this.system.equipment.forEach((item) => {
      if (item.system.inventorySlot) {
        this.system.inventory.items.push({ name: item.name, size: 1 })
        this.system.inventory.used += 1
      }
    })

    // Salvage
    this._prepareSalvage(2)
  }

  _prepareMechData() {
    // Chassis
    const chassis = Helpers.filter_items(this.items, 'chassis')[0]
    if (chassis) {
      this.system.inventory.capacity += chassis.system.cargo
      this.system.moduleSlots = chassis.system.moduleSlots
      this.system.systemSlots = chassis.system.systemSlots
      this.system.heatMax = chassis.system.heat
      this.system.chassisSize = chassis.system.size
      this.system.sp.max = chassis.system.sp
    }
    this.system.chassis = chassis

    // Modules
    this.system.moduleSlotsUsed = 0
    this.system.modules = Helpers.filter_items(this.items, 'module')
    this.system.modules.forEach((item) => {
      this.system.moduleSlotsUsed += item.system.slots
      this.system.inventory.capacity += item.system.cargo
    })

    // Systems
    this.system.systemSlotsUsed = 0
    this.system.systems = Helpers.filter_items(this.items, 'system')
    this.system.systems.forEach((item) => {
      this.system.systemSlotsUsed += item.system.slots
      this.system.inventory.capacity += item.system.cargo
    })

    // Salvage
    this._prepareSalvage()
  }

  _prepareCrawlerData() {
    this.system.bays = Helpers.filter_items(this.items, 'crawler-bay')
    this.system.npcs = Helpers.filter_items(this.items, 'crawler-npc')
  }

  _prepareNPCData() {
    // Equipment
    this.system.equipment = Helpers.filter_items(this.items, 'equipment')
    // Abilities
    this.system.abilities = Helpers.filter_items(this.items, 'npc-ability')
  }

  _prepareNPCMechData() {
    // Abilities
    this._prepareMechData()

    // Modules
    this.system.modules = Helpers.filter_items(this.items, 'module')

    // Systems
    this.system.systems = Helpers.filter_items(this.items, 'system')
  }

  _prepareSalvage(salvageSize = 1) {
    this.system.salvage = Helpers.filter_items(this.items, 'salvage')
    this.system.salvage.forEach((item) => {
      this.system.inventory.items.push({ name: item.name, size: salvageSize })
      this.system.inventory.used += salvageSize
    })
  }

  _onCreateEmbeddedDocuments(embeddedName, documents, result, options, userId) {
    super._onCreateEmbeddedDocuments(
      embeddedName,
      documents,
      result,
      options,
      userId,
    )
    this.updateMaximums()
  }

  _onUpdateEmbeddedDocuments(embeddedName, documents, result, options, userId) {
    super._onUpdateEmbeddedDocuments(
      embeddedName,
      documents,
      result,
      options,
      userId,
    )
    this.updateMaximums()
  }

  _onDeleteEmbeddedDocuments(embeddedName, documents, result, options, userId) {
    super._onDeleteEmbeddedDocuments(
      embeddedName,
      documents,
      result,
      options,
      userId,
    )
    this.updateMaximums()
  }

  /**
   * Update the Maximum values for this Actor's stats
   */
  async updateMaximums() {
    if (this.type == 'mech') {
      let maxSp = 0,
        maxEp = 0,
        maxHeat = 0

      const chassis = this.items.find((item) => {
        return item.type == 'chassis'
      })
      if (chassis) {
        const chassisData = chassis.system

        maxSp = chassisData.sp
        maxEp = chassisData.ep
        maxHeat = chassisData.heat
      }

      this.update({
        data: {
          sp: { max: maxSp },
          'energy-points': { max: maxEp },
          heat: { max: maxHeat },
        },
      })
    }
  }
}
