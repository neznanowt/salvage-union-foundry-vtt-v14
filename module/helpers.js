/**
 * Filter a collection of Items by type, and optionally sort them
 * @param {Array} collection The list of Items
 * @param {String} type The Type of item we're looking for
 * @param {Boolean} [sort] Whether the collection should be sorted (default false)
 * @returns The filtered, sorted list
 */
export const filterItems = (collection, type, sort = false) => {
  let items = collection.filter((element) => element.type === type)

  if (sort) {
    return items.sort((a, b) => (a.name < b.name ? -1 : 1))
  }

  return items.sort((a, b) => (a.sort < b.sort ? -1 : 1))
}

/**
 * Restrict a value to within a range
 * @param {Number} value The value to restrict
 * @param {Number} min The minimum acceptable value
 * @param {Number} max The maximum acceptable value
 * @returns The clamped value
 */
export const clamp = (value, max, min = 0) =>
  Math.min(max, Math.max(min, value))

/**
 * Add a Trait to a document's system object
 * @param {Document} document The Foundry Document to be updated
 * @param {String} trait The new Trait value
 */
export const addTrait = (document, trait) => {
  if (!trait) return

  const traits = document.system.traits || []
  splitTraits(trait).map((t) => traits.push(t.trim()))

  document.update({
    system: {
      traits: traits
        .filter(onlyUnique)
        .sort((a, b) =>
          a.toLocaleLowerCase() > b.toLocaleLowerCase() ? 1 : -1,
        ),
    },
  })
}

const splitTraits = (traits) =>
  traits
    .split('//')
    .flatMap((trait) => trait.split(','))
    .filter((trait) => trait !== '')

const onlyUnique = (value, index, array) => array.indexOf(value) === index

export const removeTrait = (document, trait) => {
  const traits = document.system.traits
  traits.splice(traits.indexOf(trait), 1)
  document.update({
    system: {
      traits: traits,
    },
  })
}

export const enrichCost = async (match, _opt) => {
  const cost = match[1]
  const container = document.createElement('span')
  container.innerHTML = `<span class="item-cost">${cost}</span>`
  return container
}

export const enrichInlineItem = async (match, _opt) => {
  const uuid = match[1]
  const item = await fromUuid(uuid)
  const itemName = match[2] ?? item.name

  const glue = ' // '
  const container = document.createElement('span')
  let html = ''

  html += `@UUID[${uuid}]{${itemName}}`

  if (item) {
    if (['module', 'system', 'equipment', 'chassis'].includes(item.type)) {
      html += `<strong class="tech-tier mini margin-x" data-tooltip="${game.i18n.localize(
        'salvage-union.salvage.tech-level',
      )}">
        ${item.system.techLevel}
      </strong>`
    }

    if (['module', 'system'].includes(item.type)) {
      html += `<strong><span data-tooltip="${game.i18n.localize(
        'salvage-union.sheets.items.slots',
      )}">
        Δ${item.system.slots}
      </span> | <span data-tooltip="${game.i18n.localize(
        'salvage-union.sheets.items.salvage-value',
      )}">
        ¤${item.system.salvageValue}
      </span></strong>`
    }

    html += '<br />'

    if (item.type !== 'chassis') {
      if (item.system.ep) {
        html += ` <span class="item-cost" data-tooltip="${game.i18n.localize(
          'salvage-union.sheets.items.ep',
        )}">${item.system.ep}EP</span>`
      }
      if (item.system.ap) {
        html += ` <span class="item-cost" data-tooltip="${game.i18n.localize(
          'salvage-union.sheets.items.ap',
        )}">${item.system.ap}AP</span>`
      }
    }

    if (item.system.combinedTraits.length > 0) {
      const traits = item.system.combinedTraits.join(glue)
      html += ` ${traits}`
    }

    if (item.type === 'chassis') {
      const system = item.system
      const attributes = [
        `${system.sp} ${game.i18n.localize(
          'salvage-union.sheets.actor.mech.structure',
        )}`,
        `${system.ep} ${game.i18n.localize(
          'salvage-union.sheets.actor.mech.energy-pts',
        )}`,
        `${system.heat} ${game.i18n.localize(
          'salvage-union.sheets.actor.mech.heat-cap',
        )}`,
        `${system.systemSlots} ${game.i18n.localize(
          'salvage-union.sheets.actor.mech.system-slots',
        )}`,
        `${system.moduleSlots} ${game.i18n.localize(
          'salvage-union.sheets.actor.mech.module-slots',
        )}`,
        `${system.cargo} ${game.i18n.localize(
          'salvage-union.sheets.items.chassis.cargo-cap',
        )}`,
      ].join(glue)
      html += ` ${attributes}`
    }
  }
  container.innerHTML = await TextEditor.enrichHTML(html, { async: true })
  return container
}

/**
 * Enrich a DisplayTable link to show the contents
 * @param {string} match The matching UUID and display name
 * @param {Object} opt Addiitonal options (unused)
 * @returns The enriched table data
 */
export const enrichDisplayTable = async (match, asc = false) => {
  const uuid = match[1]
  const table = await fromUuid(uuid)
  const tableName = match[2] ?? table.name

  const a = document.createElement('div')
  if (table) {
    a.classList.add('display-table')
    let html = displayTable(table, tableName, asc)
    a.innerHTML = await TextEditor.enrichHTML(html, { async: true })
  } else {
    a.dataset.tableId = uuid
    if (match[2]) a.dataset.tableName = match[2]
    a.classList.add('content-link')
    a.classList.add('broken')
    a.innerHTML = `<i class="fas fa-unlink"></i> ${tableName}`
  }
  return a
}

const displayTable = (table, tableName, asc = false) => {
  if (!table) return ''

  const results = table.results.contents.sort((a, b) =>
    asc ? (a.range[0] < b.range[1] ? -1 : 1) : a.range[0] < b.range[1] ? 1 : -1,
  )

  let html = `
    <h3>${tableName}</h3>
    <p class="center">
      ${tableRollButton(table)}
    </p>
    <table class="table-results">
  `

  results.forEach((result) => {
    html += `
      <tr>
        <td>
          <strong>${displayRange(result.range)}</strong>
        </td>
        <td>
          ${result.text}
        </td>
      </tr>
    `
  })

  html += `
    </table>
  `
  return html
}

const displayRange = (range) => {
  if (range[0] === range[1]) return range[0]
  return '' + range[0] + '-' + range[1]
}

const tableRollButton = (table) => {
  return `
    <a class="inverted table-roll" data-table-id="${table.uuid}">
      <strong class="all-caps">${game.i18n.localize(
        'salvage-union.common.roll',
      )}</strong>
    </a>
  `
}

/**
 * Enrich a HTML block
 * @param {String} html The HTML to be enriched
 * @param {Boolean} secrets Whether to render secret blocks
 * @returns
 */
export const enrich = async (html, secrets = false) => {
  if (html) {
    return await TextEditor.enrichHTML(html, {
      secrets: secrets,
      async: true,
    })
  } else {
    return html
  }
}
