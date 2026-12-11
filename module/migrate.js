/**
 * Run all migrations
 */
export const migrateWorld = async (version) => {
  console.log('salvage-union | Running migrations...')

  if (!version || foundry.utils.isNewerVersion('0.2.4', version))
    await migrateDocumentImages()
  await migrateRollMacros()
}

const migrateRollMacros = async () => {
  const macros = game.macros.filter((macro) => macro.type === 'script' && macro.command)
  if (!macros.length) return

  const compendiumMacros = await game.packs.get('salvage-union.macros').getDocuments()
  const replacements = new Map(
    compendiumMacros
      .filter((macro) => macro.getFlag('salvage-union', 'legacyCommand'))
      .map((macro) => [macro.getFlag('salvage-union', 'legacyCommand'), macro.command]),
  )
  const updates = []
  for (const macro of macros) {
    const original = macro.command.trim().replace(/\r\n/g, '\n')
    const command = replacements.get(original)
    if (command) updates.push({ _id: macro.id, command })
  }
  if (updates.length) await Macro.updateDocuments(updates)
}

/**
 * Updates to document images
 * - v0.2.4: Change from .png to .webp
 */
const migrateDocumentImages = async () => {
  const pngRegex = /systems\/salvage-union\/.+\.png$/

  await migrateDocuments(game.items.filter((item) => pngRegex.test(item.img)))
  await migrateDocuments(game.actors.filter((actor) => pngRegex.test(actor.img)))

  for (const actor of game.actors) {
    await migrateDocuments(actor.items.filter((item) => pngRegex.test(item.img)))
  }

  for (const scene of game.scenes) {
    for (const token of scene.tokens) {
      if (pngRegex.test(token.texture?.src)) await migrateTokenImage(token)
    }
  }
}

/**
 * Update images for a list of documents
 * @param {[ActorDocument|ItemDocument]} documents The list of Documents to update
 */
const migrateDocuments = async (documents) => {
  for (const document of documents) {
    await migrateDocumentImage(document)
  }
}

/**
 * Update a single document's image
 * @param {ActorDocument|ItemDocument} document The document to update
 */
const migrateDocumentImage = async (document) => {
  console.log(
    `salvage-union | Updating img for ${document.documentName} ${document.type} ${document.id}`,
  )
  const newImg = document.img.replace(/\.png$/, '.webp')
  await document.update({
    img: newImg,
  })
}

/**
 * Update a Token's image
 * @param {TokenDocument} token
 */
const migrateTokenImage = async (token) => {
  console.log(
    `salvage-union | Updating Token for Actor ${token.actorId} in Scene ${token.parent.name}`,
  )
  const newImg = token.texture.src.replace(/\.png$/, '.webp')
  await token.update({
    texture: {
      src: newImg,
    },
  })
}
