const devices = [
    { no: 'Л-101', name: 'Микроскоп', condition: 'Исправно' },
    { no: 'Л-102', name: 'Генератор сигналов', condition: 'Исправно' },
    { no: 'Л-103', name: 'Мультиметр', condition: 'Неисправно' }
]

function withStatus(device, loans) {
    const busy = loans.some(
        loan => loan.no === device.no && loan.open
    )

    return { ...device, status: busy ? 'Выдано' : 'Свободно' }
}

export function catalog(loans) {
    return devices.map(device => withStatus(device, loans))
}

export function findDevice(no, loans) {
    const device = devices.find(item => item.no === no)
    if (device) return withStatus(device, loans)
}
