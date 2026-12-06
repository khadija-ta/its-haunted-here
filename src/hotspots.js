// Hotspots: 3 or more approved "Personal encounter" stories close together.
export const HOTSPOT_MIN = 3
export const HOTSPOT_METRES = 100

const R = 6371000
const rad = (d) => (d * Math.PI) / 180

// Straight-line distance in metres between two [lat, lon] points
export function metres([lat1, lon1], [lat2, lon2]) {
  const a = Math.sin(rad(lat2 - lat1) / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(rad(lon2 - lon1) / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(a))
}

// Pass in the live stories. Each result: { id, city, center, radius (metres), count }.
// Stories within about 100 m of each other are linked, and a linked group of 3+ is a hotspot.
export function findHotspots(stories) {
  const near = stories.filter((s) => s.type === 'encounter')
  const group = near.map((_, i) => i) // union-find: group[i] = the group i belongs to
  const root = (i) => (group[i] === i ? i : (group[i] = root(group[i])))
  for (let i = 0; i < near.length; i++) {
    for (let j = i + 1; j < near.length; j++) {
      if (near[i].city === near[j].city && metres(near[i].position, near[j].position) <= HOTSPOT_METRES) {
        group[root(j)] = root(i)
      }
    }
  }
  const groups = new Map()
  near.forEach((s, i) => groups.set(root(i), [...(groups.get(root(i)) ?? []), s]))

  return [...groups.values()]
    .filter((members) => members.length >= HOTSPOT_MIN)
    .map((members) => {
      const center = [
        members.reduce((sum, s) => sum + s.position[0], 0) / members.length,
        members.reduce((sum, s) => sum + s.position[1], 0) / members.length,
      ]
      const reach = Math.max(...members.map((s) => metres(center, s.position)))
      return {
        id: members.map((s) => s.id).sort().join('+'),
        city: members[0].city,
        center,
        radius: Math.max(reach + 40, 80), // a little beyond the outer pins
        count: members.length,
      }
    })
}
