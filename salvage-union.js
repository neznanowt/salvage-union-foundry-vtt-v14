import { SALVAGE } from './module/config.js'
import SalvageUnionActor from './module/SalvageUnionActor.js'
import SalvageUnionItem from './module/SalvageUnionItem.js'
import SalvageUnionItemSheet from './module/sheets/SalvageUnionItemSheet.js'
import SalvageUnionChassisItemSheet from './module/sheets/SalvageUnionChassisItemSheet.js'
import SalvageUnionCrawlerBayItemSheet from './module/sheets/SalvageUnionCrawlerBayItemSheet.js'
import SalvageUnionActorSheet from './module/sheets/SalvageUnionActorSheet.js'
import SalvageUnionNPCActorSheet from './module/sheets/SalvageUnionNPCActorSheet.js'
import SalvageUnionJournalSheet from './module/sheets/SalvageUnionJournalSheet.js'
import {
  preloadHandlebarsTemplates,
  registerHandlebarsHelpers,
  registerSystemSettings,
  setupEnrichers,
} from './module/preload.js'
import * as Migrations from './module/migrate.js'
import * as Chat from './module/chat.js'
import { rollTable, heatRoll } from './module/dice.js'

const { DocumentSheetConfig } = foundry.applications.apps

Hooks.once('init', function () {
  console.log(
    'salvage-union | Initialising Salvage Union (Unofficial) system...',
  )
  // Register system settings
  registerSystemSettings()
  setupEnrichers()

  CONFIG.SALVAGE = SALVAGE
  CONFIG.Item.documentClass = SalvageUnionItem
  CONFIG.Item.typeIcons = {
    equipment: 'fas fa-screwdriver-wrench',
    ability: 'fas fa-person-running fa-flip-vertical',
    'npc-ability': 'fas fa-person-running fa-flip-vertical',
    chassis: 'fas fa-robot',
    system: 'fas fa-gear',
    module: 'fas fa-microchip',
    salvage: 'fas fa-gears',
    'crawler-bay': 'fas fa-pipe-valve',
  }

  CONFIG.Actor.documentClass = SalvageUnionActor
  CONFIG.Actor.typeIcons = {
    pilot: 'fas fa-user-headset',
    mech: 'fas fa-user-robot',
    'union-crawler': 'fa-solid fa-conveyor-belt-boxes',
    npc: 'fas fa-user',
    'npc-mech': 'fas fa-user-robot',
    'bio-titan': 'fas fa-spaghetti-monster-flying',
    vehicle: 'fas fa-truck-pickup',
  }

  if (game.settings.get('salvage-union', 'customStatuses')) {
    CONFIG.statusEffects.length = 0
    for (const effect of SALVAGE.statusEffects) {
      CONFIG.statusEffects[effect.id] = effect
    }
  }

  CONFIG.SALVAGE.crawlerUpgradeScrapRequired = game.settings.get(
    'salvage-union',
    'crawlerUpgradeScrapRequired',
  )

  game.salvage = {
    heatRoll: heatRoll,
  }

  // Item sheets
  DocumentSheetConfig.registerSheet(Item, 'salvage-union', SalvageUnionItemSheet, {
    makeDefault: true,
  })
  DocumentSheetConfig.registerSheet(
    Item, 'salvage-union', SalvageUnionChassisItemSheet, {
      makeDefault: true,
      types: ['chassis'],
    },
  )
  DocumentSheetConfig.registerSheet(
    Item, 'salvage-union', SalvageUnionCrawlerBayItemSheet, {
      makeDefault: true,
      types: ['crawler-bay'],
    },
  )

  // Actor sheets
  DocumentSheetConfig.registerSheet(Actor, 'salvage-union', SalvageUnionActorSheet, {
    makeDefault: true,
    types: ['pilot', 'mech', 'union-crawler', 'bio-titan'],
  })
  DocumentSheetConfig.registerSheet(Actor, 'salvage-union', SalvageUnionNPCActorSheet, {
    makeDefault: true,
    types: ['npc', 'npc-mech', 'vehicle'],
  })

  // Journal sheet
  DocumentSheetConfig.registerSheet(
    JournalEntry, 'salvage-union', SalvageUnionJournalSheet, { makeDefault: true },
  )

  // Preload templates
  preloadHandlebarsTemplates()

  // Handlebar helpers
  registerHandlebarsHelpers()

  document.addEventListener('click', (event) => {
    const button = event.target.closest?.('.display-table .table-roll[data-table-id]')
    if (!button) return
    event.preventDefault()
    rollTable(button.dataset.tableId)
  })
})

Hooks.once('ready', async () => {
  if (!game.user.isGM) return

  const currentVersion = game.settings.get(
    'salvage-union',
    'systemMigrationVersion',
  )
  const NEEDS_MIGRATION_VERSION = '1.3.1-beta.1'

  const needsMigration =
    !currentVersion ||
    foundry.utils.isNewerVersion(NEEDS_MIGRATION_VERSION, currentVersion)

  if (needsMigration) {
    await Migrations.migrateWorld(currentVersion)
    await game.settings.set(
      'salvage-union',
      'systemMigrationVersion',
      NEEDS_MIGRATION_VERSION,
    )
  }
})

Hooks.on('renderSettings', (_app, html) => {
  const url =
    'https://gitlab.com/pacosgrove1/salvage-union-foundry-vtt-unofficial/-/wikis/home'
  const label = game.i18n.localize('salvage-union.common.documentation')

  let helpButton = $(
    `<button id="salvage-union-help-btn" data-action="salvage-union-help">
      <i class="fas fa-gear"></i> ${label}
    </button>`,
  )
  html = $(html)
  html.find('button[data-action="support"]').before(helpButton)

  helpButton.on('click', (event) => {
    event.preventDefault()
    window.open(url, 'salvage-union-help', 'width=1032,height=720')
  })
})

Hooks.on('renderChatMessageHTML', Chat.onRenderChatMessage)

Hooks.once('diceSoNiceReady', (dice3d) => {
  const commonDice = {
    category: 'Salvage Union',
    foreground: '#FFFFFF',
    outline: '#000000',
    visibility: 'visible',
    font: 'Roboto Regular',
    fontScale: { d20: '0.75' },
    material: 'metal',
    texture: 'metal',
  }

  dice3d.addColorset(
    {
      ...commonDice,
      name: 'salvage-orange',
      description: 'Union Orange',
      background: '#f68a50',
      edge: '#f68a50',
    },
    'default',
  )

  dice3d.addColorset(
    {
      ...commonDice,
      name: 'salvage-blue',
      description: 'Corpo Blue',
      background: '#6bcef3',
      edge: '#6bcef3',
    },
    'default',
  )

  dice3d.addSystem(
    {
      id: 'salvage-union',
      name: 'Salvage Union',
    },
    'preferred',
  )

  dice3d.addDicePreset({
    type: 'd20',
    labels: [
      '1',
      '2',
      '3',
      '4',
      '5',
      '6',
      '7',
      '8',
      '9',
      '10',
      '11',
      '12',
      '13',
      '14',
      '15',
      '16',
      '17',
      '18',
      '19',
      'systems/salvage-union/images/d20.webp',
    ],
    bumpMaps: [
      ,
      ,
      ,
      ,
      ,
      ,
      ,
      ,
      ,
      ,
      ,
      ,
      ,
      ,
      ,
      ,
      ,
      ,
      ,
      'systems/salvage-union/images/d20-b.webp',
    ],
    system: 'salvage-union',
  })
})
