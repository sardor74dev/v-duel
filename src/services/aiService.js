const AI_API_URL = 'http://localhost:8787/api/chat'

export async function sendMessage(message, moves) {
  const response = await fetch(AI_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      message,
      moves: moves.map((move) => move.name),
    }),
  })

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new Error(data.error || 'Failed to get AI response')
  }

  return data.reply
}
