# -*- coding: utf-8 -*-
"""Same-year baseline shared by n2g (Figures 4 and 6) and n2d (fixed groups).

expected = in each calendar year, the proportion burned in land of the same native
vegetation type and destination that was still 6 to 15 years away from its own
conversion, applied to the converted area under analysis. Calendar years with no
baseline land (after 2019) are left out of both sides.
"""
import numpy as np

from paper_common import COHORTS, YEARS, boot_index

BASE = (-15, -6)
T = YEARS[None, :] - COHORTS[:, None]                       # conversion year x calendar year
n = len(COHORTS)
DRAWS = np.vstack([np.ones(n), [np.bincount(i, minlength=n) for i in boot_index(n)]])      # row 0 = data


def sums(B, A, windows, groups=None):
    """Burned, expected and exposed area of each window, for every draw.

    groups: conversion years analysed (default all); the baseline always uses all land.
    """
    use = np.ones(n) if groups is None else np.isin(COHORTS, groups).astype(float)
    is_base = ((T >= BASE[0]) & (T <= BASE[1])).astype(float)
    parts = []
    for m in np.array_split(DRAWS, 16):
        num = np.einsum('rc,cy,ocy->roy', m, is_base, B, optimize=True)
        den = np.einsum('rc,cy,oc->roy', m, is_base, A, optimize=True)
        ok = den > 0
        rate = np.divide(num, den, out=np.zeros_like(num), where=ok)
        rows = []
        for a, b in windows:
            w = ((T >= a) & (T <= b)) * use[:, None]
            rows.append([np.einsum('rc,cy,ocy,roy->r', m, w, B, ok * 1., optimize=True),
                         np.einsum('rc,cy,oc,roy->r', m, w, A, rate, optimize=True),
                         np.einsum('rc,cy,oc,roy->r', m, w, A, ok * 1., optimize=True),
                         np.einsum('rc,cy,ry->r', m, w, ok.any(1) * 1., optimize=True)])
        parts.append(np.array(rows))
    return np.concatenate(parts, axis=2)                     # window x (burned, expected, area, group-years) x draw
