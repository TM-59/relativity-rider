#include "render.h"

#include <math.h>

#define LY_PER_COL 0.25
#define YR_PER_ROW 0.5
#define ROCKET_ROW (RENDER_ROWS - 6)

static void put(char g[RENDER_ROWS][RENDER_COLS], const Rocket *c, Event at, char ch)
{
    int col = RENDER_COLS / 2 + (int)lround((at.x - c->x) / LY_PER_COL);
    int row = ROCKET_ROW - (int)lround((at.t - c->t) / YR_PER_ROW);
    if (col >= 0 && col < RENDER_COLS && row >= 0 && row < RENDER_ROWS) {
        g[row][col] = ch;
    }
}

size_t render_frame(const Rocket *r, RenderTrail trail, double dest_x, char *buf, size_t cap)
{
    if (cap < (size_t)(RENDER_COLS + 1) * RENDER_ROWS + 1) {
        return 0;
    }
    char g[RENDER_ROWS][RENDER_COLS];
    for (int i = 0; i < RENDER_ROWS; i++) {
        for (int j = 0; j < RENDER_COLS; j++) {
            g[i][j] = ' ';
        }
    }
    double t_top = r->t + ROCKET_ROW * YR_PER_ROW,
           t_bottom = r->t - (RENDER_ROWS - 1 - ROCKET_ROW) * YR_PER_ROW;
    /* Half-row steps from the bottom row, accumulated as before (not an integer loop: the same
     * rounding of every step keeps the frame byte for byte). */
    double t = t_bottom;
    while (t <= t_top) {
        put(g, r, (Event){t, 0.0}, '|');
        put(g, r, (Event){t, dest_x}, '#');
        if (t > 0.0) {
            put(g, r, (Event){t, t}, '/');
            put(g, r, (Event){t, -t}, '\\');
        }
        t += YR_PER_ROW / 2.0;
    }
    for (int i = 0; i < trail.len; i++) {
        put(g, r, (Event){trail.points[i].t, trail.points[i].x}, '.');
    }
    put(g, r, (Event){r->t, r->x}, '@');
    size_t used = 0;
    for (int i = 0; i < RENDER_ROWS; i++) {
        for (int j = 0; j < RENDER_COLS; j++) {
            buf[used++] = g[i][j];
        }
        buf[used++] = '\n';
    }
    buf[used] = '\0';
    return used;
}
