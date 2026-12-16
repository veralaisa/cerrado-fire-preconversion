# cerrado-fire-preconversion

**Widespread surge in fire use during the pre-transition window and subsequent dynamics in the Cerrado**

Repository for reproducible analysis of fire dynamics before, during, and after land-use transitions in the Brazilian Cerrado biome. This work is Chapter 4 of a doctoral thesis at University of Brasília (UnB), with submission to the *Journal of Environmental Management*.

---

## 📊 Overview

This repository integrates Earth Engine processing, statistical analysis, and interactive visualization to investigate how fire use intensifies in the 5-year window before native vegetation is converted to pasture or agriculture, and how fire patterns shift after conversion.

**Key findings:**
- Pre-conversion fire area increases by **+574% (pasture)** and **+1,699% (agriculture)** compared to baseline
- Post-conversion: >80–90% fire suppression in agriculture; recurring fire maintained in pasture
- Seasonality: agriculture concentrates fire in Mar–Jun (peak May); pasture extends to Oct–Dec

---

## 📁 Repository Structure

```
cerrado-fire-preconversion/
├── gee/                # Earth Engine scripts (phase 0: backup & automation)
├── data/
│   ├── raw/           # Exports from GEE (CSV tables, unprocessed)
│   └── processed/     # Cleaned & aggregated tables for analysis (Colab output)
├── src/               # Python package: I/O, stats, figures
│   └── cerrado_fire/
│       ├── io.py      # Data loading & validation
│       ├── stats.py   # Statistical methods
│       ├── figures.py # Figure generation (used in Colab + dashboard)
│       └── style.py   # Plotting style & themes
├── notebooks/         # Jupyter notebooks (Colab-compatible)
│   ├── 01_prepare_data.ipynb         # Validation & feature engineering
│   ├── 02_fire_window_analysis.ipynb # Main figures
│   └── 03_supplementary_tables.ipynb # Extended results
├── dashboard/         # Streamlit app for interactive exploration
│   └── app.py
├── figures/          # Publication-quality figures (600 dpi PNG/PDF)
├── manuscript/       # Tables & captions for text
└── CLAUDE.md         # Project context & conventions

```

---

## 🌍 Data Sources

| Dataset | Collection | Resolution | Coverage | Years |
|---------|-----------|-----------|----------|-------|
| **LULC** | MapBiomas Brazil Col. 11 | 30 m | Brazil | 1985–2025 |
| **Fire** | MapBiomas Fire Col. 5.1 | 30 m (annual & monthly) | Brazil | 1985–2025 |
| **Biome** | IBGE Biomas | Vector | Brazil | Static |
| **Study area** | Cerrado limit (IBGE) | 30 m (clipped) | Cerrado | Static |

---

## 🛠️ Workflow

### Phase 0: Google Earth Engine (Backup)
14 scripts for automated processing of LULC transitions and fire integration:
- **Scripts 01–02**: Pixel-level transition masks (4 origins × 2 destinations)
- **Scripts 03–04**: Annual areas by origin → CSV (Drive)
- **Scripts 05–06**: Per-pixel fire metrics (nearest year before/after, frequency)
- **Scripts 07–08**: Fire area in transition year + history → CSV
- **Scripts 09–10**: Fire frequency by hexagon (20 km) → CSV
- **Scripts 11–14**: Monthly fire phenology (pre/post counts) → CSV

**Status:** v1.0 (frozen; adjust as needed → v2.x)

### Phase 1: Repository Setup
- [ ] Upload raw CSVs to `data/raw/` (versioned via git-lfs if >50 MB)
- [ ] Freeze data with `MANIFEST.md` (export dates, curation notes)

### Phase 2: Data Preparation (Colab)
- Notebooks validate, merge, and feature-engineer CSVs
- Output: `data/processed/*.csv` (ready for analysis)

### Phase 3: Statistical & Visual Analysis (Colab + Package)
- Core functions in `src/cerrado_fire/figures.py`
- Notebooks call functions → PDF/PNG figures (600 dpi)

### Phase 4: Interactive Dashboard (Streamlit)
- Deployed to [Streamlit Community Cloud](https://streamlit.io/cloud)
- Reads `data/processed/` for live filtering & exploration

### Phase 5: Release & DOI (Zenodo)
- v1.0 release on GitHub
- Dataset + code published on Zenodo (DOI for Data Availability Statement)
- Citation-ready for journal submission

---

## 📖 Data Contract

All CSVs in `data/processed/` follow a **long-form tidy format** (areas in hectares):

| Table | Key Columns | Notes |
|-------|-------------|-------|
| `conversion_events.csv` | `trajectory`, `veg_origin`, `conversion_year`, `area_converted_ha` | One row per origin–year pair |
| `fire_window.csv` | `trajectory`, `veg_origin`, `conversion_year`, `relative_year` (−10…+10), `burned_area_ha` | 21 years around transition per event |
| `fire_frequency.csv` | `trajectory`, `veg_origin`, `period` (before\|after), `frequency_class`, `area_ha` | Grouped by fire recurrence |
| `fire_seasonality.csv` | `trajectory`, `veg_origin`, `period`, `month` (1–12), `burned_area_ha` | Monthly totals across all years in period |

---

## 🚀 Quick Start

### For GEE Scripts
See [`gee/README.md`](gee/README.md) for setup and execution.

### For Python Analysis
```bash
# Clone & install
git clone https://github.com/veralaisa/cerrado-fire-preconversion.git
cd cerrado-fire-preconversion
pip install -e .

# Run Colab notebooks (locally or in browser)
# See notebooks/ folder for instructions
```

### For Dashboard
```bash
cd dashboard
streamlit run app.py
```

---

## 🔍 Key Decisions

- **Why MapBiomas?** Peer-reviewed, locally trained, freely available; standard in Brazilian land-cover science
- **Why 5-year pre-conversion window?** Literature suggests lag effects; tested sensitivity
- **Why pixel-level before aggregation?** Preserves spatial variability; supports hexagon-level analysis
- **Why GitHub + Zenodo?** Transparency + DOI for citability

---

## 📜 Citation

When using this repository, cite as:

```bibtex
@dataset{arruda_2026_cerrado_fire_preconversion,
  author = {Arruda, Vera La{\'i}sa},
  title = {Widespread surge in fire use during the pre-transition window and subsequent dynamics in the {C}errado},
  year = {2026},
  url = {https://github.com/veralaisa/cerrado-fire-preconversion},
  doi = {[zenodo-doi-here]}
}
```

---

## 🤝 Contributors

- **Vera Laísa Arruda** – Lead researcher, UnB Doutorado
- **Claude (Anthropic)** – Workflow automation & reproducibility

---

## 📄 License

[Specify: MIT, CC-BY, etc.]

---

## 📧 Contact & Support

For questions or issues:
- **GitHub Issues**: [cerrado-fire-preconversion/issues](https://github.com/veralaisa/cerrado-fire-preconversion/issues)
- **Email**: vera.arruda@unb.br

---

**Last updated:** 2026-12-15  
**Repository version:** v1.0 (Phase 0: GEE scripts backup)
