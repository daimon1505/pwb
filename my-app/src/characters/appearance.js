export const skinTones = ['#f0c8a5', '#d8a282', '#b68162', '#8c5c46', '#5d3b30']
export const hairColors = ['#493833', '#79503a', '#c29963', '#27232e', '#b9aabf']
export const outfitColors = ['#a894bd', '#ba718d', '#758bab', '#7b9271', '#d5ab78']
export const hairStyles = ['short', 'bob', 'long']
export const defaultAppearance = { skinColor: skinTones[1], hairColor: hairColors[0], color: outfitColors[0], hairStyle: 'short', pantsColor: '#e7d5bb' }

// Only supported visual choices enter player state.
export function normalizeAppearance(value = {}) {
  return {
    skinColor: skinTones.includes(value?.skinColor) ? value.skinColor : defaultAppearance.skinColor,
    hairColor: hairColors.includes(value?.hairColor) ? value.hairColor : defaultAppearance.hairColor,
    color: outfitColors.includes(value?.color) ? value.color : defaultAppearance.color,
    hairStyle: hairStyles.includes(value?.hairStyle) ? value.hairStyle : defaultAppearance.hairStyle,
    pantsColor: defaultAppearance.pantsColor,
  }
}
