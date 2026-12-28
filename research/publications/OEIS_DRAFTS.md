# OEIS submission drafts

Prepared for Tom Moss. Search the current OEIS catalogue for equivalent sequences and obtain publication approval before submission. No OEIS number has been assigned here.

## Digit sequence 1

**Name** — Periodic sequence modulo 10 with a(0)=a(1)=1 and a(n+2)=a(n)+p(n)a(n+1) mod 10, where p repeats 2,3,5,7,1.

**Terms** — 1,1,3,0,3,1,4,9,1,4,9,3,5,8,5,3,8,9,5,4,3,7,7,8,7,7,4,5,9,0,9,9,7,0,7,9,6,1,9,6,1,7,5,2,5,7,2,1,5,6,7,3,3,2,3,3,6,5,1,0

**Offset** — 0,3

**Comments** — Minimal period 60. a(n+30) = −a(n) modulo 10. The first five-step pair matrix at modulus 10 is [[5,6],[1,3]], whose sixth power is −I.

## Digit sequence 2

**Name** — Periodic sequence modulo 10 with a(0)=0, a(1)=1 and a(n+2)=a(n)+p(n)a(n+1) mod 10, where p repeats 2,3,5,7,1.

**Terms** — 0,1,2,7,7,6,3,2,9,7,8,5,8,9,3,0,3,6,1,1,8,9,6,7,1,4,5,4,7,9,0,9,8,3,3,4,7,8,1,3,2,5,2,1,7,0,7,4,9,9,2,1,4,3,9,6,5,6,3,1

**Offset** — 0,3

**Comments** — Minimal period 60. a(n+15)=3a(n) modulo 10. This shares the recurrence, but uses a different seed, with the first draft.

## Program for both

```python
def terms(a, b):
    p = (2,3,5,7,1)
    i = 0
    while True:
        yield a
        a,b = b,(a+p[i]*b)%10
        i = (i+1)%5
```

**References** — Tom Moss, MOSS60: Cyclic Modular Recurrences, Opposition Symmetry and the Emergence of a Bidirectional 60-Digit Prime Pair, version 0.1.0, draft. The Black Fibonacci comparator is a previously known residue sequence and is excluded from these draft submissions.
