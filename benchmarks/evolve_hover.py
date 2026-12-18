"""Offline parameter search with OpenEvolve's population and parent selection (0.4.1)."""
import random
import subprocess
from openevolve.config import DatabaseConfig
from openevolve.database import Program, ProgramDatabase


def run(worker):
    population = ProgramDatabase(DatabaseConfig(num_islands=1, random_seed=42))
    rng = random.Random(42)
    tried = set()
    for i in range(16):
        parent = population.sample(0)[0] if i >= 3 else None
        if parent is None:
            count = [0, 64, 256][i]
        else:
            # Mutate one integer locally. No model credentials or network required.
            remaining = set(range(32, 1056, 32)) - tried
            target = int(parent.code) * rng.uniform(0.5, 2.5)
            count = min(remaining, key=lambda n: abs(n - target))
        tried.add(count)
        print(count, file=worker.stdin, flush=True)
        ms = float(worker.stdout.readline())
        population.add(Program(id=str(i), code=str(count), parent_id=parent.id if parent else None,
                               metrics={"combined_score": 1 / ms}))
        print(f"{count:4} buckets: {ms:.3f} ms")
    print("Best bucket count:", population.get_best_program().code)


if __name__ == "__main__":
    with subprocess.Popen(["node", "benchmarks/hover.mjs"], stdin=subprocess.PIPE,
                          stdout=subprocess.PIPE, text=True) as process:
        run(process)
