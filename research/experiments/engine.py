"""Finite-ring recurrence kernels and exact-integer directional readings."""
from math import gcd
from functools import lru_cache

DETERMINISTIC_64 = (2, 325, 9375, 28178, 450775, 9780504, 1795265022)
SCREEN_BASES = (2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37)


def matmul(a, b, modulus):
    columns = tuple(zip(*b))
    return tuple(tuple(sum(x*y for x, y in zip(row, col)) % modulus
                       for col in columns) for row in a)


def identity(d):
    return tuple(tuple(int(i == j) for j in range(d)) for i in range(d))


def companion(row):
    d = len(row)
    return identity(d)[1:] + (tuple(row),)


def block(matrices, modulus, phase=0):
    out = identity(len(matrices[0]))
    for j in range(len(matrices)):
        out = matmul(matrices[(phase+j) % len(matrices)], out, modulus)
    return out


def orbit(seed, matrices, modulus, phase=0, steps=10000):
    """Return first coordinates, transient length and joint phase-state period."""
    state = tuple(x % modulus for x in seed)
    seen = {}
    digits = []
    for i in range(steps + 1):
        key = (phase, state)
        if key in seen:
            return digits, seen[key], i - seen[key]
        if i == steps:
            break
        seen[key] = i
        digits.append(state[0])
        state = tuple(sum(x*y for x, y in zip(row, state)) % modulus
                      for row in matrices[phase])
        phase = (phase+1) % len(matrices)
    return digits, None, None


def directional(digits, base, lengths, directions=(1, -1)):
    """Yield start, signed direction, width and integer. Leading zeros are excluded."""
    widths = set(lengths)
    if not digits or not widths:
        return
    size = len(digits)
    for direction in directions:
        for start in range(size):
            if digits[start] == 0:
                continue
            value = 0
            for j in range(max(widths)):
                value = value * base + digits[(start + direction*j) % size]
                if j+1 in widths:
                    yield start, direction, j+1, value


@lru_cache(maxsize=16384)
def prime_screen(n):
    """A failure proves compositeness; large surviving integers need certificates."""
    if n < 2:
        return False
    for p in SCREEN_BASES:
        if n % p == 0:
            return n == p
    d = n-1
    s = 0
    while d % 2 == 0:
        d //= 2
        s += 1
    bases = DETERMINISTIC_64 if n < 2**64 else SCREEN_BASES
    for a in bases:
        if a % n == 0:
            continue
        t = pow(a, d, n)
        if t in (1, n-1):
            continue
        for _ in range(s-1):
            t = t*t % n
            if t == n-1:
                break
        else:
            return False
    return True


def symmetry(digits, b):
    n = len(digits)
    return [(sign, k, unit)
            for sign in (1, -1) for k in range(n) for unit in range(1, b)
            if gcd(unit, b) == 1 and all(digits[(k+sign*i) % n] == unit*x % b
                                        for i, x in enumerate(digits))]


def opposition(digits, base):
    return bool(digits) and len(digits) % 2 == 0 and all(
        (x + digits[i + len(digits)//2]) % base == 0
        for i, x in enumerate(digits[:len(digits)//2]))


def palindromes(digits, max_width=12):
    return [(i, w) for i in range(len(digits))
            for w in range(2, min(len(digits), max_width)+1)
            if all(digits[(i+j) % len(digits)] == digits[(i+w-j-1) % len(digits)]
                   for j in range(w//2))]


def content(digits, base):
    return gcd(base, *digits)
