export function researchScore(points: number, kind: string | undefined, authorCount?: number) {
  const authors = (kind || 'article') === 'article' && Number.isInteger(authorCount) && (authorCount ?? 0) > 0 ? authorCount! : 1
  return Math.round((points / authors) * 100) / 100
}
