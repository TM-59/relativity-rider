/* Thomas precession (handbook S39): src/thomas.c, Fermi-Walker transport round a circle, against
 * -2 pi (gamma - 1) per revolution. Every comparison is written so that NaN fails, and each check
 * counts the comparisons it made so a loop that silently runs zero times fails too. */
#include <math.h>
#include <stdio.h>

#include "../src/thomas.h"

#define PI 3.14159265358979323846

static int failures;

#define CHECK(cond, ...)                                                                           \
    do {                                                                                           \
        if (!(cond)) {                                                                             \
            failures++;                                                                            \
            printf("FAIL %s:%d: ", __FILE__, __LINE__);                                            \
            printf(__VA_ARGS__);                                                                   \
            printf("\n");                                                                          \
        }                                                                                          \
    } while (0)

/* True when got is within the relative tolerance tol of want; false for NaN. */
static int near(double got, double want, double tol)
{
    return fabs(got - want) <= tol * fabs(want);
}

static double expected(ThomasOrbit orbit, int turns)
{
    double v = orbit.speed, gamma = 1.0 / sqrt(1.0 - v * v);
    return remainder(-2.0 * PI * (gamma - 1.0) * turns, 2.0 * PI);
}

static void test_angle_per_revolution(void)
{
    const double speeds[] = {0.1, 0.3, 0.5, 0.7, 0.9};
    int compared = 0;
    for (int i = 0; i < 5; i++) {
        for (int turns = 1; turns <= 3; turns += 2) {
            ThomasOrbit orbit = {speeds[i], 1.0, 2000};
            ThomasSpin s = thomas_spin(orbit, turns);
            double want = expected(orbit, turns);
            CHECK(s.ok, "v %g: refused", speeds[i]);
            CHECK(near(s.angle, want, 1e-6), "v %g, %d turns: angle %.10g, theory %.10g", speeds[i],
                  turns, s.angle, want);
            compared++;
        }
    }
    CHECK(compared >= 10, "compared %d angles, need at least 10", compared);
}

static void test_spin_keeps_its_length(void)
{
    ThomasSpin s = thomas_spin((ThomasOrbit){0.9, 1.0, 2000}, 3);
    CHECK(fabs(s.length - 1.0) <= 1e-8, "length %.12g after three turns", s.length);
}

static void test_slow_limit(void)
{
    ThomasSpin s = thomas_spin((ThomasOrbit){0.01, 1.0, 2000}, 1);
    CHECK(near(s.angle, -PI * 1e-4, 1e-3), "v 0.01: angle %.10g, -pi v^2 %.10g", s.angle,
          -PI * 1e-4);
}

static void test_rejects_bad_orbit(void)
{
    CHECK(!thomas_spin((ThomasOrbit){1.0, 1.0, 2000}, 1).ok, "light speed accepted");
    CHECK(!thomas_spin((ThomasOrbit){0.5, 0.0, 2000}, 1).ok, "zero radius accepted");
    CHECK(!thomas_spin((ThomasOrbit){0.5, 1.0, 3}, 1).ok, "3 steps accepted");
}

int main(void)
{
    test_angle_per_revolution();
    test_spin_keeps_its_length();
    test_slow_limit();
    test_rejects_bad_orbit();
    if (failures) {
        printf("%d failure(s)\n", failures);
        return 1;
    }
    printf("thomas: all tests passed\n");
    return 0;
}
