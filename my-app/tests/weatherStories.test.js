import test from 'node:test'
import assert from 'node:assert/strict'
import { dailyWeatherDetails, generateDailyWeather, weatherCondition, WEATHER_THRESHOLDS } from '../src/weatherSimulation.js'
import { characters } from '../src/characters/roster.js'
import { buildDialogueTree } from '../src/characters/dialogueTree.js'
import { emptyRelationship, initialSocialState, relationshipFor, requestIdFor, socialReducer } from '../src/characters/relationships.js'
import { generateDialogue, validateRequest } from '../server/dialogue.js'

test('daily forecasts are reproducible, varied and suitable for their season', () => {
  for (const season of ['spring', 'summer', 'autumn', 'winter']) {
    const forecasts = Array.from({ length: 20 }, (_, day) => generateDailyWeather(day, season))
    assert.deepEqual(forecasts[3], generateDailyWeather(3, season))
    assert.ok(new Set(forecasts.map((weather) => weatherCondition(weather, season))).size > 1)
    assert.ok(forecasts.every((weather) => season === 'winter' ? !weather.rain : !weather.snow && !weather.fog))
    assert.ok(forecasts.every((weather) => weather.rainfall >= 0 && weather.rainfall <= 1 && weather.snowfall >= 0 && weather.snowfall <= 1 && weather.windStrength >= 0 && weather.windStrength <= 1 && weather.direction >= 0 && weather.direction <= 360))
  }
  assert.equal(weatherCondition({ rain: true, rainfall: 0, wind: false }, 'spring'), 'clear')
})

test('displayed daily draws match the generated weather decisions', () => {
  for (const season of ['spring', 'summer', 'autumn', 'winter']) for (let day = 0; day < 30; day++) {
    const forecast = dailyWeatherDetails(day, season)
    assert.deepEqual(forecast.settings, generateDailyWeather(day, season))
    assert.equal(forecast.key, `${day}:${season}`)
    assert.equal(forecast.settings.rain || forecast.settings.snow, forecast.rolls.precipitation < WEATHER_THRESHOLDS.precipitation)
    assert.equal(forecast.settings.wind, forecast.rolls.wind < WEATHER_THRESHOLDS.wind)
    assert.equal(forecast.settings.fog, forecast.rolls.fog !== null && forecast.rolls.fog < WEATHER_THRESHOLDS.fog)
    assert.equal(forecast.rolls.fog !== null, season === 'winter' && !forecast.settings.snow)
  }
})

test('weather scenes preserve the first meeting, repair arc, and texts', () => {
  for (const person of characters) {
    assert.doesNotMatch(buildDialogueTree(person, { ...emptyRelationship, weather: 'rain' }, 0).goal.id, /weather/)
    assert.doesNotMatch(buildDialogueTree(person, { ...emptyRelationship, visits: 1, friendship: 10, lastApproach: 'strained', weather: 'rain' }, 1).goal.id, /weather/)
    assert.match(buildDialogueTree(person, { ...emptyRelationship, visits: 1, friendship: 10, channel: 'text', weather: 'rain' }, 1).goal.id, /^text-/)
  }
})

test('every rainy and snowy weather branch completes with matching server choices, effects, and actual memory', async () => {
  let id = 0
  for (const person of characters) for (const weather of ['rain', 'snow']) {
    const season = weather === 'rain' ? 'spring' : 'winter'
    const bond = { ...emptyRelationship, visits: 1, friendship: 10, trust: 1, lastApproach: 'open' }
    const tree = buildDialogueTree(person, { ...bond, weather }, 2)
    assert.match(tree.goal.id, new RegExp(`weather-${weather}`))
    for (const leaf of tree.leaves) {
      let state = socialReducer(initialSocialState, { type: 'profile', name: 'River' })
      state = { ...state, relationships: { [person.id]: bond } }
      state = socialReducer(state, { type: 'start', id: `weather-${id++}`, characterId: person.id, day: 2, timeOfDay: 'Day', season, weather, view: 'neighborhood' })
      async function receive() {
        const encounter = state.encounter
        const input = validateRequest({ requestId: requestIdFor(encounter), characterId: person.id, playerName: 'River', intent: encounter.intent,
          context: { day: 2, season, timeOfDay: 'Day', weather: encounter.weather }, relationship: relationshipFor(state, person.id),
          transcript: encounter.transcript.map(({ role, text }) => ({ role, text })) })
        const result = await generateDialogue(input, { fetchImpl: () => assert.fail('Offline weather scenes require no AI') })
        state = socialReducer(state, { type: 'dialogue-success', requestId: requestIdFor(encounter), attempt: encounter.attempt, result })
      }
      await receive()
      assert.equal(state.encounter.transcript[0].text, tree.opening)
      for (const choice of leaf.decisions) { state = socialReducer(state, { type: 'reply', text: choice.text }); await receive() }
      const closing = leaf.closings.find((item) => item.available && item.intent === 'finish')
      state = socialReducer(state, { type: 'reply', text: closing.text })
      await receive()
      assert.equal(state.encounter.finished, true)
      assert.equal(state.encounter.transcript.length, 9)
      assert.deepEqual(relationshipFor(state, person.id).lastVisit.changes, leaf.projection.changes)
      assert.match(relationshipFor(state, person.id).memory, new RegExp(`The ${weather} shaped this visit`))
    }
  }
})
