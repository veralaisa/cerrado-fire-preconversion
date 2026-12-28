"""Run every script of the paper, in order, and write build/manifest.json for the site.

Each script runs in its own Python process, so style settings never leak from one to another. A script whose
input files are not in the repository is recorded as "missing" instead of failing the build.
"""
import json
import os
import subprocess
import sys

from common import BUILD, MISSING_DATA

HERE = os.path.dirname(os.path.abspath(__file__))

# One entry per script: what it makes in the paper and the files shown on the site.
# The order matters: the tests read the data of Figures 3 and 6, and the graphical abstract those of Figures 6, 7 and 9.
OUTPUTS = [
    {"script": "fig3_figS3_conversion.py", "paper": "Figures 3 and S3", "items": []},
    {"script": "fig4_fig5_trajectories.py", "paper": "Figures 4 and 5", "items": []},
    {"script": "fig6_tableS3_before_after.py", "paper": "Figure 6, Table S3", "items": [
        {"type": "table", "id": "table-S3-before-after",
         "title": "Table S3. Burned area in the five years before and after native vegetation conversion to pasture and agriculture in the Cerrado (1985–2025), for all native vegetation and by native vegetation type.",
         "title_pt": "Tabela S3. Área queimada nos cinco anos antes e depois da conversão da vegetação nativa em pastagem e agricultura no Cerrado (1985–2025), para toda a vegetação nativa e por fitofisionomia."},
    ]},
    {"script": "fig7_frequency.py", "paper": "Figure 7", "items": []},
    {"script": "fig8_maps.py", "paper": "Figure 8", "items": []},
    {"script": "fig9_tableS4_tests.py", "paper": "Figure 9, Table S4, tests", "items": [
        {"type": "table", "id": "table-S4-slope-before-conversion",
         "title": "Table S4. Linear slope of the percentage of the converted area burned from t = −5 to t = −1, by native vegetation type and land use, in the Cerrado (conversion years 1990–2020).",
         "title_pt": "Tabela S4. Inclinação linear da porcentagem da área convertida que queimou de t = −5 a t = −1, por fitofisionomia e uso da terra, no Cerrado (anos de conversão 1990–2020)."},
    ]},
    {"script": "tableS2_conversion_year.py", "paper": "Table S2", "items": [
        {"type": "table", "id": "table-S2-conversion-year",
         "title": "Table S2. Summary of native vegetation conversion to pasture and agriculture and associated fire metrics during the conversion year (t = 0) in the Cerrado (1986–2025)",
         "title_pt": "Tabela S2. Conversão da vegetação nativa e área queimada no ano da conversão (1986–2025)"},
    ]},
    {"script": "fig2_figS1_workflow.py", "paper": "Figures 2 and S1", "items": [
        {"type": "figure", "id": "figure-2-workflow"},
        {"type": "figure", "id": "figure-S1-conversion-years"},
    ]},
    {"script": "figS2_windows.py", "paper": "Figure S2", "items": []},
    {"script": "figS4_variability.py", "paper": "Figure S4", "items": [
        {"type": "figure", "id": "figure-S4-variability"},
    ]},
    {"script": "supplementary_period_length.py", "paper": "Supplementary methods", "items": []},
    {"script": "graphical_abstract.py", "paper": "Graphical abstract", "items": []},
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
            print(f"::error::{entry['script']}: {entry['message']}", flush=True)      # shown in the page of the GitHub run
        print(f"--> {entry['status']}", flush=True)

    with open(os.path.join(BUILD, "manifest.json"), "w", encoding="utf-8") as f:
        json.dump(OUTPUTS, f, ensure_ascii=False, indent=2)

    # A real error (not missing data) fails the build so it gets noticed.
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
