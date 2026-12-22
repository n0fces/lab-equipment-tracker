import { readLoans, saveLoans } from './journal.mjs'
import { catalog } from './catalog.mjs'
import { check } from './rules.mjs'

export function listDevices() {
    return catalog(readLoans())
}

function inspect(no, loans) {
    const device = catalog(loans).find(item => item.no === no)

    return check(device)
}

export function checkDevice(no) {
    return inspect(no, readLoans())
}

export function issue(no, code = '') {
    const student = code.trim()
    if (!student) return { error: 'EMPTY_CODE' }

    const loans = readLoans()
    const result = inspect(no, loans)
    if (result.error) return result

    const id = loans.length + 1
    const loan = { id, no, student, staff: 'ЛБ-01', open: true }

    saveLoans([...loans, loan])

    return { id, no, student, status: 'Выдано' }
}
