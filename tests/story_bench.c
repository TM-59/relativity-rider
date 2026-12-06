/* Story bench: flies "The Long Echo" with a human-like pilot and writes
 *   docs/narrative/play-order.json  scenes in the order they opened, per seed
 *   docs/narrative/ablation.json    story numbers on/off, one beat off, each choice path
 *   docs/narrative/tension.json     per-leg crises and failures, one row per run
 * Usage: story_bench <dir>          write all three files (make story)
 *        story_bench --check <dir>  re-run a few rows and require them verbatim in the files (make
 * test) Every run is deterministic. */
#include "courier_run.h"

#include <stdio.h>
#include <stdlib.h>
#include <string.h>

static RunResult run_job(TripJob j)
{
    RunResult r;
    run_trip(j, &r);
    return r;
}

/* ------------------------------------------------------------------ rows */
static const char *ending_id(int e)
{
    return e == 0 ? "end-waited" : e == 1 ? "end-turned" : "none";
}

static void play_row(char *buf, size_t cap, int i, const RunResult *r)
{
    Choices ch = play_choices(i);
    size_t n = (size_t)snprintf(
        buf, cap, "{\"seed\": \"%d\", \"choices\": {\"gate\": %d, \"star\": %d}, \"order\": [", i,
        ch.gate, ch.turned);
    for (int k = 0; k < r->order_len; k++) {
        n += (size_t)snprintf(buf + n, cap - n, "%s\"%s\"", k ? ", " : "", SCENE_ID[r->order[k]]);
    }
    n += (size_t)snprintf(buf + n, cap - n, "], \"won\": %s, \"ending\": \"%s\", \"quiet\": [",
                          r->completed ? "true" : "false", ending_id(r->ending));
    int first = 1;
    for (int k = 0; k < r->order_len; k++) {
        int s = r->order[k];
        if (courier_heavy(s) && r->quiet[s]) {
            n += (size_t)snprintf(buf + n, cap - n, "%s\"%s\"", first ? "" : ", ", SCENE_ID[s]);
            first = 0;
        }
    }
    (void)snprintf(buf + n, cap - n, "]}");
}

/* A number to two decimals as Biome prints it: trailing zeros go, one digit stays after the point.
 */
static void two_decimals(char *buf, size_t cap, double v)
{
    (void)snprintf(buf, cap, "%.2f", v);
    size_t n = strlen(buf);
    while (n >= 2 && buf[n - 1] == '0' && buf[n - 2] != '.') {
        buf[--n] = '\0';
    }
}

static void ablation_row(char *buf, size_t cap, int i, const RunResult *r)
{
    char years[32];
    char ship[32];
    char red[32];
    two_decimals(years, sizeof years, r->years);
    two_decimals(ship, sizeof ship, r->ship);
    two_decimals(red, sizeof red, r->red);
    (void)snprintf(buf, cap,
                   "{\"seed\": \"%d\", \"years\": %s, \"ship\": %s, \"red\": %s, \"failures\": %d}",
                   i, years, ship, red, r->failures);
}

static void tension_row(char *buf, size_t cap, int i, int run, const RunResult *r)
{
    Choices ch = tension_choices(run);
    size_t n = (size_t)snprintf(buf, cap,
                                "{\"seed\": \"%d\", \"run\": %d, \"path\": {\"gate\": \"%d\", "
                                "\"star\": \"%d\"}, \"completed\": %s, \"crisis\": [",
                                i, run, ch.gate, ch.turned, r->completed ? "true" : "false");
    for (int k = 0; k < C_LEGS; k++) {
        n += (size_t)snprintf(buf + n, cap - n, "%s%d", k ? ", " : "",
                              r->failure[k] > 0 ? r->failure[k] : r->crisis[k]);
    }
    n += (size_t)snprintf(buf + n, cap - n, "], \"failure\": [");
    for (int k = 0; k < C_LEGS; k++) {
        n += (size_t)snprintf(buf + n, cap - n, "%s%d", k ? ", " : "", r->failure[k]);
    }
    (void)snprintf(buf + n, cap - n, "]}");
}

/* ------------------------------------------------------------------ arms */
enum { ARM_ON, ARM_OFF, ARM_PAD, ARM_DEPOT, ARM_DUST, ARM_SILENCE, ARM_CALIB, ARM_WAIT, ARMS };
static const unsigned ARM_EFFECTS[ARMS] = {
    CE_ALL, 0u,    CE_ALL & ~CE_PAD, CE_ALL & ~CE_CACHE, CE_ALL & ~CE_DUST, CE_ALL & ~CE_SILENCE,
    CE_ALL, CE_ALL};
static const int ARM_GATE[ARMS] = {
    DEFAULT_GATE, DEFAULT_GATE, DEFAULT_GATE, DEFAULT_GATE, DEFAULT_GATE, DEFAULT_GATE, 0,
    DEFAULT_GATE};
static const int ARM_WAITED[ARMS] = {DEFAULT_TURNED, DEFAULT_TURNED, DEFAULT_TURNED, DEFAULT_TURNED,
                                     DEFAULT_TURNED, DEFAULT_TURNED, DEFAULT_TURNED, 0};

static TripJob ablation_job(int arm, int i)
{
    return (TripJob){ablation_key(i), ARM_EFFECTS[arm], ARM_GATE[arm], ARM_WAITED[arm]};
}
static TripJob play_job(int i)
{
    Choices ch = play_choices(i);
    return (TripJob){play_key(i), CE_ALL, ch.gate, ch.turned};
}
static TripJob tension_job(int i, int run)
{
    Choices ch = tension_choices(run);
    return (TripJob){tension_key(i, run), CE_ALL, ch.gate, ch.turned};
}

/* ------------------------------------------------------------------ full output */
static FILE *open_out(const char *dir, const char *name)
{
    char path[512];
    (void)snprintf(path, sizeof path, "%s/%s", dir, name);
    FILE *f = fopen(path, "w");
    if (!f) {
        (void)fprintf(stderr, "cannot write %s\n", path);
        exit(1);
    }
    return f;
}

/* Finish one table: a failed write anywhere in it, or a failed close, ends the bench with 1. */
static void close_out(FILE *f, const char *name)
{
    int bad = ferror(f) != 0;
    if (fclose(f) != 0 || bad) {
        (void)fprintf(stderr, "cannot write %s\n", name);
        exit(1);
    }
}

static void write_rows(FILE *f, const char *indent, const RunResult *res, int arm)
{
    char row[256];
    for (int i = 0; i < ABLATION_SEEDS; i++) {
        ablation_row(row, sizeof row, i, &res[arm * ABLATION_SEEDS + i]);
        (void)fprintf(f, "%s%s%s\n", indent, row, i + 1 < ABLATION_SEEDS ? "," : "");
    }
}

static void write_arm_pair(FILE *f, const char *name, const RunResult *res, int off, int last)
{
    (void)fprintf(f, "    \"%s\": {\n      \"on\": [\n", name);
    write_rows(f, "        ", res, ARM_ON);
    (void)fprintf(f, "      ],\n      \"off\": [\n");
    write_rows(f, "        ", res, off);
    (void)fprintf(f, "      ]\n    }%s\n", last ? "" : ",");
}

/* One choice: path 0 is the arm that takes the other branch, path 1 the default arm. */
static void write_choice(FILE *f, const char *name, const RunResult *res, int path0, int last)
{
    (void)fprintf(f, "    \"%s\": {\n      \"paths\": {\n        \"0\": [\n", name);
    write_rows(f, "          ", res, path0);
    (void)fprintf(f, "        ],\n        \"1\": [\n");
    write_rows(f, "          ", res, ARM_ON);
    (void)fprintf(f, "        ]\n      }\n    }%s\n", last ? "" : ",");
}

static const char *GEN = "tests/story_bench.c (make story)";
static const char *POLICY = "A pilot who reads the panel, not the code: holds Burn toward the "
                            "marker until the brake-distance readout reaches the "
                            "distance left (6 % short to 14 % past it) or, while Oren's echo is "
                            "on, until he calls 'turn now'; keeps the thumb on "
                            "0-2 frames too long, coasts 0-5 frames, then holds Brake to rest and "
                            "plans a fresh approach from where it stopped. "
                            "Waiting for the tanker, it brakes until the speed reads below "
                            "0.004-0.02 c and cuts the engine. It does not smooth "
                            "the wobbling readout. Its hand comes from the run's own stirred seed, "
                            "re-drawn per leg. Choices follow the path field.";

static int write_all(const char *dir)
{
    int np = PLAY_SEEDS, na = ARMS * ABLATION_SEEDS, nt = TENSION_SEEDS * TENSION_RUNS;
    RunResult *res = calloc((size_t)np + (size_t)na + (size_t)nt, sizeof *res);
    if (!res) {
        return 1;
    }
    for (int i = 0; i < np; i++) {
        res[i] = run_job(play_job(i));
    }
    for (int a = 0; a < ARMS; a++) {
        for (int i = 0; i < ABLATION_SEEDS; i++) {
            res[np + a * ABLATION_SEEDS + i] = run_job(ablation_job(a, i));
        }
    }
    for (int i = 0; i < TENSION_SEEDS; i++) {
        for (int k = 0; k < TENSION_RUNS; k++) {
            res[np + na + i * TENSION_RUNS + k] = run_job(tension_job(i, k));
        }
    }
    char row[1024];

    FILE *f = open_out(dir, "play-order.json");
    (void)fprintf(
        f,
        "{\n  \"version\": 1,\n  \"generator\": \"%s\",\n  \"note\": \"Scenes open at fixed "
        "progress points: the start of the trip and the end of a leg. "
        "gate 0 = wait at the Gate for the calibration echo, 1 = go on now; star 0 = wait for "
        "the tanker, 1 = turn for home now. quiet lists the heavy scenes "
        "shown with no 'marker reached' banner raised before the next frame of flight. Do not "
        "edit by hand.\",\n  \"seeds\": [\n",
        GEN);
    for (int i = 0; i < np; i++) {
        play_row(row, sizeof row, i, &res[i]);
        (void)fprintf(f, "    %s%s\n", row, i + 1 < np ? "," : "");
    }
    (void)fprintf(f, "  ]\n}\n");
    close_out(f, "play-order.json");

    const RunResult *ab = res + np;
    f = open_out(dir, "ablation.json");
    (void)fprintf(
        f,
        "{\n  \"version\": 1,\n  \"generator\": \"%s\",\n  \"note\": \"Same %d seeds in every "
        "arm. on = all story numbers, going on from the Gate and turning for home at once; "
        "off = scenes still open but every story number is neutral; beats = only that scene's "
        "numbers removed; choices = one choice fixed per path, "
        "the other at its default. Do not edit by hand.\",\n",
        GEN, ABLATION_SEEDS);
    (void)fprintf(
        f, "  \"metrics\": {\n"
           "    \"years\": {\"better\": \"lower\", \"kind\": \"outcome\", \"felt\": \"screen\", "
           "\"label\": \"Earth years on Oren's clock when Vela lands at home (shown on his clock "
           "card); every year is flown or waited on the marker, no flat additions\"},\n"
           "    \"ship\": {\"better\": \"lower\", \"kind\": \"outcome\", \"felt\": \"screen\", "
           "\"label\": \"ship years on Vela's own clock when she lands (shown on her clock card): "
           "the part of her life the trip took\"},\n"
           "    \"red\": {\"better\": \"lower\", \"kind\": \"outcome\", \"felt\": \"screen\", "
           "\"label\": \"ship years flown with the tank gauge in the red (below 1.2 of rapidity); "
           "an empty tank stops the engine until help comes\"},\n"
           "    \"failures\": {\n      \"better\": \"lower\",\n      \"kind\": \"outcome\",\n"
           "      \"felt\": \"screen\",\n      \"label\": \"failures on the way (counted on "
           "screen): a dry tank (a drone "
           "drifts out to you, or after the silence Kestrel's tug drags you back to the start of "
           "the leg), a tow after flying 0.8 ly past the marker or 9 ship years in one leg, or "
           "the tanker's clamp glancing off\"\n    }\n"
           "  },\n  \"effects\": {\n    \"on\": [\n");
    write_rows(f, "      ", ab, ARM_ON);
    (void)fprintf(f, "    ],\n    \"off\": [\n");
    write_rows(f, "      ", ab, ARM_OFF);
    (void)fprintf(f, "    ]\n  },\n  \"beats\": {\n");
    write_arm_pair(f, "pad", ab, ARM_PAD, 0);
    write_arm_pair(f, "depot", ab, ARM_DEPOT, 0);
    write_arm_pair(f, "dust", ab, ARM_DUST, 0);
    write_arm_pair(f, "silence", ab, ARM_SILENCE, 1);
    (void)fprintf(f, "  },\n  \"choices\": {\n");
    write_choice(f, "gate", ab, ARM_CALIB, 0);
    write_choice(f, "star", ab, ARM_WAIT, 1);
    (void)fprintf(f, "  }\n}\n");
    close_out(f, "ablation.json");

    const RunResult *tn = res + np + na;
    f = open_out(dir, "tension.json");
    (void)fprintf(f, "{\n  \"version\": 1,\n  \"generator\": \"%s\",\n  \"policy\": \"%s\",\n", GEN,
                  POLICY);
    (void)fprintf(
        f,
        "  \"crisis\": \"the tank gauge in the red (below 1.2) at any moment in the leg, or a "
        "failure (a failure counts as a crisis)\",\n"
        "  \"failure\": \"the tank ran dry and a drone or Kestrel's tug had to come, the "
        "rocket flew 0.8 ly past the marker or "
        "took 9 ship years over one leg, or the tanker's clamp glanced off\",\n"
        "  \"segments\": [\"Earth to the Gate\", \"out to the Depot\", \"through the dust to "
        "Kestrel\", \"back to the Depot\", \"the last leg home\"],\n"
        "  \"note\": \"%d seeds x %d runs; every run has its own stirred seed; the path comes "
        "from the run number.\",\n  \"seeds\": [\n",
        TENSION_SEEDS, TENSION_RUNS);
    for (int i = 0; i < nt; i++) {
        tension_row(row, sizeof row, i / TENSION_RUNS, i % TENSION_RUNS, &tn[i]);
        (void)fprintf(f, "    %s%s\n", row, i + 1 < nt ? "," : "");
    }
    (void)fprintf(f, "  ]\n}\n");
    close_out(f, "tension.json");

    double sec = 0;
    for (int i = 0; i < ABLATION_SEEDS; i++) {
        sec += ab[i].years;
    }
    printf("story bench: %d runs; mean trip %.2f Earth years (default path)\n", np + na + nt,
           sec / ABLATION_SEEDS);
    free(res);
    return 0;
}

/* ------------------------------------------------------------------ check mode */
static char *slurp(const char *dir, const char *name)
{
    char path[512];
    (void)snprintf(path, sizeof path, "%s/%s", dir, name);
    FILE *f = fopen(path, "rb");
    if (!f) {
        (void)fprintf(stderr, "missing %s\n", path);
        exit(1);
    }
    if (fseek(f, 0, SEEK_END) != 0) {
        exit(1);
    }
    long size = ftell(f);
    if (size < 0 || fseek(f, 0, SEEK_SET) != 0) {
        exit(1);
    }
    /* calloc leaves the byte after the text at 0: the buffer is a string once read. */
    char *buf = calloc((size_t)size + 1, 1);
    if (!buf || fread(buf, 1, (size_t)size, f) != (size_t)size) {
        exit(1);
    }
    (void)fclose(f); /* read only: the text is already in buf */
    return buf;
}

static int check(const char *dir)
{
    int failures = 0;
    /* [seed] every pilot key in the bench is distinct (paired arms share a seed by design). */
    enum { NK = PLAY_SEEDS + ABLATION_SEEDS + TENSION_SEEDS * TENSION_RUNS };
    uint64_t keys[NK];
    int k = 0;
    for (int i = 0; i < PLAY_SEEDS; i++) {
        keys[k++] = play_key(i);
    }
    for (int i = 0; i < ABLATION_SEEDS; i++) {
        keys[k++] = ablation_key(i);
    }
    for (int i = 0; i < TENSION_SEEDS; i++) {
        for (int r = 0; r < TENSION_RUNS; r++) {
            keys[k++] = tension_key(i, r);
        }
    }
    /* Each key that repeats an earlier one is one duplicate (as the neighbours of a sorted list).
     */
    for (int i = 1; i < NK; i++) {
        int repeated = 0;
        for (int j = 0; j < i && !repeated; j++) {
            repeated = keys[j] == keys[i];
        }
        if (repeated) {
            (void)fputs("[seed] duplicate run key\n", stderr);
            failures++;
        }
    }

    enum { CHECKS = 8 };
    TripJob jobs[CHECKS] = {play_job(0),
                            play_job(PLAY_SEEDS - 1),
                            ablation_job(ARM_ON, 0),
                            ablation_job(ARM_OFF, 0),
                            ablation_job(ARM_CALIB, ABLATION_SEEDS - 1),
                            ablation_job(ARM_WAIT, ABLATION_SEEDS - 1),
                            tension_job(0, 0),
                            tension_job(TENSION_SEEDS - 1, TENSION_RUNS - 1)};
    char *play = slurp(dir, "play-order.json"), *abl = slurp(dir, "ablation.json"),
         *ten = slurp(dir, "tension.json");
    char row[1024];
    /* How many times each re-run row must appear: the default arm is reused by every beat and as
     * one path of each choice. */
    static const int copies[CHECKS] = {1, 1, 7, 1, 1, 1, 1, 1};
    for (int i = 0; i < CHECKS; i++) {
        RunResult r = run_job(jobs[i]);
        const char *hay, *file;
        if (i < 2) {
            play_row(row, sizeof row, i ? PLAY_SEEDS - 1 : 0, &r);
            hay = play;
            file = "play-order";
        } else if (i < 6) {
            ablation_row(row, sizeof row, i < 4 ? 0 : ABLATION_SEEDS - 1, &r);
            hay = abl;
            file = "ablation";
        } else {
            tension_row(row, sizeof row, i == 6 ? 0 : TENSION_SEEDS - 1,
                        i == 6 ? 0 : TENSION_RUNS - 1, &r);
            hay = ten;
            file = "tension";
        }
        int found = 0;
        for (const char *c = hay; (c = strstr(c, row)); c++) {
            found++;
        }
        if (found != copies[i]) {
            (void)fprintf(stderr, "[bench] %s.json does not match the code (%d of %d copies): %s\n",
                          file, found, copies[i], row);
            failures++;
        }
    }
    free(play);
    free(abl);
    free(ten);
    if (failures) {
        (void)fprintf(stderr, "story bench check: %d failure(s); run make story to regenerate\n",
                      failures);
        return 1;
    }
    puts("story bench check: 8 re-run rows match docs/narrative; all run seeds distinct");
    return 0;
}

int main(int argc, char **argv)
{
    if (argc == 3 && strcmp(argv[1], "--check") == 0) {
        return check(argv[2]);
    }
    if (argc == 2) {
        return write_all(argv[1]);
    }
    (void)fputs("usage: story_bench <dir> | story_bench --check <dir>\n", stderr);
    return 2;
}
