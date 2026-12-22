import { existsSync, readFileSync, writeFileSync, renameSync } from 'node:fs'

const file = new URL('../journal.json', import.meta.url)
const temp = new URL('../journal.json.tmp', import.meta.url)

export function readLoans() {
    if (existsSync(file)) return JSON.parse(readFileSync(file, 'utf8'))

    return [
        {
            id: 1, no: 'Л-101',
            student: 'С-011', staff: 'ЛБ-01', open: false
        },
        {
            id: 2, no: 'Л-102',
            student: 'С-018', staff: 'ЛБ-01', open: true
        }
    ]
}

export function saveLoans(loans) {
    writeFileSync(temp, JSON.stringify(loans, null, 2) + '\n')
    renameSync(temp, file)
}
