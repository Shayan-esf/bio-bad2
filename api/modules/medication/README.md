# Medication catalog

`catalog.json` contains 1,492 distinct generic medication names in Persian and English, extracted from the [Iranian Pharmaceutical Drug & Supply Database v9](https://github.com/arminaminii/iranian-pharmaceutical-drug-database). The upstream README lists its license as MIT.

The workbook also contains generated product combinations and IRC values. The import uses only the drug rows' generic names and excludes product, pricing, and prescribing fields.

To refresh the server catalog from the upstream workbook, run from the project root:

```powershell
pwsh -File api/scripts/import-medication-catalog.ps1 -Workbook /path/to/iran_drug_database.xlsx
```

The API caches the catalog after the first search. Rebuild the API image or restart a directly hosted API to load an updated copy.

## DDInter 2.0

Put the original category CSVs from [DDInter 2.0](https://ddinter2.scbdd.com/download/)
in `DATA_DIR/ddinter` (the Compose host path is `data/ddinter`), or set
`DDINTER_CSV_DIR` to an existing directory inside the API instance. With the
default `/data` setting, a direct checkout also checks the repository's
`data/ddinter` when `/data/ddinter` is missing. Restart the API after replacing
an already loaded dataset. All eight categories are required for full release
coverage. The API caches an index of the available files and blocks routine
changes that contain a recorded Major, Moderate, or Minor interaction.
Unknown levels and unmatched substances are reported as partial coverage.
If the dataset is missing or cannot be read, adding or changing medication
names returns 503 without saving. Existing reminders can still be viewed,
rescheduled, or deleted. The settings view reports interactions in previously
saved routines.

DDInter data is licensed [CC BY-NC-SA 4.0](https://ddinter2.scbdd.com/terms/).
Keep the dataset on the backend, outside the application bundle and Git.
Commercial deployment requires separate permission from the data owner.
