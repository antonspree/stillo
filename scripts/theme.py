"""Builds components/stillo.css from tokens.json. Run: python3 scripts/theme.py"""
import json, pathlib
root = pathlib.Path(__file__).parent.parent
T = json.loads((root / "tokens.json").read_text())
def ref(v): return f"var(--{v[1:-1]})" if v.startswith("{") else v
def block(theme):
    o = [f"    --{t['name']}: {ref(t['value'][theme])};" for t in T["color"]["tokens"]]
    o += [f"    --elevation-{t['name'][7:]}: {t['value'][theme]};" for t in T["shadow"]["tokens"]]
    return "\n".join(o + [f"    color-scheme: {theme};"])
colors = "\n".join(f"  --color-{t['name']}: var(--{t['name']});" for t in T["color"]["tokens"])
shadows = "\n".join(f"  --shadow-{t['name'][7:]}: var(--elevation-{t['name'][7:]});" for t in T["shadow"]["tokens"])
radii = "\n".join(f"  --{t['name']}: {t['value']};" for t in T["radius"]["tokens"] if "full" not in t["name"])
names = {"display": "display", "title-page": "title", "title-section": "heading", "title-item": "item", "caption": "caption"}
text = []
for g in T["type"]["groups"]:
    for s in g["styles"]:
        if s["name"] in names:
            n = names[s["name"]]
            text += [f"  --text-{n}: {s['fontSize']};", f"  --text-{n}--line-height: {s['lineHeight']};", f"  --text-{n}--font-weight: {s['fontWeight']};"]
            if "letterSpacing" in s: text.append(f"  --text-{n}--letter-spacing: {s['letterSpacing']};")
css = f'''/* Stillo theme. Change the look of every component here. */
@import "@fontsource-variable/geist";

@custom-variant dark (&:is(.dark *, [data-theme="dark"] *, .dark, [data-theme="dark"]));

@layer base {{
  :root, [data-theme="light"] {{
{block("light")}
  }}
  .dark, [data-theme="dark"] {{
{block("dark")}
  }}
  body {{
    background: var(--background);
    color: var(--foreground);
    font-family: var(--font-sans);
    -webkit-font-smoothing: antialiased;
  }}
  button:not(:disabled), [role="button"]:not([aria-disabled="true"]) {{ cursor: pointer; }}
}}

@theme inline {{
{colors}
{shadows}
}}

@theme {{
  --font-sans: "Geist Variable", "Geist", system-ui, -apple-system, "Segoe UI", sans-serif;
  --font-weight-strong: 550;
{radii}
{chr(10).join(text)}
  --container-page: 800px;
  --container-wide: 960px;
  --container-panel: 560px;
  --container-dialog: 480px;
  --container-alert: 360px;
  --default-transition-duration: 200ms;
  --animate-pop: stillo-pop 160ms ease-out;
  --animate-rise: stillo-rise 220ms ease-out;
  --animate-slide: stillo-slide 260ms cubic-bezier(0.4, 0, 0.2, 1);
  --animate-sheet: stillo-sheet 260ms cubic-bezier(0.4, 0, 0.2, 1);
  --animate-fade: stillo-fade 200ms ease-out;
  --animate-leave: stillo-leave 120ms ease-in forwards;
  --animate-shimmer: stillo-shimmer 1.6s linear infinite;
  --animate-unfold: stillo-unfold 220ms cubic-bezier(0.2, 0.9, 0.25, 1);
  --animate-fold: stillo-fold 160ms ease-in;
  --animate-lift: stillo-lift 340ms cubic-bezier(0.2, 0.9, 0.25, 1);
  --animate-lower: stillo-lower 220ms ease-in forwards;
  --animate-caret: stillo-blink 1.1s steps(1) infinite;
  @keyframes stillo-pop {{ from {{ opacity: 0; transform: translateY(-4px) scale(0.98); }} }}
  @keyframes stillo-rise {{ from {{ opacity: 0; transform: translateY(10px); }} }}
  @keyframes stillo-slide {{ from {{ opacity: 0; transform: translateX(24px); }} }}
  @keyframes stillo-sheet {{ from {{ opacity: 0; transform: translateY(40px); }} }}
  @keyframes stillo-fade {{ from {{ opacity: 0; }} }}
  @keyframes stillo-leave {{ to {{ opacity: 0; }} }}
  @keyframes stillo-unfold {{ from {{ opacity: 0; height: 0; }} to {{ height: var(--radix-collapsible-content-height); }} }}
  @keyframes stillo-fold {{ from {{ height: var(--radix-collapsible-content-height); }} to {{ opacity: 0; height: 0; }} }}
  @keyframes stillo-lift {{ from {{ transform: translateY(100%); }} }}
  @keyframes stillo-lower {{ to {{ transform: translateY(100%); }} }}
  @keyframes stillo-blink {{ 50% {{ opacity: 0; }} }}
  @keyframes stillo-shimmer {{ from {{ background-position: 100% 0; }} to {{ background-position: -50% 0; }} }}
}}

/* Rounded corners that become a soft superellipse where the browser supports it. */
@utility squircle-* {{
  border-radius: --value(--radius-*);
  @supports (corner-shape: squircle) {{
    corner-shape: squircle;
    border-radius: calc(--value(--radius-*) * 1.6);
  }}
}}

/* Milk glass for navigation that floats above the content. */
@utility glass {{
  --glass-edge: rgba(255, 255, 255, 0.9);
  background: color-mix(in oklab, var(--popover), transparent 29%);
  -webkit-backdrop-filter: blur(26px) saturate(1.7);
  backdrop-filter: blur(26px) saturate(1.7);
  box-shadow: var(--elevation-dialog), 0 0 0 1px var(--border), inset 0 1px 0 var(--glass-edge);
  corner-shape: squircle;
  :where(.dark, [data-theme="dark"]) & {{ --glass-edge: rgba(255, 255, 255, 0.14); }}
}}

@media (prefers-reduced-motion: reduce) {{
  :root {{
    --default-transition-duration: 0ms;
    --animate-pop: none; --animate-rise: none; --animate-slide: none; --animate-sheet: none;
    --animate-fade: none; --animate-leave: none; --animate-shimmer: none; --animate-unfold: none; --animate-fold: none; --animate-lift: none; --animate-lower: none; --animate-caret: none;
  }}
}}
'''
(root / "components/stillo.css").write_text(css)
