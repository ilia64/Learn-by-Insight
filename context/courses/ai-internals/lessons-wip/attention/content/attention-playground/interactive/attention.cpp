// One query, two visible-or-masked keys, two components per vector.
// Indices start at zero. Q, K and V are already projected.
#include <cassert>
#include <cmath>
#include <cstdio>

struct FRow
{
    double Weights[2]{};
    double Output[2]{};
};

FRow Attend(const double (&Query)[2], const double (&Keys)[2][2],
            const double (&Values)[2][2], int LastVisible)
{
    assert(LastVisible == 0 || LastVisible == 1);
    FRow Row{};
    double Scores[2]{};
    for (int I = 0; I <= LastVisible; ++I)
    {
        const double Dot = Query[0] * Keys[I][0] + Query[1] * Keys[I][1];
        Scores[I] = Dot / std::sqrt(2.0);
    }
    // Skipping masked keys leaves their weights exactly zero.
    const double Max = std::fmax(Scores[0], Scores[LastVisible]);
    double Sum = 0.0;
    for (int I = 0; I <= LastVisible; ++I)
    {
        Row.Weights[I] = std::exp(Scores[I] - Max);
        Sum += Row.Weights[I];
    }
    for (int I = 0; I <= LastVisible; ++I)
    {
        Row.Weights[I] /= Sum;
        for (int J = 0; J < 2; ++J)
            Row.Output[J] += Row.Weights[I] * Values[I][J];
    }
    return Row;
}

int main()
{
    const double Q[2][2] = {{0, 1}, {1, 0}};
    const double K[2][2] = {{1.56, 0}, {0, 1}};
    const double V[2][2] = {{8, 0}, {4, 4}};
    const FRow First = Attend(Q[0], K, V, 0);
    const FRow Mouse = Attend(Q[1], K, V, 1);
    assert(First.Output[0] == 8 && First.Output[1] == 0);
    assert(std::abs(Mouse.Output[0] - 7.00335196248) < 1e-9);
    assert(std::abs(Mouse.Output[1] - 0.99664803752) < 1e-9);
    std::printf("weights %.6f %.6f   output %.6f %.6f\n",
                Mouse.Weights[0], Mouse.Weights[1], Mouse.Output[0], Mouse.Output[1]);
}
