import pytest

from services.rng import SeededRNG


def test_seeded_rng_is_deterministic():
    rng_a = SeededRNG("test-seed-42")
    rng_b = SeededRNG("test-seed-42")
    values_a = [rng_a.next() for _ in range(10)]
    values_b = [rng_b.next() for _ in range(10)]
    assert values_a == values_b


def test_pick_weighted_respects_distribution():
    rng = SeededRNG("weighted-test")
    weights = {"Common": 80, "Rare": 20}
    results = {key: 0 for key in weights}
    for _ in range(1000):
        results[rng.pick_weighted(weights)] += 1
    assert results["Common"] > results["Rare"]


def test_pick_from_pool_with_weights():
    rng = SeededRNG("pool-test")
    items = ["a", "b", "c"]
    weights = [1.0, 1.0, 8.0]
    counts = {item: 0 for item in items}
    for _ in range(2000):
        counts[rng.pick_from_pool(items, weights)] += 1
    assert counts["c"] > counts["a"]
    assert counts["c"] > counts["b"]
