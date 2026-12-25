# Bible facts

[index.json](index.json) lists the app's 66 books in order, with English and Brazilian Portuguese names, file paths, chapter counts, verse counts and fact counts. The collection covers the 39 Old Testament and 27 New Testament books of the Protestant canon. It excludes the deuterocanonical books.

Each book file contains an array of paraphrases for quiz writers. The same record holds both languages. For example, [GEN.json](GEN.json) contains `gen-001-003`, about God separating light from darkness in Genesis 1:3–5.

## Look up a fact

Run this example from the project root with Node.js.

```js
const catalog = require('./data/index.json')
const id = 'gen-001-003'
const code = id.split('-')[0].toUpperCase()
const book = catalog.books.find((entry) => entry.code === code)
const facts = require('./data/' + book.file)
const fact = facts.find((entry) => entry.id === id)
console.log(book.name['pt-BR'], fact.reference, fact.copy['pt-BR'].fact)
```

- Read the localized introduction from `copy.en.introduction` or `copy['pt-BR'].introduction`, and the fact from the corresponding `fact` field. Fact text does not repeat the passage reference; the reference is stored separately in `reference`.
- Both versions share the same inclusive, one-based passage range. For a single verse, `from` equals `to`.
- Keep IDs stable across translation and wording edits. Use the lowercase book code, three-digit chapter and three-digit first verse. For additional facts starting at the same verse, append `-02`, `-03` and so on.
- Keep new entries in passage order and update the book and collection totals in the index. Select facts on the strength of the passage, without a quota per book or chapter. Track verse review separately in the [audit reports](../reports/bible-facts/SUMMARY.md). Run `npm run check` with a migrated test database. To check just the files, run `npx tsx --test tests/facts.test.ts`.

## Sources and review

The primary texts consulted were the [World English Bible](https://github.com/thiagobodruk/bible/blob/master/json/en_web.json) and [Almeida Revisada Imprensa Bíblica](https://github.com/thiagobodruk/bible/blob/master/json/pt_aa.json). The [King James Version](https://github.com/thiagobodruk/bible/blob/master/json/en_kjv.json) and [Almeida Corrigida Fiel](https://github.com/thiagobodruk/bible/blob/master/json/pt_acf.json) provided additional reference checks. The index uses KJV verse counts, with chapter 1 at array position 0.

Verse numbering can differ by edition. For example, the Portuguese AA data shifts verse positions in Matthew 27. Check the surrounding passage when a verse appears misaligned. Matthew 27:32 follows the numbering in ACF for Simon of Cyrene.

All entries start as `draft`. Before approving a fact for quizzes, a human reviewer should compare both paraphrases with the cited passage in context, check names and numbers, and confirm the intended answer is unambiguous. Automated checks cover structure, uniqueness, passage order and reference bounds. They cannot establish meaning or translation accuracy.
