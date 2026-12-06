#ifndef SVG_H
#define SVG_H

typedef struct {
    const char *name;
    const float *y;
    const char *color;
} Series;

/* The words of a line chart: the title and the labels of the two axes. */
typedef struct {
    const char *title, *xlabel, *ylabel;
} PlotLabels;

/* Write a self-contained line chart. Returns 0 on success. */
int svg_plot(const char *path, PlotLabels labels, const float *x, int count, const Series *series,
             int nseries);

/* A curve in the plane with its own points (orbits, light rays). dashed: 0 solid, 1 dashed. */
typedef struct {
    const char *name;
    const float *x, *y;
    const char *color;
    int count;
    int dashed;
} XYSeries;

/* A circle about the origin (horizon, photon sphere, innermost stable orbit).
 * fill: 0 outline, 1 filled. */
typedef struct {
    const char *name;
    double r;
    const char *color;
    int fill;
} Ring;

/* The frame of a square chart: the title, the unit of both axes and the half-width of the axes. */
typedef struct {
    const char *title, *unit;
    double extent;
} XYFrame;

/* Write a square chart with equal axes from -extent to extent, curves clipped to the frame.
 * Returns 0 on success. */
int svg_xy(const char *path, XYFrame frame, const XYSeries *series, int nseries, const Ring *rings,
           int nrings);

#endif
