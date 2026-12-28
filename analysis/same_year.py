# -*- coding: utf-8 -*-
"""Bootstrap draws over conversion years (DRAWS) and relative years (T).

Module imported by did_baseline.py and supplementary_period_length.py; it writes nothing.
"""
import numpy as np

from paper_common import COHORTS, YEARS, boot_index

T = YEARS[None, :] - COHORTS[:, None]                       # conversion year x calendar year
n = len(COHORTS)
DRAWS = np.vstack([np.ones(n), [np.bincount(i, minlength=n) for i in boot_index(n)]])      # row 0 = data
