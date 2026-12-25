# Bible facts audit · complete source-backed checkpoint

All 66 books and 1,189 chapters have been processed. The source-backed extraction covers every catalog verse with a usable primary text. Remaining unresolved rows are listed in [progress.json](progress.json). All records remain drafts and require human approval.

## Reconciliation

| Book | Original | Current | Added | Verses examined | Unresolved |
| --- | ---: | ---: | ---: | ---: | ---: |
| GEN | 90 | 1430 | 1340 | 1533 | 19 |
| EXO | 60 | 1115 | 1055 | 1213 | 0 |
| LEV | 31 | 818 | 787 | 859 | 0 |
| NUM | 44 | 1229 | 1185 | 1288 | 0 |
| DEU | 39 | 910 | 871 | 959 | 0 |
| JOS | 29 | 609 | 580 | 658 | 0 |
| JDG | 28 | 568 | 540 | 618 | 0 |
| RUT | 12 | 70 | 58 | 85 | 0 |
| 1SA | 39 | 742 | 703 | 810 | 0 |
| 2SA | 27 | 645 | 618 | 695 | 0 |
| 1KI | 30 | 745 | 715 | 816 | 0 |
| 2KI | 31 | 655 | 624 | 719 | 0 |
| 1CH | 34 | 906 | 872 | 942 | 0 |
| 2CH | 41 | 770 | 729 | 822 | 0 |
| EZR | 13 | 263 | 250 | 280 | 0 |
| NEH | 17 | 383 | 366 | 406 | 0 |
| EST | 15 | 151 | 136 | 167 | 0 |
| JOB | 50 | 1002 | 952 | 1070 | 0 |
| PSA | 169 | 2367 | 2198 | 2461 | 0 |
| PRO | 41 | 883 | 842 | 915 | 0 |
| ECC | 17 | 215 | 198 | 222 | 0 |
| SNG | 12 | 106 | 94 | 117 | 0 |
| ISA | 78 | 1236 | 1158 | 1292 | 0 |
| JER | 60 | 1263 | 1203 | 1364 | 0 |
| LAM | 10 | 151 | 141 | 154 | 0 |
| EZK | 58 | 1167 | 1109 | 1273 | 0 |
| DAN | 22 | 315 | 293 | 357 | 0 |
| HOS | 18 | 189 | 171 | 197 | 0 |
| JOL | 10 | 68 | 58 | 73 | 0 |
| AMO | 14 | 136 | 122 | 146 | 0 |
| OBA | 10 | 19 | 9 | 21 | 0 |
| JON | 12 | 40 | 28 | 48 | 0 |
| MIC | 10 | 104 | 94 | 105 | 0 |
| NAM | 10 | 47 | 37 | 47 | 0 |
| HAB | 10 | 51 | 41 | 56 | 0 |
| ZEP | 10 | 51 | 41 | 53 | 0 |
| HAG | 10 | 32 | 22 | 38 | 0 |
| ZEC | 14 | 203 | 189 | 211 | 0 |
| MAL | 10 | 50 | 40 | 55 | 0 |
| MAT | 70 | 906 | 836 | 1071 | 2 |
| MRK | 30 | 611 | 581 | 678 | 0 |
| LUK | 54 | 976 | 922 | 1151 | 2 |
| JHN | 56 | 782 | 726 | 879 | 0 |
| ACT | 57 | 868 | 811 | 1007 | 3 |
| ROM | 27 | 409 | 382 | 433 | 0 |
| 1CO | 21 | 413 | 392 | 437 | 0 |
| 2CO | 13 | 239 | 226 | 257 | 0 |
| GAL | 10 | 133 | 123 | 149 | 0 |
| EPH | 10 | 143 | 133 | 155 | 0 |
| PHP | 10 | 86 | 76 | 104 | 0 |
| COL | 10 | 92 | 82 | 95 | 0 |
| 1TH | 10 | 81 | 71 | 89 | 0 |
| 2TH | 10 | 43 | 33 | 47 | 0 |
| 1TI | 10 | 108 | 98 | 113 | 0 |
| 2TI | 10 | 78 | 68 | 83 | 0 |
| TIT | 10 | 41 | 31 | 46 | 0 |
| PHM | 10 | 20 | 10 | 25 | 0 |
| HEB | 19 | 292 | 273 | 303 | 0 |
| JAS | 11 | 95 | 84 | 108 | 0 |
| 1PE | 10 | 98 | 88 | 105 | 0 |
| 2PE | 10 | 53 | 43 | 61 | 0 |
| 1JN | 10 | 101 | 91 | 105 | 0 |
| 2JN | 10 | 12 | 2 | 13 | 0 |
| 3JN | 10 | 10 | 0 | 14 | 0 |
| JUD | 10 | 22 | 12 | 25 | 0 |
| REV | 47 | 365 | 318 | 404 | 0 |

## Validation

Run `npx tsx --test tests/facts.test.ts` and `npm run check` after this checkpoint. Automated checks do not establish biblical accuracy or translation equivalence.
