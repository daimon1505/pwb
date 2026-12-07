import { dailyWeatherDetails, WEATHER_THRESHOLDS } from './weatherSimulation.js'
import './WeatherReadout.css'

const percent = (value) => `${Math.round(value * 100)}%`
const rollPercent = (value) => `${(value * 100).toFixed(2)}%`
const symbols = { clear: '☀', rain: '☂', snow: '❄', wind: '〰', fog: '☁' }

export default function WeatherReadout({ settings, season, day, condition }) {
  const winter = season.id === 'winter'
  const precipitation = winter ? 'Snow' : 'Rain'
  const precipitationOn = winter ? settings.snow && settings.snowfall > 0 : settings.rain && settings.rainfall > 0
  const intensity = winter ? settings.snowfall : settings.rainfall
  const forecast = settings.automatic ? dailyWeatherDetails(day, season.id) : null
  return <details className="weather-readout" aria-label="Weather generation details">
    <summary>
      <span className="weather-readout-icon" aria-hidden="true">{symbols[condition]}</span>
      <span className="weather-readout-summary"><span className="weather-readout-kicker">{settings.automatic ? 'DAILY FORECAST' : 'MANUAL WEATHER'}</span><strong>{condition} · {settings.temperature}°C</strong><small>{precipitation} {precipitationOn ? percent(intensity) : 'off'} · Wind {settings.wind ? percent(settings.windStrength) : 'off'}</small></span>
      <span className="weather-readout-expand">How generated <span aria-hidden="true">⌄</span></span>
    </summary>
    <div className="weather-readout-content">
      <h2>Weather parameters</h2>
      <dl><div><dt>{precipitation}</dt><dd>{precipitationOn ? `${percent(intensity)} intensity` : `Off · ${percent(intensity)} setting`}</dd></div><div><dt>Wind</dt><dd>{settings.wind ? `${percent(settings.windStrength)} · ${settings.direction}°` : `Off · ${percent(settings.windStrength)} setting`}</dd></div><div><dt>Temperature</dt><dd>{settings.temperature}°C</dd></div><div><dt>Humidity</dt><dd>{percent(settings.humidity)}</dd></div></dl>
      {forecast ? <><h2>How today was generated</h2><ol><li>Day {day + 1} and {season.name} create a repeatable seed.</li><li>{precipitation} draw {rollPercent(forecast.rolls.precipitation)} vs {percent(WEATHER_THRESHOLDS.precipitation)} threshold: {precipitationOn ? 'on' : 'off'}.</li><li>Wind draw {rollPercent(forecast.rolls.wind)} vs {percent(WEATHER_THRESHOLDS.wind)} threshold: {settings.wind ? 'on' : 'off'}.</li>{forecast.rolls.fog !== null && <li>Fog draw {rollPercent(forecast.rolls.fog)} vs {percent(WEATHER_THRESHOLDS.fog)} threshold: {settings.fog ? 'on' : 'off'}.</li>}<li>The same seed selects intensity, temperature, direction, and humidity.</li></ol><p>Each draw is compared with its threshold; it is not a live chance of rain.</p></> : <p>Manual mode: these values come from the weather controls. Re-enable automatic weather to generate a daily forecast.</p>}
      <p className="weather-readout-story">Rain or snow can shape a later in-person visit. Your choices affect the relationship.</p>
    </div>
  </details>
}
