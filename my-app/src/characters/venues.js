// Shared by the neighborhood, cast, and interior activity scenes.
export const venues = {
  noodles: { id: 'noodles', name: 'Moonlight Noodles', scene: 'ramen', setting: 'A booth inside the ramen shop', position: [8.75, -5.5], color: '#e6d4b0', accent: '#b8919f', label: 'RAMEN' },
  library: { id: 'library', name: 'Little Chapter Library', scene: 'books', setting: 'The library reading table', position: [-12, -11.25], color: '#bfcdd4', accent: '#8b9fb7', label: 'LIBRARY' },
  cafe: { id: 'cafe', name: 'Peach Blossom Café', scene: 'cafe', setting: 'A window table inside the café', position: [-12, -5.5], color: '#efc7b7', accent: '#d999b4', label: 'CAFÉ' },
}

export const venueForPlace = (name) => Object.values(venues).find((venue) => venue.name === name)
