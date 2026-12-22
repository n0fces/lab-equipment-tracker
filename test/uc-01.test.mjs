import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'

const original = [
    { id: 1, no: 'Л-101', student: 'С-011', staff: 'ЛБ-01', open: false },
    { id: 2, no: 'Л-102', student: 'С-018', staff: 'ЛБ-01', open: true }
]
const issued = [
    ...original,
    { id: 3, no: 'Л-101', student: 'С-024', staff: 'ЛБ-01', open: true }
]
const success = 'Выдача оформлена Л-101 С-024 Выдано'
const busy = 'Устройство уже выдано'
const fault = 'Устройство неисправно'
const missing = 'Состояние устройства не указано'
const retry = 'Введите код студента\nЛ-101, код студента > '
const catalogPrompt = 'Строка каталога > '

function session(t, { condition, loans } = {}) {
    const dir = mkdtempSync(join(tmpdir(), 'uc-01-'))
    t.after(() => rmSync(dir, { recursive: true, force: true }))
    cpSync(new URL('../src/', import.meta.url), join(dir, 'src'), { recursive: true })
    const file = join(dir, 'journal.json')
    if (loans) writeFileSync(file, JSON.stringify(loans))

    // По условиям ЛР4 меняем только карточку Л-101 в копии каталога.
    if (condition !== undefined) {
        const path = join(dir, 'src/catalog.mjs')
        const source = readFileSync(path, 'utf8')
        const card = /(no: 'Л-101'.*?condition: )'Исправно'/
        assert.match(source, card)
        writeFileSync(path, source.replace(card, `$1'${condition}'`))
    }

    const snapshot = () => existsSync(file) ? readFileSync(file, 'utf8') : null

    return (lines, ...messages) => {
        const before = snapshot()
        const output = execFileSync(process.execPath, ['src/cli.mjs'], {
            cwd: dir, encoding: 'utf8', timeout: 5000,
            input: lines.map(line => line + '\n').join('')
        })
        let position = 0
        for (const message of messages) {
            const index = output.indexOf(message, position)
            assert.ok(index >= 0, `Не найдено «${message}» в выводе:\n${output}`)
            position = index + message.length
        }

        if (messages.includes(success)) {
            assert.deepEqual(JSON.parse(snapshot()), issued)
        } else {
            assert.equal(snapshot(), before)
            assert.ok(!output.includes('Выдача оформлена'))
        }
        assert.ok(!existsSync(file + '.tmp'))
        return output
    }
}

test('TC-01. Выдача после закрытой записи', t => {
    session(t)(['1', 'С-024'], success)
})

test('TC-02. У Л-102 открыта выдача', t => {
    session(t)(['2', 'С-024'], busy, catalogPrompt)
})

test('TC-03. Л-103 неисправен', t => {
    session(t)(['3', 'С-024'], fault, catalogPrompt)
})

test('TC-04. Пустой код', t => {
    session(t)(['1', ''], retry)
})

test('TC-05. Нет отметки о состоянии', t => {
    session(t, { condition: '' })(['1', 'С-024'], missing)
})

test('TC-06. Повторный ввод и удаление пробелов', t => {
    session(t)(['1', '   ', ' С-024 '], retry, success)
})

test('TC-07. Пустой код проверяется до занятости', t => {
    const output = session(t)(['2', '   '], 'Введите код студента\nЛ-102, код студента > ')
    assert.ok(!output.includes(busy))
})

test('TC-08. Повторная выдача тому же студенту', t => {
    const run = session(t)
    run(['1', 'С-024'], success)
    run(['1', 'С-024'], busy)
})

test('TC-09. Изменена отметка Л-101', t => {
    session(t, { condition: 'Неисправно' })(['1', 'С-024'], fault)
})

test('TC-10. Открытая выдача важнее отсутствующей отметки', t => {
    const loans = [{ ...original[0], open: true }, original[1]]
    const output = session(t, { condition: '', loans })(['1', 'С-024'], busy)
    assert.ok(!output.includes(missing))
})

test('TC-11. Восстановление каталога и журнала', t => {
    const run = session(t)
    run(['1', 'С-024'], success)
    const output = run([]).replace(/ +/g, ' ')
    assert.deepEqual(output.split('\n').slice(1, 4), [
        '1 Л-101 Микроскоп Выдано Исправно',
        '2 Л-102 Генератор сигналов Выдано Исправно',
        '3 Л-103 Мультиметр Свободно Неисправно'
    ])
})

test('TC-12. Выбор Л-102 после отказа по Л-101 в том же сеансе', t => {
    const run = session(t, { condition: '' })
    run(['1', 'С-024', '2', 'С-024'],
        missing, catalogPrompt, 'Л-102, код студента > ', busy, catalogPrompt)
})
