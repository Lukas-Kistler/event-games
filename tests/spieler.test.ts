import { describe, expect, it } from 'vitest'
import { pruefeName, saeubereName } from '../src/logik/spieler'

describe('Namen', () => {
  it('räumt Leerzeichen auf und kürzt', () => {
    expect(saeubereName('  Anna   Lena ')).toBe('Anna Lena')
    expect(saeubereName('x'.repeat(40))).toHaveLength(16)
  })

  it('zerschneidet beim Kürzen kein Emoji', () => {
    expect(saeubereName('123456789012345🎉🎉')).toBe('123456789012345🎉')
  })

  it('erkennt leere und doppelte Namen', () => {
    expect(pruefeName('   ', [])).toBe('leer')
    expect(pruefeName('jörg', ['JÖRG'])).toBe('doppelt')
    expect(pruefeName('Jo', ['Jörg'])).toBeNull()
  })
})
