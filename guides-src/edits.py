"""Find and replace helper for the planning pages: every pair must be found, every copy is changed."""
import sys
def sub(f, pairs):
    s = open(f).read(); bad = 0
    for a, b in pairs:
        n = s.count(a)
        if not n: print('NOT FOUND', f, '|', a[:90]); bad += 1
        s = s.replace(a, b)
    open(f, 'w').write(s); print(f, len(pairs) - bad, 'of', len(pairs))
