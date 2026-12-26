"""Shared paths and helpers for the analysis scripts.

The scripts in this folder are the Colab notebooks in ../notebooks/, with only
the input/output changed: they read the CSVs in data/raw/ (instead of Google
Drive) and save figures and tables to build/ (instead of Google Drive).
The plotting code itself is copied unchanged so the figures match the paper.
"""
import os
import sys

import matplotlib

matplotlib.use("Agg")  # no screen in GitHub Actions; plt.show() becomes a no-op

from matplotlib import font_manager

# Font of the site in the figures (installed by the publishing workflow); DejaVu Sans completes missing symbols.
FONTS = [f for f in ("Montserrat", "DejaVu Sans") if f in font_manager.get_font_names()]

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, "data", "raw")
GEO = os.path.join(ROOT, "data", "geo")
BUILD = os.environ.get("BUILD_DIR", os.path.join(ROOT, "build"))
FIGURES = os.path.join(BUILD, "figures")
TABLES = os.path.join(BUILD, "tables")

# Exit code that run_all.py reads as "input data not in the repository yet".
MISSING_DATA = 3

os.makedirs(FIGURES, exist_ok=True)
os.makedirs(TABLES, exist_ok=True)


def raw(name):
    return os.path.join(RAW, name)


def geo(name):
    return os.path.join(GEO, name)


def require(*paths):
    """Stop with MISSING_DATA if any input file is absent."""
    missing = [os.path.relpath(p, ROOT).replace(os.sep, "/") for p in paths if not os.path.exists(p)]
    if missing:
        print("MISSING DATA: " + ", ".join(missing))
        sys.exit(MISSING_DATA)


def save_figure(fig, name, pdf=False, **kwargs):
    """Save a figure twice: a lighter PNG shown on the page and an 800-dpi PNG
    (the resolution the notebooks use for the paper) for download. pdf: also a vector file.

    kwargs are the savefig options used in the notebook (bbox_inches, facecolor).
    """
    fig.savefig(os.path.join(FIGURES, name + ".png"), dpi=200, **kwargs)
    fig.savefig(os.path.join(FIGURES, name + "-800dpi.png"), dpi=800, **kwargs)
    if pdf:
        with matplotlib.rc_context({"pdf.fonttype": 42}):      # text stays editable
            fig.savefig(os.path.join(FIGURES, name + ".pdf"), **kwargs)
    print("saved figure", name)


def save_table(df, name):
    df.to_csv(os.path.join(TABLES, name + ".csv"), index=False)
    print("saved table", name)


DATA = os.path.join(BUILD, "data")
os.makedirs(DATA, exist_ok=True)


def _clean(obj):
    """Make numpy/pandas values JSON-safe (NaN -> null)."""
    import math
    import numpy as np
    if isinstance(obj, dict):
        return {str(k): _clean(v) for k, v in obj.items()}
    if isinstance(obj, (list, tuple)):
        return [_clean(v) for v in obj]
    if hasattr(obj, "tolist"):
        return _clean(obj.tolist())
    if isinstance(obj, (np.integer,)):
        return int(obj)
    if isinstance(obj, (float, np.floating)):
        return None if math.isnan(obj) else float(obj)
    return obj


def save_json(obj, name):
    """Data behind the figures, read by the exploratory dashboard page."""
    import json
    with open(os.path.join(DATA, name + ".json"), "w", encoding="utf-8") as f:
        json.dump(_clean(obj), f, ensure_ascii=False)
    print("saved data", name)
