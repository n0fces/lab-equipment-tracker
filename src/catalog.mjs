const devices = [
    { no: 'Л-101', name: 'Микроскоп', condition: 'Исправно' },
    { no: 'Л-102', name: 'Генератор сигналов', condition: 'Исправно' },
    { no: 'Л-103', name: 'Мультиметр', condition: 'Неисправно' }
]

export function catalog(loans) {
    return devices.map(device => {
        const busy = loans.some(
            loan => loan.no === device.no && loan.open
        )

        return { ...device, status: busy ? 'Выдано' : 'Свободно' }
    })
}
