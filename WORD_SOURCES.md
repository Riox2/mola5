## Turkish word data

`turkish-headwords.json` is a derived selection of dictionary headwords from [Zemberek NLP](https://github.com/ahmetaa/zemberek-nlp/blob/master/morphology/src/main/resources/tr/master-dictionary.dict) (blob 367f4450ad9b40cabe337a9820a9c4af07d572d8), intersected with the first 65,000 entries of [an-array-of-turkish-words](https://github.com/hexapode/an-array-of-turkish-words) (v1.2.0, MIT). Filtering removes punctuation, long forms, most non-noun/adjective entries and inflections not in the headword dictionary; it is not a manual lexical review. `anagram-bank.js` adds a curated everyday list and phrases. Changes: selected common 3–12-character words, normalized and deduplicated. The original frequency list is no longer used directly at runtime.

Zemberek copyright 2018 Ahmet A. Akın, Mehmet D. Akın. Licensed under Apache License, Version 2.0: https://www.apache.org/licenses/LICENSE-2.0. Distributed on an AS IS BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND. See the license for permissions and limitations.

Frequency list: hexapode, MIT license; original package and its license are retained as a dependency.

## Word Battle Turkish dictionary

`wordbattle-tr/part-1.txt` through `part-8.txt`: CC0-1.0 list from [Blinkered dictionary: Turkish](https://github.com/blinkered/blinkered-dictionary-tr), `words.txt` blob `8e908ff60a18a53456e8b2028affc4c86ebcde30`. Source reports 327,920 forms attested in multiple independent collections. Normalized NFC, Turkish lowercase, filtered to Turkish letters and lengths 2–50, deduplicated; 327,728 entries saved. These are attested forms (including inflections and potentially names), not a manually verified official dictionary. A small curated common-word list is used for bots, independent of accepted vocabulary. Files are vendored locally to avoid runtime downloads. [CC0 terms](https://creativecommons.org/publicdomain/zero/1.0/).
