import { createInterface } from 'node:readline'
import { listDevices, issue } from './service.mjs'

const messages = {
    EMPTY_CODE: 'Введите код студента',
    NOT_FOUND: 'Устройство не найдено',
    BUSY: 'Устройство уже выдано',
    FAULT: 'Устройство неисправно',
    NO_MARK: 'Состояние устройства не указано'
}

const input = createInterface({
    input: process.stdin,
    output: process.stdout
})

function showCatalog() {
    const devices = listDevices()

    console.log('№  Номер  Название             Доступность  Состояние')
    devices.forEach(({ no, name, status, condition }, i) => {
        console.log(
            i + 1, '', no, '',
            name.padEnd(20),
            status.padEnd(12),
            condition || 'Не указано'
        )
    })

    input.setPrompt('Строка каталога > ')
    return devices
}

try {
    let devices = showCatalog()
    let selected
    input.prompt()

    for await (const line of input) {
        if (!selected) {
            selected = devices[Number(line) - 1]

            if (selected)
                input.setPrompt(`${selected.no}, код студента > `)
            else
                console.log(messages.NOT_FOUND)
        } else {
            const result = issue(selected.no, line)

            if (!result.error) {
                const { no, student, status } = result
                console.log('Выдача оформлена', no, student, status)
                break
            }

            console.log(messages[result.error])
            if (result.error !== 'EMPTY_CODE') {
                selected = undefined
                devices = showCatalog()
            }
        }

        input.prompt()
    }
} catch {
    console.error('Ошибка работы с журналом. Проверьте формат файла и права доступа.')
    process.exitCode = 1
} finally {
    input.close()
}
