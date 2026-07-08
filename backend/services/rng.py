"""Seeded pseudo-random number generator for deterministic pack generation."""

from __future__ import annotations


class SeededRNG:
    """Mulberry32-style PRNG isolated behind a service interface."""

    def __init__(self, seed: str | int) -> None:
        self._state = self._hash_seed(seed)

    @staticmethod
    def _hash_seed(seed: str | int) -> int:
        if isinstance(seed, int):
            return seed & 0xFFFFFFFF

        value = 0
        for char in str(seed):
            value = ((value << 5) - value + ord(char)) & 0xFFFFFFFF
        return value or 1

    def next(self) -> float:
        self._state = (self._state + 0x6D2B79F5) & 0xFFFFFFFF
        t = self._state
        t = ((t ^ (t >> 15)) * ((t | 1) & 0xFFFFFFFF)) & 0xFFFFFFFF
        t ^= t + ((t ^ (t >> 7)) * (t | 61) & 0xFFFFFFFF) & 0xFFFFFFFF
        return ((t ^ (t >> 14)) & 0xFFFFFFFF) / 4294967296

    def next_int(self, min_value: int, max_value: int) -> int:
        if min_value > max_value:
            raise ValueError("min_value must be <= max_value")
        return min_value + int(self.next() * (max_value - min_value + 1))

    def pick_weighted(self, weights: dict[str, float]) -> str:
        if not weights:
            raise ValueError("weights must not be empty")

        total = sum(weights.values())
        if total <= 0:
            raise ValueError("total weight must be positive")

        roll = self.next() * total
        cumulative = 0.0
        for key, weight in weights.items():
            cumulative += weight
            if roll <= cumulative:
                return key

        return next(reversed(weights))

    def pick_from_pool(self, items: list, weights: list[float] | None = None):
        if not items:
            raise ValueError("items must not be empty")

        if weights is None:
            index = self.next_int(0, len(items) - 1)
            return items[index]

        if len(weights) != len(items):
            raise ValueError("weights length must match items length")

        total = sum(weights)
        roll = self.next() * total
        cumulative = 0.0
        for item, weight in zip(items, weights):
            cumulative += weight
            if roll <= cumulative:
                return item

        return items[-1]
