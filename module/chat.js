export const fieldToChat = async (label, text) => {
  const content = `<p><strong>${label}:</strong> ${text}`;
  const chatData = {
    user: game.user._id,
    speaker: ChatMessage.getSpeaker(),
    content: content
  };

  return ChatMessage.create(chatData);
}
