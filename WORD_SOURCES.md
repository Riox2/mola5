## Turkish word data

`turkish-headwords.json` is a derived selection of dictionary headwords from [Zemberek NLP](https://github.com/ahmetaa/zemberek-nlp/blob/master/morphology/src/main/resources/tr/master-dictionary.dict) (blob 367f4450ad9b40cabe337a9820a9c4af07d572d8), intersected with the first 65,000 entries of [an-array-of-turkish-words](https://github.com/hexapode/an-array-of-turkish-words) (v1.2.0, MIT). Filtering removes punctuation, long forms, most non-noun/adjective entries and inflections not in the headword dictionary; it is not a manual lexical review. `anagram-bank.js` adds a curated everyday list and phrases. Changes: selected common 3–12-character words, normalized and deduplicated. The original frequency list is no longer used directly at runtime.

Zemberek copyright 2018 Ahmet A. Akın, Mehmet D. Akın. Licensed under Apache License, Version 2.0: https://www.apache.org/licenses/LICENSE-2.0. Distributed on an AS IS BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND. See the license for permissions and limitations.

Frequency list: hexapode, MIT license; original package and its license are retained as a dependency.
