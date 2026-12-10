let _nextDraftKey = 0

export function nextDraftKey(prefix = 'draft') {
  _nextDraftKey += 1
  return `${prefix}-${_nextDraftKey}`
}

export function buildDefaultUnits(count, existingCount) {
  return Array.from({ length: count }, (_, i) => {
    const unitNum = existingCount + i + 1
    return {
      _key: nextDraftKey('unit'),
      _unitNum: unitNum,
      title: `Unit ${unitNum} - `,
      topics: [{ _key: nextDraftKey('topic'), title: '' }],
    }
  })
}
