function checkCondition(condition) {
    if (condition === 'Неисправно') return { error: 'FAULT' }
    if (condition !== 'Исправно') return { error: 'NO_MARK' }
    return { ok: true }
}

export function check(device) {
    if (!device) return { error: 'NOT_FOUND' }
    if (device.status === 'Выдано') return { error: 'BUSY' }
    return checkCondition(device.condition)
}
