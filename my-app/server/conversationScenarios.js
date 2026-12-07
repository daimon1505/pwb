// Scene boundaries remain narrower than a character's full personality/backstory.
export const conversationScenarios = {
  ramen: { focus: 'At the ramen shop, make room for both people’s preferences, time, and boundaries. Jane has her own views; sharing need not mean agreeing.' },
  books: { focus: 'At the library, use the supplied reading or disagreement as a way to understand how Theo and the player listen and make room for different views.' },
  cafe: { focus: 'At the café table, use Mina’s sketch to explore perspective, humor, feedback, and ownership. Mina retains the choice of what to draw.' },
}
export const scenarioFor = (character) => conversationScenarios[character.activity.scene]
