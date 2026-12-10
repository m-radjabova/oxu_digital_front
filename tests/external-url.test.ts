import { describe, expect, it } from 'vitest'
import { safeExternalUrl } from '../src/utils/externalUrl'

describe('External links', () => {
  it('accepts absolute web URLs and rejects executable or invalid schemes', () => {
    expect(safeExternalUrl('https://example.test/video')).toBe('https://example.test/video')
    expect(safeExternalUrl('javascript:alert(1)')).toBeNull()
    expect(safeExternalUrl('data:text/html,test')).toBeNull()
    expect(safeExternalUrl('/relative')).toBeNull()
  })
})
