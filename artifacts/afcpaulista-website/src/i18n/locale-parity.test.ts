import { describe, expect, it } from 'vitest'

import en from './locales/en.json'
import es from './locales/es.json'
import pt from './locales/pt.json'

type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | { [key: string]: JsonValue }

/**
 * Produce a flat, comparable description of a locale's structure: every object
 * key path plus every array length. Leaf values (the translated strings
 * themselves) are intentionally ignored — only the shape is compared, so the
 * three locales can hold different text but must share identical keys and
 * matching array lengths.
 */
function collectStructure(value: JsonValue, path = ''): string[] {
  if (Array.isArray(value)) {
    const entries = [`${path}[] length=${value.length}`]
    value.forEach((item, index) => {
      entries.push(...collectStructure(item, `${path}[${index}]`))
    })
    return entries
  }

  if (value !== null && typeof value === 'object') {
    const entries: string[] = []
    for (const key of Object.keys(value)) {
      const childPath = path ? `${path}.${key}` : key
      entries.push(childPath)
      entries.push(...collectStructure(value[key], childPath))
    }
    return entries
  }

  return []
}

function describeDrift(
  referenceName: string,
  targetName: string,
  missing: string[],
  extra: string[],
): string {
  const lines: string[] = [
    `Translation drift between ${referenceName}.json and ${targetName}.json:`,
  ]
  if (missing.length > 0) {
    lines.push(`  Present in ${referenceName}.json but missing in ${targetName}.json:`)
    for (const entry of missing) lines.push(`    - ${entry}`)
  }
  if (extra.length > 0) {
    lines.push(`  Present in ${targetName}.json but not in ${referenceName}.json:`)
    for (const entry of extra) lines.push(`    + ${entry}`)
  }
  return lines.join('\n')
}

const reference = { name: 'pt', data: pt as JsonValue }
const targets = [
  { name: 'en', data: en as JsonValue },
  { name: 'es', data: es as JsonValue },
]

describe('i18n locale parity', () => {
  const referenceStructure = collectStructure(reference.data)
  const referenceSet = new Set(referenceStructure)

  for (const target of targets) {
    it(`${target.name}.json has the same keys and array lengths as ${reference.name}.json`, () => {
      const targetStructure = collectStructure(target.data)
      const targetSet = new Set(targetStructure)

      const missing = referenceStructure.filter((entry) => !targetSet.has(entry))
      const extra = targetStructure.filter((entry) => !referenceSet.has(entry))

      expect(
        { missing, extra },
        describeDrift(reference.name, target.name, missing, extra),
      ).toEqual({ missing: [], extra: [] })
    })
  }
})
