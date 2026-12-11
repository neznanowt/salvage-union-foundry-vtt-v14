import { wrapWithP } from './helpers.js'

/**
 * Send a basic label/value to the chat log
 * @param {String} label The field label
 * @param {String} value The field value
 * @returns
 */
export const fieldToChat = async (label, value) => {
  basicChatMessage(`<h3>${label}</h3>${wrapWithP(value)}`)
}

export const basicChatMessage = async (html) => {
  const messageTemplate = 'systems/salvage-union/templates/chat/wrapper.hbs'
  const templateContext = { content: wrapWithP(html) }
  const chatData = {
    author: game.user.id,
    speaker: ChatMessage.getSpeaker(),
    content: await foundry.applications.handlebars.renderTemplate(messageTemplate, templateContext),
  }
  ChatMessage.create(chatData)
}

/**
 * Callbacks for rendering a message
 * @param {ChatMessage} _message Message object (unused)
 * @param {HTMLElement} html Message HTML body
 * @returns
 */
export const onRenderChatMessage = (_message, html) => {
  const content = html.querySelector('.message-content')
  if (!content || html.querySelector('.salvage-union')) return

  const wrapper = document.createElement('div')
  wrapper.classList.add('salvage-union')
  wrapper.append(...content.childNodes)
  content.append(wrapper)
}
