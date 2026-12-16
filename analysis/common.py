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


def save_figure(fig, name, vector=True, **kwargs):
    """Save a figure as PNG (shown on the page) and SVG (exact vector copy).

    kwargs are the savefig options used in the notebook (bbox_inches, facecolor).
    The notebook saves at 800 dpi for print; the web copy uses 300 dpi.
    """
    fig.savefig(os.path.join(FIGURES, name + ".png"), dpi=300, **kwargs)
    if vector:
        fig.savefig(os.path.join(FIGURES, name + ".svg"), **kwargs)
    print("saved figure", name)


def save_table(df, name):
    df.to_csv(os.path.join(TABLES, name + ".csv"), index=False)
    print("saved table", name)
