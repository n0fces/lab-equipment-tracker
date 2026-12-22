export function check(device) {
    if (!device) return { error: 'NOT_FOUND' }
    if (device.status === 'Выдано') return { error: 'BUSY' }

    if (device.condition === 'Неисправно') return { error: 'FAULT' }
    if (device.condition !== 'Исправно') return { error: 'NO_MARK' }

    return { ok: true }
}
