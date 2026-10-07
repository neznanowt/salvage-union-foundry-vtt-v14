export const editImage = async (event, target, document) => {
  event.preventDefault()

  const field = target.dataset.field || 'img'
  const current = foundry.utils.getProperty(document, field)

  const fp = new foundry.applications.apps.FilePicker({
    type: 'image',
    current: current,
    callback: (path) => document.update({ [field]: path }),
  })

  fp.render(true)
}

export const useItem = async (itemId, document) => {
  const item = document.items.get(itemId)
  if (!item) return
  let value = Math.max(0, item.system.uses?.value - 1)

  item.update({
    system: {
      uses: {
        value,
      },
    },
  })
}

export const resetItemUses = async (itemId, document) => {
  const item = document.items.get(itemId)
  if (!item) return
  let value = parseInt(item.system.uses?.max)

  item.update({
    system: {
      uses: {
        value,
      },
    },
  })
}

export const rollTable = async (tableId) => {
  const table = await fromUuid(`Compendium.salvage-union.tables.${tableId}`)
  const draw = await table.draw({ displayChat: false })

  const result = draw?.results[0]

  return result?.name || result?.description
}
