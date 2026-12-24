# Bible facts audit · partial checkpoint

Resume at **GEN 14:1**. The last saved chapter is GEN 13. The four source files were available locally. See [progress.json](progress.json) for their retrieval dates, SHA-256 digests, the baseline Git revision, file fingerprints and chapter lists. Compare those fingerprints before resuming. All facts still require human approval.

## Scope

- The structural inventory covered all 66 files, 1,189 chapter boundaries and 31,102 KJV verse positions. The 1,800 baseline records were drafts with distinct IDs. All files parsed and matched the index.
- The bilingual reading covers Genesis 1–13. No book has a complete editorial review yet. Two additional Matthew spot checks do not count toward chapter coverage.
- Of 337 examined verses, 322 are represented, 1 context only, 1 without a distinct fact and 13 unresolved. 30,765 await reading.
- Original records include 13 kept, 21 corrected, 2 split, 0 merged, 2 flagged unchanged and 1,762 pending. The 23 edited originals kept their IDs. The 297 new IDs include the second parts of both splits. Net growth is 297, from 1,800 to 2,097. No deletions.
- Coverage columns give one-based chapter and verse positions within each edition's book array. In pending rows the source locations are working coordinates and the IDs show existing citation ranges only. Verify surrounding text before using them. Read the [Genesis decisions](changes/GEN.jsonl) for evidence and proposed wording in both languages. Empty change files mean no recorded changes.
- Reconciliation checked the canonical order, JSON structure, IDs, bilingual fields, counts, verse coordinates, source bounds, original dispositions in examined chapters, and before/after entries against the baseline. No automated test establishes textual accuracy.

## Human review queue

Hold the following details. The linked change files contain the bilingual drafts restricted to the supported details. A verse can have usable material alongside an unresolved detail.

| Genesis | Editorial decision |
| --- | --- |
| 2:12 | Retain good gold and bdellium. Do not identify the stone until onyx (WEB/KJV), beryl (AA) and sardonyx (ACF) are reconciled. |
| 4:22 | Use iron only. WEB has bronze, AA and ACF copper, KJV brass. |
| 4:24 | Hold the multiplier. WEB, AA and KJV give 77, ACF gives 70 times 7. Attribute the comparison to Lamech. |
| 5:2 | Retain the blessing. Avoid testing the collective name, Adam in WEB/KJV/ACF but homem in AA. |
| 6:16 | Use the door and levels. WEB calls the upper feature a roof, AA, KJV and ACF a window. |
| 7:2 | Compare clean and unclean animals per kind. WEB gives seven pairs, AA and ACF say sete e sete, KJV by sevens. Avoid a total. |
| 9:27 | Name the tents of Shem without identifying who dwells there. AA supplies Japheth where WEB uses a pronoun. |
| 10:11 | Hold the builder's identity. KJV names Asshur where the primaries describe travel into Assyria. |
| 10:21 | Hold seniority. KJV wording differs from WEB, AA and ACF on the older brother. |
| 10:22–23 | Confirm Arã in Portuguese for Aram. ACF supports Arã while AA gives Arão. Hold both drafts pending name review. |
| 11:2 | Retain Shinar. The primaries indicate travel toward the east and the cross-checks from the east. The English texts describe a plain and the Portuguese a valley. |
| 13:14 | Hold the compass list. AA repeats east, while WEB, KJV and ACF end with west. |

Also review the localized name Hiddekel/Tigre in Genesis 2:14 and the unqualified olive leaf in 8:10–11. WEB has embedded explanatory material at 1:1 and 1:29. Only the narrative shared with AA was used. At 4:8 only WEB supplies a direct invitation to the field. Genesis 12:3 differs on contempt versus cursing and 12:6 on the landmark at Moreh. Avoid testing those variants.

[Matthew spot checks](changes/MAT.jsonl) preserve the originals and give both proposed translations. At 2:11 use the child and the three gifts without counting visitors. At 27:32 keep the catalog number and use passive wording or review a wider citation for the soldiers' identity. No ID migration has been applied.

## Source coordinates

- AA and ACF divide Judges 5:31, 1 Samuel 20:42, 1 Kings 22:43 and 3 John 1:14 into two positions each. Later positions in 1 Kings 22 advance by one.
- AA lacks separate entries for Matthew 2:16, Matthew 27:26 and Luke 22:56. Subsequent positions in each chapter decrease by one. Simon of Cyrene is at AA 27:31 and WEB, KJV and ACF 27:32.
- WEB has no separate Luke 17:36, Acts 8:37, 15:34 or 24:7. Subsequent positions decrease by one. At Acts 24:6–8 also check shorter clauses on either side.
- WEB places the material corresponding to Romans 16:25–27 at 14:24–26. AA 12:18 in Revelation corresponds to the opening scene of 13:1 but names the dragon where WEB, KJV and ACF use a first-person speaker. Hold that identity.

## Reconciliation by book

| Book | Original | Current | Added | Corrected | Split | Merged | Flagged | Verses examined | Pending | Unresolved |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| GEN | 90 | 387 | 297 | 21 | 2 | 0 | 0 | 337 | 1196 | 13 |
| EXO | 60 | 60 | 0 | 0 | 0 | 0 | 0 | 0 | 1213 | 0 |
| LEV | 31 | 31 | 0 | 0 | 0 | 0 | 0 | 0 | 859 | 0 |
| NUM | 44 | 44 | 0 | 0 | 0 | 0 | 0 | 0 | 1288 | 0 |
| DEU | 39 | 39 | 0 | 0 | 0 | 0 | 0 | 0 | 959 | 0 |
| JOS | 29 | 29 | 0 | 0 | 0 | 0 | 0 | 0 | 658 | 0 |
| JDG | 28 | 28 | 0 | 0 | 0 | 0 | 0 | 0 | 618 | 0 |
| RUT | 12 | 12 | 0 | 0 | 0 | 0 | 0 | 0 | 85 | 0 |
| 1SA | 39 | 39 | 0 | 0 | 0 | 0 | 0 | 0 | 810 | 0 |
| 2SA | 27 | 27 | 0 | 0 | 0 | 0 | 0 | 0 | 695 | 0 |
| 1KI | 30 | 30 | 0 | 0 | 0 | 0 | 0 | 0 | 816 | 0 |
| 2KI | 31 | 31 | 0 | 0 | 0 | 0 | 0 | 0 | 719 | 0 |
| 1CH | 34 | 34 | 0 | 0 | 0 | 0 | 0 | 0 | 942 | 0 |
| 2CH | 41 | 41 | 0 | 0 | 0 | 0 | 0 | 0 | 822 | 0 |
| EZR | 13 | 13 | 0 | 0 | 0 | 0 | 0 | 0 | 280 | 0 |
| NEH | 17 | 17 | 0 | 0 | 0 | 0 | 0 | 0 | 406 | 0 |
| EST | 15 | 15 | 0 | 0 | 0 | 0 | 0 | 0 | 167 | 0 |
| JOB | 50 | 50 | 0 | 0 | 0 | 0 | 0 | 0 | 1070 | 0 |
| PSA | 169 | 169 | 0 | 0 | 0 | 0 | 0 | 0 | 2461 | 0 |
| PRO | 41 | 41 | 0 | 0 | 0 | 0 | 0 | 0 | 915 | 0 |
| ECC | 17 | 17 | 0 | 0 | 0 | 0 | 0 | 0 | 222 | 0 |
| SNG | 12 | 12 | 0 | 0 | 0 | 0 | 0 | 0 | 117 | 0 |
| ISA | 78 | 78 | 0 | 0 | 0 | 0 | 0 | 0 | 1292 | 0 |
| JER | 60 | 60 | 0 | 0 | 0 | 0 | 0 | 0 | 1364 | 0 |
| LAM | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 154 | 0 |
| EZK | 58 | 58 | 0 | 0 | 0 | 0 | 0 | 0 | 1273 | 0 |
| DAN | 22 | 22 | 0 | 0 | 0 | 0 | 0 | 0 | 357 | 0 |
| HOS | 18 | 18 | 0 | 0 | 0 | 0 | 0 | 0 | 197 | 0 |
| JOL | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 73 | 0 |
| AMO | 14 | 14 | 0 | 0 | 0 | 0 | 0 | 0 | 146 | 0 |
| OBA | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 21 | 0 |
| JON | 12 | 12 | 0 | 0 | 0 | 0 | 0 | 0 | 48 | 0 |
| MIC | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 105 | 0 |
| NAM | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 47 | 0 |
| HAB | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 56 | 0 |
| ZEP | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 53 | 0 |
| HAG | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 38 | 0 |
| ZEC | 14 | 14 | 0 | 0 | 0 | 0 | 0 | 0 | 211 | 0 |
| MAL | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 55 | 0 |
| MAT | 70 | 70 | 0 | 0 | 0 | 0 | 2 | 0 | 1071 | 0 |
| MRK | 30 | 30 | 0 | 0 | 0 | 0 | 0 | 0 | 678 | 0 |
| LUK | 54 | 54 | 0 | 0 | 0 | 0 | 0 | 0 | 1151 | 0 |
| JHN | 56 | 56 | 0 | 0 | 0 | 0 | 0 | 0 | 879 | 0 |
| ACT | 57 | 57 | 0 | 0 | 0 | 0 | 0 | 0 | 1007 | 0 |
| ROM | 27 | 27 | 0 | 0 | 0 | 0 | 0 | 0 | 433 | 0 |
| 1CO | 21 | 21 | 0 | 0 | 0 | 0 | 0 | 0 | 437 | 0 |
| 2CO | 13 | 13 | 0 | 0 | 0 | 0 | 0 | 0 | 257 | 0 |
| GAL | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 149 | 0 |
| EPH | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 155 | 0 |
| PHP | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 104 | 0 |
| COL | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 95 | 0 |
| 1TH | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 89 | 0 |
| 2TH | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 47 | 0 |
| 1TI | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 113 | 0 |
| 2TI | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 83 | 0 |
| TIT | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 46 | 0 |
| PHM | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 25 | 0 |
| HEB | 19 | 19 | 0 | 0 | 0 | 0 | 0 | 0 | 303 | 0 |
| JAS | 11 | 11 | 0 | 0 | 0 | 0 | 0 | 0 | 108 | 0 |
| 1PE | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 105 | 0 |
| 2PE | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 61 | 0 |
| 1JN | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 105 | 0 |
| 2JN | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 13 | 0 |
| 3JN | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 14 | 0 |
| JUD | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 25 | 0 |
| REV | 47 | 47 | 0 | 0 | 0 | 0 | 0 | 0 | 404 | 0 |
