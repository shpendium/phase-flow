# Update the phase-flow skill on this computer from a downloaded package.
#
# Usage:
#   .\update-phase-flow.ps1                              takes the newest phase-flow*.skill in Downloads
#   .\update-phase-flow.ps1 "D:\somewhere\phase-flow.skill"
#
# After it finishes, reload the VS Code window (Ctrl+Shift+P, "Developer: Reload Window")
# and start a new conversation, so Claude Code reads the new version.

param([string]$Package = "")

$ErrorActionPreference = "Stop"

# With no path given, pick the most recently downloaded package. Browsers rename repeated
# downloads to "phase-flow (1).skill", so match any file that starts with the name.
if (-not $Package) {
    $found = Get-ChildItem "$HOME\Downloads" -Filter "phase-flow*.skill" | Sort-Object LastWriteTime -Descending | Select-Object -First 1
    if (-not $found) { throw "No phase-flow*.skill file found in Downloads. Pass the path to the package." }
    $Package = $found.FullName
}
if (-not (Test-Path $Package)) { throw "Package not found: $Package" }

$skills = "$HOME\.claude\skills"
$target = "$skills\phase-flow"
$zip    = "$env:TEMP\phase-flow.zip"

# Expand-Archive only accepts the .zip extension, so work on a renamed copy.
Copy-Item $Package $zip -Force

# Remove the old copy first, so files that no longer exist in the new version do not linger.
if (Test-Path $target) { Remove-Item $target -Recurse -Force }

# The package already contains the phase-flow folder, so extract into the skills folder itself.
New-Item -ItemType Directory -Force -Path $skills | Out-Null
Expand-Archive $zip $skills -Force
Remove-Item $zip -Force

# Confirm the result by reading the version line from the installed skill.
$version = Select-String -Path "$target\SKILL.md" -Pattern "This skill is version ([0-9.]+)" | ForEach-Object { $_.Matches[0].Groups[1].Value }
if (-not $version) { throw "The skill was extracted, but its version line was not found. Check $target\SKILL.md." }
Write-Host "phase-flow $version is installed in $target"
Write-Host "Reload the VS Code window, open a new conversation, and check that /skills lists phase-flow."
