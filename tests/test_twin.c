/* The twin paradox with a turnaround (handbook S38): src/twin.c, the numerical integral of dtau,
 * against T = 4 sinh(phi)/a + 2 t_c and tau = 4 phi/a + 2 t_c/gamma. Every comparison is written
 * so that NaN fails, and each check counts the comparisons it made so a loop that silently runs
 * zero times fails too. */
#include <math.h>
#include <stdio.h>

#include "../src/relativity.h"
#include "../src/twin.h"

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

/* True when |got - want| <= tol * scale; false for NaN. */
static int near(double got, double want, double scale, double tol)
{
    return fabs(got - want) <= tol * fabs(scale);
}

static void test_ages_match_the_closed_form(void)
{
    const double speeds[] = {0.5, 0.8, 0.9, 0.99}, coasts[] = {0.0, 1.0, 5.0};
    int compared = 0;
    for (int i = 0; i < 4; i++) {
        for (int j = 0; j < 3; j++) {
            TwinTrip trip = {ONE_G, speeds[i], coasts[j]};
            double phi = atanh(speeds[i]), gamma = cosh(phi);
            double earth = 4.0 * sinh(phi) / ONE_G + 2.0 * coasts[j];
            double traveller = 4.0 * phi / ONE_G + 2.0 * coasts[j] / gamma;
            TwinAges got = twin_trip(trip, 1e-3);
            CHECK(got.ok, "v %g coast %g: trip refused", speeds[i], coasts[j]);
            CHECK(near(got.earth, earth, earth, 1e-6), "v %g coast %g: Earth %.10g, theory %.10g",
                  speeds[i], coasts[j], got.earth, earth);
            CHECK(near(got.traveller, traveller, traveller, 1e-6),
                  "v %g coast %g: traveller %.10g, theory %.10g", speeds[i], coasts[j],
                  got.traveller, traveller);
            CHECK(near(got.earth - got.traveller, earth - traveller, earth, 1e-6),
                  "v %g coast %g: age difference %.10g, theory %.10g", speeds[i], coasts[j],
                  got.earth - got.traveller, earth - traveller);
            compared += 3;
        }
    }
    CHECK(compared >= 36, "made %d comparisons, need at least 36", compared);
}

static void test_traveller_comes_home(void)
{
    TwinAges got = twin_trip((TwinTrip){ONE_G, 0.9, 2.0}, 1e-3);
    CHECK(fabs(got.x) <= 1e-6, "ends at x = %g ly", got.x);
    CHECK(fabs(got.v) <= 1e-9, "ends at v = %g", got.v);
    CHECK(got.earth - got.traveller > 0.0, "the traveller is younger (%g)",
          got.earth - got.traveller);
}

static void test_rejects_bad_trip(void)
{
    CHECK(!twin_trip((TwinTrip){ONE_G, 1.0, 0.0}, 1e-3).ok, "light speed accepted");
    CHECK(!twin_trip((TwinTrip){0.0, 0.5, 0.0}, 1e-3).ok, "zero acceleration accepted");
    CHECK(!twin_trip((TwinTrip){ONE_G, 0.5, -1.0}, 1e-3).ok, "negative coast accepted");
}

int main(void)
{
    test_ages_match_the_closed_form();
    test_traveller_comes_home();
    test_rejects_bad_trip();
    if (failures) {
        printf("%d failure(s)\n", failures);
        return 1;
    }
    printf("twin: all tests passed\n");
    return 0;
}
