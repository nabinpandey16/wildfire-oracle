# 🔥 Wildfire Oracle
### Nepal Wildfire & PM₂.₅ Research Prototype

> A research prototype displaying NASA FIRMS satellite hotspot detections in Nepal alongside illustrative research graphics. Not for operational alerts.

**[🌐 Live Demo →](https://frabjous-custard-9d92e0.netlify.app/)**

---

![Dashboard Preview](preview.png)

---

## What This Is

Wildfire Oracle is an interactive intelligence dashboard built on top of an ongoing research project studying the **spatial and temporal impact of wildfires on PM₂.₅ concentrations in Nepal (2001–2026)**.

The map requests satellite detections; the research graphics are separate and use fixed illustrative values.

---

## Features

| Feature | Description |
|---|---|
| 🗺 **Live Fire Map** | NOAA-21 VIIRS detections over Nepal when the feed is available; checked every 10 minutes |
| 📊 **PM₂.₅ Lag Chart** | Illustrative fire–PM₂.₅ lag plot with fixed values |
| 📡 **Data status** | Detection count and latest observation timestamp; no operational risk or live PM₂.₅ estimate |
| ⚡ **Auto-refresh** | Dashboard refreshes live fire data every 10 minutes |

---

## Data Sources

| Source | What it provides |
|---|---|
| [NASA FIRMS](https://firms.modaps.eosdis.nasa.gov/) | NOAA-21 VIIRS near-real-time hotspot detections (last 7 days) |
| [MERRA-2](https://gmao.gsfc.nasa.gov/reanalysis/MERRA-2/) | Aerosol reanalysis · PM₂.₅ estimation |
| [MODIS](https://modis.gsfc.nasa.gov/) | Historical fire radiative power (FRP) |

---

## Research Context

This dashboard is built alongside a research paper:

**"Spatial and Temporal Impact of Wildfires on PM₂.₅ Concentrations in Nepal (2001–2026)"**

**Methods used:**
- Kernel Density Estimation (KDE) for spatial fire clustering
- Time-series analysis of fire count vs PM₂.₅
- Lag-response analysis (peak lag: 1–3 days, March–April season)

**Key findings:**
- Peak fire–PM₂.₅ coupling occurs in **March–April**
- **Mid-Hill belt** (Chitwan, Bardiya, Salyan) shows highest historical exposure
- PM₂.₅ spikes follow fire activity with a **1–3 day lag**

---

## Local testing and Netlify deployment

- The map uses the same-origin Netlify function at `/.netlify/functions/firms`.
- Set a **new** NASA FIRMS MAP_KEY as the server-side `FIRMS_MAP_KEY` environment variable in Netlify (Functions scope). Request a new key and retire the old one through NASA FIRMS; removing an exposed value from current files does not remove it from Git history.
- Use a currently supported Netlify Node runtime (Node 22 or newer is recommended) and deploy with Netlify Functions enabled. For local manual testing, use Netlify Dev with the variable supplied privately. Do not commit it or embed it in HTML.
- GitHub Pages or another static-only host can display the prototype, but will show **Live data unavailable** unless it provides a compatible same-origin server-side function.
- Run the fixture tests with `node --test tests/firms.test.cjs`. Test production with the new key and check a real detection timestamp before calling the map live.

NASA satellite detection records are not a count of unique fires or a public-safety forecast. A feed with no detections does not establish coverage or the absence of fires. The UI flags feeds with no recent detection (72-hour cutoff); that cutoff is a conservative display rule, not a claim about satellite coverage. The fixed chart values are illustrative. No live PM₂.₅ or risk estimate is provided.

## Tech Stack

- **Leaflet.js** — interactive map
- **Chart.js** — time-series visualization
- **NASA FIRMS API** — live satellite fire data
- Vanilla HTML/CSS/JS and a Netlify function

---

## Author

**Nabin Pandey**
B.Sc. Physics · Tri-Chandra Multiple Campus, Tribhuvan University

APS Student Ambassador (2024–2025) · Member, QNepal & ANPA

[![LinkedIn](https://img.shields.io/badge/LinkedIn-nabinpandey1661-blue?style=flat&logo=linkedin)](https://np.linkedin.com/in/nabinpandey1661)
[![GitHub](https://img.shields.io/badge/GitHub-nabinpandey16-black?style=flat&logo=github)](https://github.com/nabinpandey16)

---

## License

MIT — free to use, adapt, and build on. If you use this in research, a citation or mention is appreciated. 🙏
