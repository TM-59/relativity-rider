CC      ?= cc
CFLAGS  ?= -std=c11 -O2 -Wall -Wextra -Wpedantic -Werror
LDLIBS  += -lm
SRC     := src/relativity.c src/svg.c src/render.c src/gif.c src/schwarzschild.c src/orbit.c src/aberration.c src/skyview.c src/twin.c src/thomas.c
EMCC    ?= emcc
PYTHON  ?= python3
PORT    ?= 4217
# The terminal mode (termios, STDIN_FILENO, nanosleep) of src/main.c is POSIX; the feature macro is
# set here rather than in the source, where it would be a reserved identifier.
POSIX   := -D_POSIX_C_SOURCE=200809L

GEO     := src/schwarzschild.c src/orbit.c
GEO_H   := src/schwarzschild.h src/orbit.h

.PHONY: all test bench story story-check web play smoke plots clean theory-figs theory-check
all: time-rider

time-rider: $(SRC) src/main.c
	$(CC) $(CFLAGS) $(POSIX) -o $@ $^ $(LDLIBS)

test_relativity: $(SRC) tests/test_relativity.c
	$(CC) $(CFLAGS) -o $@ $^ $(LDLIBS)

test_gif: src/gif.c tests/test_gif.c
	$(CC) $(CFLAGS) -o $@ $^ $(LDLIBS)

test_rider: src/relativity.c src/rider.c tests/test_rider.c src/relativity.h src/rider.h
	$(CC) $(CFLAGS) -o $@ $(filter %.c,$^) $(LDLIBS)

test_schwarzschild: src/relativity.c $(GEO) tests/test_schwarzschild.c src/relativity.h $(GEO_H)
	$(CC) $(CFLAGS) -o $@ $(filter %.c,$^) $(LDLIBS)

COURIER   := src/relativity.c src/courier.c
COURIER_H := src/relativity.h src/courier.h tests/courier_policy.h tests/courier_run.h

SKY   := src/aberration.c src/skyview.c
SKY_H := src/aberration.h src/skyview.h

test_thomas: src/thomas.c tests/test_thomas.c src/thomas.h
	$(CC) $(CFLAGS) -o $@ $(filter %.c,$^) $(LDLIBS)

test_twin: src/twin.c tests/test_twin.c src/twin.h src/relativity.h
	$(CC) $(CFLAGS) -o $@ $(filter %.c,$^) $(LDLIBS)

test_aberration: src/relativity.c $(SKY) tests/test_aberration.c src/relativity.h $(SKY_H)
	$(CC) $(CFLAGS) -o $@ $(filter %.c,$^) $(LDLIBS)

test_courier: $(COURIER) tests/test_courier.c $(COURIER_H)
	$(CC) $(CFLAGS) -o $@ $(COURIER) tests/test_courier.c $(LDLIBS)

story_bench: $(COURIER) tests/story_bench.c $(COURIER_H)
	$(CC) $(CFLAGS) -o $@ $(COURIER) tests/story_bench.c $(LDLIBS)

# The story rows are compared byte for byte; the CI runs them with the Debian 13 toolchain of the Dockerfile.
TEST_BINS := test_relativity test_gif test_rider test_schwarzschild test_aberration test_courier test_twin test_thomas
test: $(TEST_BINS) story_bench
	for t in $(TEST_BINS); do ./$$t || exit 1; done
	./story_bench --check docs/narrative

# Rewrites docs/narrative/{play-order,ablation,tension}.json.
story: story_bench
	mkdir -p docs/narrative
	./story_bench docs/narrative

# Regenerates every row into a scratch directory and compares the three files byte for byte.
story-check: story_bench
	rm -rf .story-check && mkdir .story-check
	./story_bench .story-check
	for f in play-order ablation tension; do cmp .story-check/$$f.json docs/narrative/$$f.json || exit 1; done
	rm -rf .story-check

bench: test_rider test_schwarzschild test_aberration
	./test_rider
	@mkdir -p build
	./test_rider --trace > build/native-trace.csv
	./test_schwarzschild --trace > build/orbit-trace.csv
	./test_aberration --trace > build/sky-trace.csv

# Browser observatory: the same C model compiled to WebAssembly (local only, needs emsdk).
web: dist/physics.mjs
	cp web/index.html web/style.css web/app.mjs web/story.mjs web/orbits.mjs web/sky.mjs web/bgm.mjs web/i18n.mjs web/reach.mjs web/hud.mjs web/coach.mjs web/lessons.mjs web/icons.mjs dist/
	mkdir -p dist/bgm dist/art
	cp web/bgm/* dist/bgm/
	cp assets/art/* dist/art/
	$(PYTHON) scripts/check_size.py

dist/physics.mjs: src/relativity.c src/rider.c src/relativity.h src/rider.h src/courier.c src/courier.h src/courier_web.c $(GEO) $(GEO_H) $(SKY) $(SKY_H)
	mkdir -p dist
	$(EMCC) $(CFLAGS) src/relativity.c src/rider.c src/courier.c src/courier_web.c $(GEO) $(SKY) -lm --no-entry -o $@ \
	  -sMODULARIZE=1 -sEXPORT_ES6=1 -sENVIRONMENT=web,node -sFILESYSTEM=0 \
	  -sEXPORTED_FUNCTIONS=_rr_reset,_rr_thrust,_rr_step,_rr_value,_rr_trail_t,_rr_trail_x,_cw_reset,_cw_tick,_cw_answer,_cw_value,_so_reset,_so_step,_so_value,_so_trail_x,_so_trail_y,_so_ntrail_x,_so_ntrail_y,_so_apsis,_so_curve,_so_ncurve,_sv_reset,_sv_value,_sv_star,_sv_curve

play: web
	$(PYTHON) -m http.server $(PORT) --bind 127.0.0.1 --directory dist

smoke: web bench time-rider
	node scripts/smoke.cjs

# Regenerates the CSV and the SVG charts shown in the README.
plots: time-rider
	mkdir -p docs
	./time-rider --headless docs
	./time-rider --gif docs/demo.gif
	./time-rider --orbit docs && ./time-rider --sky docs
	head -c6 docs/demo.gif | grep -q GIF89a

# Regenerates the plotted figures and the measured-values table of docs/theory (one command).
theory_figs: src/relativity.c src/rider.c src/svg.c src/twin.c src/thomas.c $(GEO) $(SKY) tests/theory_figs.c src/twin.h src/thomas.h src/relativity.h src/rider.h src/svg.h $(GEO_H) $(SKY_H)
	$(CC) $(CFLAGS) -o $@ $(filter %.c,$^) $(LDLIBS)

theory-figs: theory_figs
	mkdir -p docs/theory/figures
	./theory_figs docs/theory/figures

# Fails when a statement of docs/theory has no figure, a link is broken, or a referenced function or test is gone.
theory-check:
	$(PYTHON) scripts/theory_check.py

clean:
	rm -f time-rider test_relativity test_gif test_rider test_schwarzschild test_aberration test_courier test_twin test_thomas story_bench theory_figs
	rm -rf build dist

# ---- M61: local-only test standard (~/project-context/rules/test-standard.json) ----
# `make test` above stays the CI gate. `make check` runs every adopted kind through the
# common isolated runner (tm test) and writes git-ignored JUnit + test-results/summary.json.
TM_TEST_PYTHON ?= python3.14
TM_TEST_CMAKE ?= cmake
TM_TEST_CTEST ?= ctest
TM_TEST_NPM_CACHE ?= $(HOME)/.npm
TM_UNIT_BINS := test_relativity test_gif test_rider test_schwarzschild test_aberration test_courier test_twin test_thomas story_bench

.PHONY: test-unit check test-trace test-perf test-e2e tm-ctest tm-deps test-tm-unit test-tm-trace test-tm-perf test-tm-e2e
test-unit:
	$(TM_TEST_PYTHON) scripts/local_test.py unit

check:
	$(TM_TEST_PYTHON) scripts/local_test.py all

test-trace test-perf test-e2e:
	$(TM_TEST_PYTHON) scripts/local_test.py $(@:test-%=%)

tm-ctest:
	mkdir -p test-results
	"$(TM_TEST_CMAKE)" -S tests/ctest -B .tm-ctest >/dev/null

test-tm-unit test-tm-trace: tm-ctest
	$(MAKE) -j1 $(TM_UNIT_BINS)
	"$(TM_TEST_CTEST)" --test-dir .tm-ctest -j 1 -L '^$(@:test-tm-%=%)$$' --output-on-failure --output-junit "$(CURDIR)/test-results/$(@:test-tm-%=%).xml"

test-tm-perf: tm-ctest
	"$(TM_TEST_CTEST)" --test-dir .tm-ctest -j 1 -L '^perf$$' --output-on-failure --output-junit "$(CURDIR)/test-results/perf.xml"

tm-deps:
	@test -n "$(TM_TEST_RUN_ID)" || { echo "Requires isolated tm test" >&2; exit 1; }
	mkdir -p .tm-home && touch .tm-home/user.npmrc .tm-home/global.npmrc
	@test -d node_modules/playwright || npm ci --offline --ignore-scripts --no-audit --no-fund --userconfig="$(CURDIR)/.tm-home/user.npmrc" --globalconfig="$(CURDIR)/.tm-home/global.npmrc" --cache="$(TM_TEST_NPM_CACHE)"

test-tm-e2e: tm-ctest tm-deps
	"$(TM_TEST_CTEST)" --test-dir .tm-ctest -j 1 -L '^e2e$$' --output-on-failure --output-junit "$(CURDIR)/test-results/e2e.xml"

# ---- Formatter, linter and type checker (no ignores) ----
# C: clang-format, clang-tidy (.clang-tidy) and the compiler with -Wall -Wextra -Wpedantic -Werror.
# Python (scripts/*.py): Ruff format, Ruff with every rule, mypy strict. These are pinned by uv.lock.
# JavaScript, CSS, HTML, JSON: Biome (recommended rules, warnings fail) and tsc --checkJs strict,
# pinned by package-lock.json. Markdown and YAML: Prettier, markdownlint-cli2 (package-lock.json) and
# yamllint (uv.lock); a symlink (AGENTS.md -> CLAUDE.md) is checked through its target. CMake: gersemi,
# TOML: tombi (both uv.lock; uv.lock itself is written by `uv lock`).
# TIDY_EXTRA passes -isystem paths when the C library headers are elsewhere.
RUN        = uv run --locked
STYLE_C    = $(shell git ls-files '*.c' '*.h')
STYLE_TU   = $(shell git ls-files '*.c')
STYLE_MD   = $(shell git ls-files -s '*.md' | awk '$$1 != "120000" {print $$4}')
STYLE_YAML = $(shell git ls-files '*.yml' '*.yaml' .clang-format .clang-tidy)
STYLE_CMAKE = $(shell git ls-files '*CMakeLists.txt' '*.cmake')
STYLE_TOML = $(shell git ls-files '*.toml')
TIDY_EXTRA ?=
# Dockerfile and Makefile: hadolint and checkmake, official release binaries (docs/style.md has the
# download and the sha256, checked here). They have no standard formatter.
HADOLINT  ?= $(HOME)/.local/opt/hadolint-2.15.1/hadolint-linux-x86_64
CHECKMAKE ?= $(HOME)/.local/opt/checkmake-0.3.2/checkmake-v0.3.2.linux.amd64
HADOLINT_SHA256  = c7187db94eeeeca956519a6af171adc31453941a1e777961f6e680f697c8c507
CHECKMAKE_SHA256 = e2effb876913f3ee2caef0ba35f6202c5e8a3cd55a077d8d2b9ce2034257b6af
GERSEMI    = $(RUN) gersemi --definitions tests/ctest
.PHONY: fmt fmt-code fmt-docs lint lint-c lint-python lint-web lint-docs lint-toml lint-build
.PHONY: typecheck check-style
fmt: fmt-code fmt-docs
fmt-code:
	$(RUN) clang-format -i $(STYLE_C)
	$(RUN) ruff format scripts
	$(RUN) ruff check --fix scripts
	npm run fmt
fmt-docs:
	npx prettier --log-level warn --write $(STYLE_MD) $(STYLE_YAML)
	$(GERSEMI) -i -- $(STYLE_CMAKE)
	$(RUN) tombi format $(STYLE_TOML)
lint: lint-c lint-python lint-web lint-docs lint-toml lint-build
lint-c:
	$(RUN) clang-format --dry-run --Werror $(STYLE_C)
	$(RUN) clang-tidy $(STYLE_TU) -- -std=c11 -Isrc -Itests $(POSIX) $(TIDY_EXTRA)
lint-python:
	$(RUN) ruff format --check scripts
	$(RUN) ruff check scripts
lint-web:
	npm run lint
lint-docs:
	npx prettier --check $(STYLE_MD) $(STYLE_YAML)
	npx markdownlint-cli2 $(STYLE_MD)
	$(RUN) yamllint -s $(STYLE_YAML)
lint-toml:
	$(RUN) tombi format --check $(STYLE_TOML)
	$(RUN) tombi lint --error-on-warnings $(STYLE_TOML)
lint-build:
	printf '%s  %s\n' $(HADOLINT_SHA256) $(HADOLINT) $(CHECKMAKE_SHA256) $(CHECKMAKE) | sha256sum -c --quiet
	$(HADOLINT) Dockerfile
	$(CHECKMAKE) Makefile
	$(GERSEMI) --check --warnings-as-errors -- $(STYLE_CMAKE)
typecheck:
	for f in $(STYLE_TU); do $(CC) $(CFLAGS) $(POSIX) -Isrc -Itests -fsyntax-only $$f || exit 1; done
	$(RUN) mypy
	npm run typecheck
check-style: lint typecheck
