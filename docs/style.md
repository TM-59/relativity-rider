# 整形・lint・型検査の台帳(#18 / #31〜#45、2026-12-06)

入口は `uv sync --locked` と `npm ci`(道具を入れる)→ `make fmt` / `make lint` / `make typecheck` / `make check-style`。手で回す(フック・CI には入れない)。
C ライブラリのヘッダーが既定の場所に無い端末では `make lint TIDY_EXTRA="-isystem <dir> -isystem <dir>/x86_64-linux-gnu"`。

## 道具と版(2026-12-06 に PyPI・npm の最新の安定版を確かめて固定)

| 言語                                                       | 整形                | lint                                                            | 型検査                                                 | 版の固定                                                                                             |
| ---------------------------------------------------------- | ------------------- | --------------------------------------------------------------- | ------------------------------------------------------ | ---------------------------------------------------------------------------------------------------- |
| C(`src/` 24・`tests/` 10)                                  | clang-format 23.1.5 | clang-tidy 23.1.6(`.clang-tidy`、警告は全部エラー)              | コンパイラ `-std=c11 -Wall -Wextra -Wpedantic -Werror` | `uv.lock`(PyPI の `clang-format`・`clang-tidy`)                                                      |
| Python(`scripts/*.py` 5)                                   | Ruff format 0.17.6  | Ruff 0.17.6(`select = ["ALL"]`)                                 | mypy 2.4.1 strict                                      | `uv.lock`、Python 3.14(`.python-version`)                                                            |
| JavaScript(`web/*.mjs` 5・`scripts/*.cjs` 2)               | Biome 2.6.10        | Biome(推奨の全規則、警告も失敗)                                 | TypeScript 7.0.2 `tsc --checkJs`(strict)               | `package-lock.json`(`@types/node` 26.6.11)                                                           |
| CSS・HTML・JSON(`web/`・全 JSON)                           | Biome 2.6.10        | Biome                                                           | —                                                      | 同上                                                                                                 |
| Markdown(手書き 13・生成 2)                                | Prettier 3.10.2     | markdownlint-cli2 0.24.2(markdownlint の Prettier 用の型を継ぐ) | —                                                      | `package-lock.json`                                                                                  |
| YAML(.github 2・設定 4。.clang-format・.clang-tidy を含む) | Prettier 3.10.2     | yamllint 1.38.0 -s(truthy は鍵を見ない)                         | —                                                      | `uv.lock`(yamllint)・`package-lock.json`                                                             |
| Dockerfile                                                 | —(標準の道具なし)   | hadolint 2.15.1                                                 | —                                                      | 公式の配布物 `hadolint-linux-x86_64`(sha256 `c7187db9…c507`、GitHub の release の digest と一致)     |
| Makefile                                                   | —(標準の道具なし)   | checkmake 0.3.2                                                 | —                                                      | 公式の配布物 `checkmake-v0.3.2.linux.amd64`(sha256 `e2effb87…b6af`、release の checksums.txt と一致) |
| CMake(tests/ctest)                                         | gersemi 0.29.2      | gersemi --check --warnings-as-errors                            | —                                                      | `uv.lock`                                                                                            |
| TOML(pyproject.toml)                                       | tombi 1.11.4        | tombi lint --error-on-warnings(pyproject の schema)             | —                                                      | `uv.lock`                                                                                            |

外した規則は設定ファイルのコメントに理由つき: Ruff は D203/D213・COM812(道具が両立しないと示す組)と S603(2026-12-05 の決定。S607 は残す)。 markdownlint は Prettier と衝突しうる規則を markdownlint 自身の型(`markdownlint/style/prettier`)で外す。

hadolint と checkmake は `~/.local/opt/hadolint-2.15.1/` と `~/.local/opt/checkmake-0.3.2/` に GitHub の release から置き(sudo なし)、`make lint-build` が完全な sha256(Makefile の HADOLINT_SHA256・CHECKMAKE_SHA256)を確かめてから回す。置き場が違う端末は `make lint HADOLINT=<path> CHECKMAKE=<path>`。
clang-tidy は glibc に無い Annex K の関数(`fprintf_s` など)を求める check 1 つだけを外す。

## 追跡しているファイル(`git ls-files`、origin/main `37f99b8`、151 件)

| 形式                   | 件数 | 受け持ち                                                                                                |
| ---------------------- | ---- | ------------------------------------------------------------------------------------------------------- |
| C(`.c` 20・`.h` 12)    | 32   | #37・#38・#39・#40・#41・#42・#43                                                                       |
| Python                 | 5    | #35(bgm_bake.py)・#36(残り 4)                                                                           |
| JavaScript             | 7    | #32(`scripts/*.cjs`)・#33(app.mjs・bgm.mjs)・#34(orbits・sky・story)                                    |
| CSS・HTML              | 2    | #44 → #59(web/style.css・web/index.html)                                                                |
| JSON                   | 14   | #44 → #59(ルートの 3 本)・#60(docs の 8 本)                                                             |
| Markdown・YAML・その他 | 25   | #44 → #61・#62(md 16・yml 2)・#63(Makefile・Dockerfile・CMakeLists.txt)。残りは対象外(上の補助形式の表) |
| 画像・音声             | 64   | 対象外(svg 34 は `make plots`・`make theory-figs` の生成物、jpg・png・gif・ogg はバイナリ)              |

## 初期の指摘(2026-12-06、origin/main `37f99b8`。生ログは git 管理外の `test-results/style-initial/`)

| 検査                     | 終了値 | 件数                                                                                                                                                                                   |
| ------------------------ | ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| clang-format --dry-run   | 1      | 31 ファイルで 1,941 か所(courier.c 145・story_bench.c 145・theory_figs.c 475・test_courier.c 106・test_schwarzschild.c 102・main.c 102 …)                                              |
| clang-tidy               | 1      | 630 件(braces-around-statements 298・cert-err33-c 134・signed-bitwise 82・easily-swappable-parameters 34・float-loop-counter 31・FloatLoopCounter 24・insecureAPI.strcpy 8・その他 19) |
| cc -Wall -Wextra -Werror | 0      | 0                                                                                                                                                                                      |
| ruff format --check      | 1      | 2 ファイル(local-test.py・theory-check.py)                                                                                                                                             |
| ruff check               | 1      | 60 件(E501 16・T201 6・TRY003 5・EM101 5・INP001 4・D103 3・CPY001 3 …)                                                                                                                |
| mypy strict              | 1      | 23 件(theory-check.py 22・local-test.py 1)                                                                                                                                             |
| Biome ci                 | 1      | 53 件(エラー 40・警告 13。format 10・index.html の a11y 19・style.css の noDescendingSpecificity 11・useTemplate 10・noAssignInExpressions 5・useIterableCallbackReturn 5 …)           |
| tsc --checkJs            | 2      | 714 件(app.mjs 346・orbits.mjs 171・smoke.cjs 103・sky.mjs 73・story.mjs 12・bgm-smoke.cjs 9。TS7005 260・TS7006 146・TS2531 113・TS18047 73・TS2339 53 …)                             |

## 子 Issue ごとの件数

| 子  | ファイル                                                  | 整形             | lint           | 型      |
| --- | --------------------------------------------------------- | ---------------- | -------------- | ------- |
| #32 | scripts/bgm-smoke.cjs・scripts/smoke.cjs                  | Biome 2          | Biome 15       | tsc 112 |
| #33 | web/app.mjs・web/bgm.mjs                                  | Biome 1          | Biome 3        | tsc 346 |
| #34 | web/orbits.mjs・web/sky.mjs・web/story.mjs                | Biome 3          | Biome 4        | tsc 256 |
| #35 | scripts/bgm_bake.py                                       | 0                | Ruff 1(INP001) | mypy 0  |
| #36 | bgm_gen.py・check-size.py・local-test.py・theory-check.py | Ruff 2           | Ruff 59        | mypy 23 |
| #37 | aberration・courier・courier_web・gif(.c/.h)              | clang-format 349 | clang-tidy 119 | cc 0    |
| #38 | main・orbit・relativity・render(.c/.h)・rider.c           | clang-format 285 | clang-tidy 110 | cc 0    |

#33 は件数が多いが大半が DOM の要素の null と注釈の無い変数(TS7005・TS2531・TS18047)で、要素を引く関数 1 つと JSDoc で直せる量と見て分けない。
C の #39〜#43 の件数は各 Issue で数える(#43 の theory_figs.c は clang-format 475・clang-tidy 68)。

#43 の診断(2026-12-06、#39〜#42 の後の m78/style-c42。生ログは git 管理外の `test-results/style-c43/`): `tests/theory_figs.c`(34 関数)は
clang-format 477 か所、clang-tidy 68 件(readability-braces-around-statements 29・bugprone-float-loop-counter 19・
clang-analyzer FloatLoopCounter 12・cert-err33-c 7・bugprone-easily-swappable-parameters 1)、cc 0。
変更が 300 行を超えるので、機械的な整形と波括弧を #56、残る 39 件(浮動小数の for 15 関数・戻り値 4 関数・periapsis の引数)を #57 に分けた。

## 補助形式の実測(#44、2026-12-06、main `d6bd8b9`。生ログは git 管理外の `test-results/style-c44/`)

C・Python・JavaScript の子(#32〜#43・#56・#57)が済んだ後に、ソース以外の追跡形式を実物の道具で測った。直しは表の子で行う。

| 形式             | 対象                                                                                          | 道具(測った版)                                                     | 件数                                                  | 子  |
| ---------------- | --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ | ----------------------------------------------------- | --- |
| HTML・CSS        | web/index.html・web/style.css                                                                 | Biome 2.6.10(`npm run lint`)                                       | 31(index.html a11y 19・style.css 12)と整形 1          | #59 |
| JSON(ルート)     | test-inventory.json・test-plan.json・test-trace.json                                          | Biome 2.6.10                                                       | 整形 3                                                | #59 |
| JSON(docs)       | docs の 8 本(Biome の includes の外)                                                          | Biome 2.6.10(対象を全 JSON にした一時設定)                         | 整形 7(validation.json は 0)。生成物 6・手書き 2      | #60 |
| YAML             | .github の 2 本                                                                               | yamllint 1.38.0                                                    | 3(document-start 2・truthy 1)                         | #61 |
| Markdown(生成)   | docs/theory/figures/values.md・docs/bgm/gate.md                                               | markdownlint-cli2 0.24.2・Prettier 3.10.2                          | 330 と整形 2 本                                       | #61 |
| Markdown(手書き) | 14 本(AGENTS.md は CLAUDE.md の symlink)                                                      | markdownlint-cli2 0.24.2・Prettier 3.10.2                          | 547(MD013 と MD060 が大半)と整形 9 本                 | #62 |
| Dockerfile       | Dockerfile                                                                                    | hadolint 2.15.1                                                    | 1(DL3008)                                             | #63 |
| Makefile         | Makefile                                                                                      | checkmake 0.3.2                                                    | 4(maxbodylength)                                      | #63 |
| CMake            | tests/ctest/CMakeLists.txt                                                                    | gersemi(Python 3.13 で実行。3.14 では依存の組み立てに Rust が要る) | 整形の違いあり                                        | #63 |
| その他           | LICENSE・.gitignore・.dockerignore・.python-version・.clang-format・.clang-tidy・docs/run.csv | —                                                                  | 検査の道具の対象外(文章・設定・`make plots` の生成物) | —   |

## 振る舞いの一致の確かめ方

- C: `make test`(CI と同じ)と、直す前後で端末版・試験・bench の全出力(`--headless`・`--gif`・`--orbit`・`--sky`・`--trace` 3 本・`theory_figs`・`story_bench` の JSON、各試験の stdout)を `cmp` で比べる。
- JavaScript: `make smoke`(WASM と native の trace の一致、390×844 と 844×390 の実測、画面の撮影)と `node scripts/bgm-smoke.cjs`。
- Python: `make theory-check` と `python3 scripts/check_size.py`(#36 で改名、旧 check-size.py)の出力・終了値を直す前と `cmp` で比べ、`make test-unit` を通す。

## 直した結果

| 子  | ファイル                                                        | 直す前                                                           | 直した後 | 振る舞いの一致                                                                                                                                                                                                                                      |
| --- | --------------------------------------------------------------- | ---------------------------------------------------------------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| #32 | scripts/smoke.cjs・scripts/bgm-smoke.cjs                        | Biome 17 / tsc 112                                               | 0 / 0    | `make smoke` 160 checks・exit 0 で前後同じ(WASM と native の一致・ブラックホール・窓・実演・撮影の一覧が validation.json で同じ。手と鍵盤で飛ぶ旅の数値は直す前どうしでも毎回違う)。bgm-smoke も exit 0                                             |
| #35 | scripts/bgm_bake.py                                             | Ruff 1 / mypy 0                                                  | 0 / 0    | `scripts/__init__.py` を置いただけ                                                                                                                                                                                                                  |
| #36 | bgm_gen.py・check_size.py・local_test.py・theory_check.py(改名) | Ruff 61 / mypy 23                                                | 0 / 0    | theory-check と check_size の出力・終了値が cmp で同じ。`make test-unit` 8 件 pass。local_test の使い方の文言は改名に合わせてファイル名だけ変わる                                                                                                   |
| #33 | web/app.mjs・web/bgm.mjs                                        | Biome 4 / tsc 346                                                | 0 / 0    | `make smoke` 160 checks・exit 0 で前後同じ(#32 と同じ項目)。bgm-smoke も exit 0。型だけの web/physics.d.mts を足した                                                                                                                                |
| #34 | web/orbits.mjs・web/sky.mjs・web/story.mjs                      | Biome 7 / tsc 256                                                | 0 / 0    | 同上。これで tsc --checkJs は全体で 0                                                                                                                                                                                                               |
| #37 | aberration・courier・courier_web・gif(.c/.h)                    | clang-format 349 / clang-tidy 119                                | 0 / 0    | 端末版・試験・bench・theory_figs の全出力 57 ファイル(CSV・SVG・GIF・物語の 3 表・各試験の stdout)が diff -r で同じ。make smoke も同じ。引数の取り違えは CourierInput・AbBand、gif は姉妹の repo の同じ符号化器の直しと同じ差分                     |
| #38 | main・orbit・relativity・render(.c/.h)・rider.c                 | clang-format 285 / clang-tidy 110                                | 0 / 0    | 同上。_POSIX_C_SOURCE は Makefile の POSIX に移した。Event・RenderTrail・OrbitStart(so_reset の外向きの形は WASM のため数のまま)                                                                                                                    |
| #39 | rider.h・schwarzschild・skyview・svg(.c/.h)・courier_policy.h   | clang-format 272 / clang-tidy 98                                 | 0 / 0    | 全出力 57 ファイルが diff -r で同じ。make smoke 160 checks で origin/main と同じ。GeoField・GeoApsides・URange・Direction・MapPoint・PlotLabels・XYFrame、XYSeries は詰め物の無い順                                                                 |
| #40 | courier_run.h・story_bench.c・test_aberration.c                 | clang-format 254 / clang-tidy 95                                 | 0 / 0    | 同上(試験だけ)。TripJob・Choices、3 つの表は書き込みの失敗で exit 1、浮動小数の for は同じ増分の while                                                                                                                                              |
| #41 | test_courier・test_gif・test_relativity・test_rider             | clang-format 205 / clang-tidy 87                                 | 0 / 0    | 同上。test_gif の雑音は試験の中の線形合同の列(どの C ライブラリでも同じ画素)                                                                                                                                                                        |
| #42 | test_schwarzschild.c                                            | clang-format 103 / clang-tidy 32                                 | 0 / 0    | 同上。Stepping                                                                                                                                                                                                                                      |
| #56 | theory_figs.c(整形と波括弧)                                     | clang-format 477 / clang-tidy 29                                 | 0 / 0    | 28 図と値の表を含む全出力 57 ファイルが diff -r で同じ                                                                                                                                                                                              |
| #57 | theory_figs.c(残り)                                             | clang-tidy 39                                                    | 0        | 同上。values.md の書き込みの失敗で exit 1。これで clang-tidy は全体で 0                                                                                                                                                                             |
| #59 | web/index.html・web/style.css・ルートの JSON 3 本               | Biome 31 と整形 4                                                | 0        | 5 つの画面の大きさと 2 つの状態で全要素の計算済みスタイルと箱が前後同じ(style.css の並べ替え)。index.html は名前付きの div を section、ボタンの組を fieldset に。`make smoke` 160 checks で validation.json の決まった値が同じ。bgm-smoke も exit 0 |
| #60 | docs の JSON 8 本(Biome の対象に追加)                           | 整形 7                                                           | 0        | 生成器が Biome の形で書く: story_bench の 3 表は元を Biome で整形した物とバイト一致(make story-check)、bgm の 2 本は中身が同じ。docs/narrative だけ幅 320・括弧内の空白なし(1 行 1 行を照らすため)                                                  |
| #61 | YAML 2 本・生成される Markdown 2 本                             | yamllint 3・markdownlint 330 と整形 2                            | 0        | YAML は先頭に `---`。theory_figs.c と bgm_bake.py が列を揃えて書き、出力が元の表を Prettier で整形した物とバイト一致(28 枚の SVG も同じ)                                                                                                            |
| #62 | 手書きの Markdown 13 本(AGENTS.md は CLAUDE.md の symlink)      | markdownlint 547 と整形 9                                        | 0        | 空白を除いた文が前後で同じ(違いは強調の記号 2 か所と、太字に読まれていた `scripts/__init__.py` を引用にした 1 か所)。theory_check.py が揃えた表を読み、theory-check の出力が同じ                                                                    |
| #63 | Dockerfile・Makefile・tests/ctest/CMakeLists.txt                | hadolint 1・checkmake 4(lint の本体を含めると 5)・gersemi の整形 | 0        | build-essential=12.12(Debian 13)。test・story-check は繰り返しで最初の失敗で止まり、make plots の生成物の差 0、make test-unit が通る。CMake は空白を除いて前後同じ                                                                                  |

## 全体の検収(#45、2026-12-07、m78/style-c45。生ログは git 管理外の `test-results/style-c45b/`)

子 #31〜#44・#56・#57・#59〜#63 は全部閉じた(PR #46〜#58・#64・#65・#67・#68)。#45 で、残っていた YAML の設定 2 本(.clang-format・.clang-tidy)と TOML(pyproject.toml)を検査に入れた。

| 追跡しているファイル(164 件)                                   | 件数 | 道具                                                                                                                                              |
| -------------------------------------------------------------- | ---- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| C(`.c`・`.h`)                                                  | 32   | clang-format・clang-tidy・cc -Werror                                                                                                              |
| Python                                                         | 6    | Ruff format・Ruff・mypy strict                                                                                                                    |
| JavaScript・TypeScript の型(`.mjs`・`.cjs`・`.d.ts`・`.d.mts`) | 9    | Biome・tsc --checkJs                                                                                                                              |
| HTML・CSS                                                      | 2    | Biome                                                                                                                                             |
| JSON                                                           | 16   | Biome(docs/narrative は幅 320)                                                                                                                    |
| Markdown                                                       | 16   | Prettier・markdownlint-cli2(AGENTS.md は CLAUDE.md の symlink)                                                                                    |
| YAML                                                           | 6    | Prettier・yamllint -s                                                                                                                             |
| TOML                                                           | 1    | tombi                                                                                                                                             |
| CMake・Dockerfile・Makefile                                    | 3    | gersemi・hadolint・checkmake                                                                                                                      |
| 生成物                                                         | 36   | 対象外: SVG 34 は make plots・make theory-figs、docs/run.csv は make plots、uv.lock は uv lock が書く(どれも再生成の出力が前と同じことを確かめた) |
| バイナリ                                                       | 33   | 対象外: jpg 22・png 6・ogg 4・gif 1                                                                                                               |
| その他の文章・設定                                             | 4    | 対象外: LICENSE・.gitignore・.dockerignore・.python-version(検査の道具が無い)                                                                     |

| 検査(対象を絞らない)                                                                                                                                                                            | 結果                                                                                                                                            |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `make fmt` の後の `git status`                                                                                                                                                                  | 差分 0                                                                                                                                          |
| `make check-style`(= `make lint` と `make typecheck`)                                                                                                                                           | exit 0                                                                                                                                          |
| 抑制コメント(noqa・type: ignore・eslint-disable・biome-ignore・@ts-ignore・NOLINT・prettier-ignore・markdownlint-disable・yamllint disable・hadolint ignore など)と ignore ファイル・設定の除外 | 0                                                                                                                                               |
| `make test`・`make bench`・`make plots`・`make story-check`・`make theory-check`・`make theory-figs`                                                                                            | exit 0。plots と theory-figs の後の差分 0                                                                                                       |
| `make smoke`                                                                                                                                                                                    | exit 0、160 checks。validation.json の checks・WASM と native の一致(38 行)・黒穴・窓・実演・撮影の一覧・エラー 0・外部要求 0 が #18 の前と同じ |
| `node scripts/bgm-smoke.cjs`                                                                                                                                                                    | exit 0                                                                                                                                          |
| `make check`(tm test の unit・trace・perf・e2e)                                                                                                                                                 | pass、16 件。JUnit と `test-results/summary.json` に保存                                                                                        |

出力の比較: #18 の前(main `ad95515`)と後で、端末版の CSV・SVG・GIF、3 本の trace、理論の図 28 枚、物語の play-order と tension、各試験の標準出力が diff -r で同じ。
違うのは 3 つで、どれも中身は同じ: values.md と ablation.json は前の出力を Prettier・Biome で整形した物とバイト一致、test_courier の標準出力は選択の見出しの探し方の表示(`"gate": {"paths"` → `"gate": {`)だけ。
