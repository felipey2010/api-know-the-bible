import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import test from 'node:test'
import catalog from '../data/index.json'

const codes = `GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST
JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL
MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS
1PE 2PE 1JN 2JN 3JN JUD REV`.split(/\s+/)
const locales = ['en', 'pt-BR'] as const
const directory = join(__dirname, '..', 'data')

type Fact = {
  id: string
  reference: { book: string; chapter: number; from: number; to: number }
  review: string
  copy: Record<(typeof locales)[number], { introduction: string; fact: string }>
}

test('the catalog covers the 66 books and all 1,189 chapters', () => {
  assert.deepEqual(catalog.locales, locales)
  assert.deepEqual(
    catalog.books.map((book) => book.code),
    codes
  )
  assert.deepEqual(
    readdirSync(directory)
      .filter((file) => file.endsWith('.json'))
      .sort(),
    ['index.json', ...codes.map((code) => code + '.json')].sort()
  )
  assert.equal(catalog.chapterCount, 1189)
  assert.equal(
    catalog.books.reduce((n, b) => n + b.chapterCount, 0),
    catalog.chapterCount
  )
  assert.equal(
    catalog.books.flatMap((b) => b.verseCounts).reduce((a, b) => a + b, 0),
    31102
  )
  for (const [i, book] of catalog.books.entries()) {
    assert.equal(book.testament, i < 39 ? 'OT' : 'NT')
    assert.equal(book.file, book.code + '.json')
    assert.equal(book.verseCounts.length, book.chapterCount)
    for (const locale of locales) assert.ok(book.name[locale].trim())
  }
})

test('facts have unique IDs, ordered passages and distinct bilingual copy', () => {
  const ids = new Set<string>()
  for (const book of catalog.books) {
    const facts = JSON.parse(readFileSync(join(directory, book.file), 'utf8')) as Fact[]
    assert.equal(facts.length, book.factCount, book.code)
    let lastChapter = 0
    let lastVerse = 0
    for (const { id, reference, review, copy } of facts) {
      const { chapter, from, to } = reference
      assert.equal(reference.book, book.code, id)
      assert.ok([chapter, from, to].every(Number.isInteger), id)
      assert.ok(from >= 1 && from <= to && to <= (book.verseCounts[chapter - 1] ?? 0), id)
      assert.ok(chapter > lastChapter || (chapter === lastChapter && from >= lastVerse), id)
      lastChapter = chapter
      lastVerse = from
      const prefix = [
        book.code.toLowerCase(),
        String(chapter).padStart(3, '0'),
        String(from).padStart(3, '0'),
      ].join('-')
      assert.match(id, new RegExp('^' + prefix + '(?:-(?:0[2-9]|[1-9][0-9]+))?$'))
      assert.ok(!ids.has(id), id)
      ids.add(id)
      assert.ok(['draft', 'approved'].includes(review), id)
      assert.notEqual(copy.en.fact, copy['pt-BR'].fact, id)
      for (const locale of locales) {
        const introduction = copy[locale].introduction
        const text = copy[locale].fact
        assert.ok(introduction.trim().length > 0 && introduction === introduction.trim(), id)
        assert.ok(introduction.length <= 60 && introduction.split(/\s+/).length <= 8, id)
        assert.notEqual(introduction, text.split(/\s+/).slice(0, 7).join(' '), id)
        assert.ok(!['A Bible fact', 'Um fato bíblico'].includes(introduction), id)
        assert.ok(text.trim().length > 0 && text === text.trim() && !text.includes('�'), id)
        assert.doesNotMatch(text, /^(?:At|Em)\s+[A-Z0-9]+\s+\d+:\d+,?\s*/, id)
      }
    }
  }
  assert.equal(ids.size, catalog.factCount)
})
