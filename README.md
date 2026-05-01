You can run this immediately with Docker. Just make sure the Docker engine or Docker Desktop is running first. I added quick start scripts so you don't have to type out compose commands:
- **Windows:** Run `start.bat`
- **Mac/Linux:** Run `start.sh`

Or you can spin it up manually:
```bash
docker compose up --build
```
Then open http://localhost:3000.

If you want to run the frontend locally without containers, use Vite.
```bash
cd frontend
npm ci
npm run dev
```
From the same `frontend` directory:
```bash
npm run lint
npm test
npm run build
```
Or run lint, tests, and build in one step:
```bash
npm run check
```
Static JSON is served from `frontend/public/data/` (`exerciseMetadata.json`, `exerciseData.json`).

## The Approach

I built the UI to respond directly to the provided metadata. If you edit `exerciseMetadata.json` to use 10-year age bins instead of 5-year splits, the Recharts component adapts automatically without code changes. The same applies if you add another scalar indicator. The table will just insert a new column. Metadata labels flow into the table (`admin2Label`, indicator labels) and into the chart Y-axis via the selected age-stratified indicator’s `label`, so the UI is not tied to a specific disease name in code.

Data contracts need to fail loudly. A validation pass runs immediately after fetch. If the data breaks the required constraints, the app shows an error state with a specific message (including row index and field for record validation). Silent failures are a nightmare to debug.

**Contracts encoded in code (intentionally narrow scope):** `summaryTypes` must contain exactly two entries with distinct `id` values; index `0` is treated as the central estimate and index `1` as the uncertainty (standard deviation) when joining rows. Records must reference valid `summaryType` ids; optional `age` must match `ageGroups[].id`. Indicator columns on records must be numeric when present. Exactly one age-stratified indicator must be inferable from the data; otherwise loading fails with an explicit message (the chart targets a single stratified series).

I kept deployment simple by sticking to a multi-stage Docker setup. It compiles the React application and serves the static assets via Nginx.

## With More Time

I merged the data parsing and joining straight into the React app so I could stick to the time limit. A production system needs true separation of concerns. I'd pull that logic into an isolated API container. Then the frontend just becomes a presentation layer consuming clean endpoints.

The region data also really needs a spatial visualization. We have the GADM Admin0 and Admin2 identifiers. I'd grab the corresponding TopoJSON and draw a choropleth map to show how the force of infection changes geographically. Tables are great for finding a specific number, but they fail completely at showing regional patterns.

And testing definitely needs expanding. I wrote unit tests in Vitest for the data transformation boundaries because that is where the risk lives. I'd normally back that up with Playwright for complete browser coverage against the running container.

## Notes

This was a fun puzzle. I deliberately locked down a few structural contracts within the app logic so I could keep the scope realistic for the suggested time budget. Reach out if you hit any snags getting the containers running.