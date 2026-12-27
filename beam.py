"""Educational simply supported beam under full-span uniform load."""
import math

def udl(span, load):
    """Span in m, load in kN/m; outputs kN and kN m."""
    if not all(math.isfinite(v) for v in (span, load)) or span <= 0 or load < 0:
        raise ValueError("Require finite positive span and nonnegative load")
    r = load * span / 2
    return {"reaction_a": r, "reaction_b": r, "max_moment": load * span**2 / 8}

if __name__ == "__main__":
    print(udl(5, 20))
