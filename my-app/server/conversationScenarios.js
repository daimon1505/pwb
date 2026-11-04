// Scene boundaries remain narrower than a character's full personality/backstory.
export const conversationScenarios = {
  ramen: { focus: 'Share this ramen meal while making room for different tastes, company, and boundaries. Jane has her own preferences; sharing need not mean agreeing.' },
  books: { focus: 'Discuss the supplied short fictional story at this library table. Theo and the player can feel differently about its details; develop their interpretations and conclude this reading moment.' },
  cafe: { focus: 'Respond to an unexpected line in Mina’s sketch at this café table. Let different artistic views inform the sketch while Mina retains ownership of it.' },
}
export const scenarioFor = (character) => conversationScenarios[character.activity.scene]
