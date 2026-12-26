#ifndef TWIN_H
#define TWIN_H

/* The twin paradox with a turnaround (handbook S38), c = 1, years and light-years. The traveller
 * leaves Earth at rest, accelerates at `accel` to `cruise`, coasts for an Earth time `coast`,
 * reverses at `accel` to -cruise, coasts for `coast` and stops at Earth. */
typedef struct {
    double accel;  /* proper acceleration [ly/yr^2] */
    double cruise; /* cruise speed, in (0, 1) */
    double coast;  /* Earth time of each coasting leg [yr], at least 0 */
} TwinTrip;

/* What the reunion shows: Earth's time, the traveller's proper time, and where and how fast the
 * traveller ends. ok is 0 for a bad trip. */
typedef struct {
    double earth, traveller, x, v;
    int ok;
} TwinAges;

/* Integrates dx/dt = v, dv/dt = alpha (1 - v^2)^(3/2), dtau/dt = sqrt(1 - v^2) in Earth time with
 * RK4 steps of at most dt, phase by phase. */
TwinAges twin_trip(TwinTrip trip, double dt);

#endif
