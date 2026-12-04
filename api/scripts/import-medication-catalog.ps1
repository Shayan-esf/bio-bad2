param(
  [Parameter(Mandatory = $true)]
  [string]$Workbook
)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression.FileSystem
$archive = [IO.Compression.ZipFile]::OpenRead((Resolve-Path -LiteralPath $Workbook).Path)
$medications = [System.Collections.Generic.Dictionary[string,string]]::new([StringComparer]::OrdinalIgnoreCase)
try {
  $worksheet = $archive.GetEntry('xl/worksheets/sheet1.xml')
  if (-not $worksheet) { throw 'The medication worksheet is missing.' }
  $reader = [Xml.XmlReader]::Create($worksheet.Open())
  try {
    while ($reader.ReadToFollowing('row')) {
      if ($reader.GetAttribute('r') -eq '1') { continue }
      $row = $reader.ReadSubtree()
      $values = @{}
      try {
        while ($row.ReadToFollowing('c')) {
          $column = $row.GetAttribute('r') -replace '\d+$', ''
          if ($column -notin @('B', 'C', 'M')) { continue }
          $cell = $row.ReadSubtree()
          try {
            if ($cell.ReadToFollowing('t')) { $values[$column] = $cell.ReadElementContentAsString().Trim() }
          } finally { $cell.Dispose() }
        }
      } finally { $row.Dispose() }
      if ($values.M -eq 'دارو' -and $values.B -and $values.C) {
        $medications.TryAdd($values.B, $values.C) | Out-Null
      }
    }
  } finally { $reader.Dispose() }
} finally { $archive.Dispose() }

if ($medications.Count -lt 1000) { throw 'Unexpected catalog layout or medication count.' }
$rows = @($medications.Keys | Sort-Object -Culture en-US | ForEach-Object {
  [ordered]@{ en = $_; fa = $medications[$_] }
})
$catalog = Join-Path $PSScriptRoot '../modules/medication/catalog.json'
$lines = $rows | ForEach-Object { '  ' + (ConvertTo-Json -InputObject $_ -Compress) }
[IO.File]::WriteAllText($catalog, "[`n" + ($lines -join ",`n") + "`n]`n")
Write-Output "Imported $($rows.Count) generic medication names."
