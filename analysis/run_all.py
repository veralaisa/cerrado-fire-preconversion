"""Run every analysis script and write build/manifest.json for the dashboard.

Each script runs in its own Python process, like a separate Colab notebook, so
style settings in one (e.g. seaborn themes) never leak into another.
A script whose input files are not in the repository yet is recorded as
"missing" (the page shows which files are needed) instead of failing the build.
"""
import json
import os
import subprocess
import sys

from common import BUILD, MISSING_DATA, ROOT

HERE = os.path.dirname(os.path.abspath(__file__))

# What each notebook produces, in the order shown on the page.
OUTPUTS = [
    {"script": "n1_transitions.py", "notebook": "1_analises_transicoes_cerrado.py", "items": [
        {"type": "table", "id": "table1-summary-transitions-fire",
         "title": "Table 1. Statistical summary of LULC transitions and fire metrics (1986–2025)",
         "title_pt": "Tabela 1. Resumo estatístico das transições de uso da terra e das métricas de fogo (1986–2025)"},
        {"type": "figure", "id": "f3-annual-conversion-burned-area",
         "title": "Figure 3. Annual area converted from native vegetation and burned area on converted land",
         "title_pt": "Figura 3. Área anual convertida de vegetação nativa e área queimada na terra convertida"},
    ]},
    {"script": "n2_trajectory.py", "notebook": "2_analises_transicoes_cerrado_trajetory.py", "items": [
        {"type": "figure", "id": "f4-burned-area-conversion-trajectory",
         "title": "Figure 4. Fire trajectories associated with native vegetation conversion to pasture and agriculture",
         "title_pt": "Figura 4. Trajetórias de fogo associadas à conversão de vegetação nativa em pastagem e agricultura"},
        {"type": "figure", "id": "f5-burned-area-conversion-phytophysiognomy-trajectory",
         "title": "Figure 5. Fire trajectories by native vegetation type",
         "title_pt": "Figura 5. Trajetórias de fogo por fitofisionomia"},
        {"type": "figure", "id": "f6-burned-area-increase-pre-conversion",
         "title": "Figure 6. Pre-conversion fire intensification relative to the historical baseline",
         "title_pt": "Figura 6. Intensificação do fogo antes da conversão em relação à linha de base histórica"},
        {"type": "table", "id": "tableS1-pre-conversion-fire-intensification",
         "title": "Table S1. Detailed metrics of pre-conversion fire intensification",
         "title_pt": "Tabela S1. Métricas detalhadas da intensificação do fogo antes da conversão"},
    ]},
    {"script": "n3_frequency.py", "notebook": "3_analises_transicoes_cerrado_trajetory_frequency_col11.py", "items": [
        {"type": "figure", "id": "f7-fire-frequency-change-in-conversion-col11",
         "title": "Figure 7. Burned area by fire frequency class before and after conversion",
         "title_pt": "Figura 7. Área queimada por classe de frequência de fogo antes e depois da conversão"},
    ]},
    {"script": "n4_monthly.py", "notebook": "4_analises_mensal_transicoes_cerrado.py", "items": [
        {"type": "figure", "id": "f9-fire-seasonality-change-in-conversion",
         "title": "Figure 9. Normalized fire seasonality within converted pixels",
         "title_pt": "Figura 9. Sazonalidade normalizada do fogo nos pixels convertidos"},
    ]},
    {"script": "n5_hex_maps.py", "notebook": "5_analises_transicoes_freq_hexagono20km.py", "items": [
        {"type": "figure", "id": "f5-maps-fire-frequency-change-v2",
         "title": "Maps. Relative change in fire frequency per 20-km hexagon",
         "title_pt": "Mapas. Mudança relativa da frequência de fogo por hexágono de 20 km"},
    ]},
    {"script": "n2c_fraction.py", "notebook": "2_analises_transicoes_cerrado_trajetory.py",
     "page": "improvements", "items": [
        {"type": "figure", "id": "fC4-burned-fraction-trajectory",
         "title": "Figure C4. Share of the converted area that burns, before and after conversion",
         "title_pt": "Figura C4. Proporção da área convertida que queima, antes e depois da conversão"},
        {"type": "figure", "id": "fC5-burned-fraction-by-vegetation",
         "title": "Figure C5. Share of the converted area that burns, by native vegetation type",
         "title_pt": "Figura C5. Proporção da área convertida que queima, por fitofisionomia"},
        {"type": "figure", "id": "fC6-burned-fraction-increase",
         "title": "Figure C6. Pre-conversion fire intensification, burned fraction",
         "title_pt": "Figura C6. Intensificação do fogo antes da conversão, em fração queimada"},
        {"type": "table", "id": "tableSC-burned-fraction-intensification",
         "title": "Table C. Pre-conversion intensification measured as burned fraction",
         "title_pt": "Tabela C. Intensificação antes da conversão medida em fração queimada"},
    ]},
    {"script": "n2d_balanced.py", "notebook": "2_analises_transicoes_cerrado_trajetory.py",
     "page": "improvements", "items": [
        {"type": "figure", "id": "fD1-balanced-event-study",
         "title": "Figure D1. Burned-area trajectory on a balanced panel of conversion groups",
         "title_pt": "Figura D1. Trajetória da área queimada em um painel balanceado de grupos de conversão"},
        {"type": "figure", "id": "fD2-balanced-by-vegetation",
         "title": "Figure D2. Balanced-panel trajectory by native vegetation type",
         "title_pt": "Figura D2. Trajetória do painel balanceado por fitofisionomia"},
        {"type": "figure", "id": "fD3-balanced-sensitivity",
         "title": "Figure D3. Sensitivity to the depth of the baseline, and step C compared with step D",
         "title_pt": "Figura D3. Sensibilidade à profundidade da linha de base e comparação entre os passos C e D"},
        {"type": "table", "id": "tableSD-balanced-panel",
         "title": "Table D. Full results of the balanced panel",
         "title_pt": "Tabela D. Resultados completos do painel balanceado"},
    ]},
]


def main():
    os.makedirs(BUILD, exist_ok=True)
    env = dict(os.environ, PYTHONIOENCODING="utf-8", PYTHONUTF8="1")
    failed = False
    for entry in OUTPUTS:
        print(f"=== {entry['script']}", flush=True)
        proc = subprocess.run([sys.executable, entry["script"]], cwd=HERE, env=env,
                              capture_output=True, text=True, encoding="utf-8")
        print(proc.stdout, end="")
        print(proc.stderr, end="", file=sys.stderr)
        if proc.returncode == 0:
            entry["status"] = "ok"
        elif proc.returncode == MISSING_DATA:
            entry["status"] = "missing"
            entry["message"] = next((l for l in proc.stdout.splitlines() if l.startswith("MISSING DATA")), "")
        else:
            entry["status"] = "error"
            entry["message"] = (proc.stderr.strip().splitlines() or ["unknown error"])[-1]
            failed = True
        print(f"--> {entry['status']}", flush=True)

    with open(os.path.join(BUILD, "manifest.json"), "w", encoding="utf-8") as f:
        json.dump(OUTPUTS, f, ensure_ascii=False, indent=2)

    # A real error (not missing data) fails the build so it gets noticed.
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
