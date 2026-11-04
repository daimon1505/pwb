export const MAX_REPLY = 400
export const MAX_LINE = 180
export const MAX_WORDS = 30
export const MAX_SUGGESTION = 60
// Accept previously displayed lines when a live preview updates mid-conversation.
export const MAX_CONTEXT_LINE = 500
export const MAX_MEMORY = 1200
export const MAX_CONVERSATION_LINES = 10
export const CONTEXT_LINES = MAX_CONVERSATION_LINES
export const HISTORY_LINES = MAX_CONVERSATION_LINES

export const dialogueSchema = {
  type: 'object', additionalProperties: false,
  properties: {
    line: { type: 'string', minLength: 1, maxLength: MAX_LINE },
    suggestions: { type: 'array', minItems: 0, maxItems: 2, items: { type: 'string', minLength: 1, maxLength: MAX_SUGGESTION } },
    memory: { type: 'string', minLength: 1, maxLength: MAX_MEMORY },
    acceptsDate: { type: 'boolean' },
  },
  required: ['line', 'suggestions', 'memory', 'acceptsDate'],
}

export function validDialogue(value) {
  const string = (item, max) => typeof item === 'string' && item.trim().length > 0 && item.length <= max
  return value && string(value.line, MAX_LINE) && value.line.trim().split(/\s+/u).length <= MAX_WORDS && string(value.memory, MAX_MEMORY)
    && typeof value.acceptsDate === 'boolean' && Array.isArray(value.suggestions)
    && value.suggestions.length <= 2 && value.suggestions.every((item) => string(item, MAX_SUGGESTION))
}
