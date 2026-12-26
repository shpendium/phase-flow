# Update the phase-flow skill on this computer from a downloaded package.
#
# Usage:
#   .\update-phase-flow.ps1                              takes the newest phase-flow*.skill in Downloads
#   .\update-phase-flow.ps1 "D:\somewhere\phase-flow.skill"
#
# The new version is unpacked and checked first. Only then does it take the place of the old one,
# which is kept in the folder "phase-flow-previous" beside the skills folder.
#
# After it finishes, reload the VS Code window (Ctrl+Shift+P, "Developer: Reload Window")
# and start a new conversation, so Claude Code reads the new version.

param([string]$Package = "", [string]$SkillsFolder = "$HOME\.claude\skills")

$ErrorActionPreference = "Stop"

# With no path given, pick the most recently downloaded package. Browsers rename repeated
# downloads to "phase-flow (1).skill", so match any file that starts with the name.
if (-not $Package) {
    $found = Get-ChildItem "$HOME\Downloads" -Filter "phase-flow*.skill" | Sort-Object LastWriteTime -Descending | Select-Object -First 1
    if (-not $found) { throw "No phase-flow*.skill file found in Downloads. Pass the path to the package." }
    $Package = $found.FullName
}
if (-not (Test-Path -LiteralPath $Package)) { throw "Package not found: $Package" }

New-Item -ItemType Directory -Force -Path $SkillsFolder | Out-Null
$SkillsFolder = (Resolve-Path -LiteralPath $SkillsFolder).Path
$target   = Join-Path $SkillsFolder "phase-flow"
# Outside the skills folder, so Claude Code does not load the old version as a second skill.
$previous = Join-Path (Split-Path $SkillsFolder -Parent) "phase-flow-previous"
$work     = Join-Path ([IO.Path]::GetTempPath()) ("phase-flow-" + [guid]::NewGuid().ToString("N"))

# A folder that came from Git has its own way to update, and may hold changes of its own.
if (Test-Path -LiteralPath (Join-Path $target ".git")) { throw "The skill in $target was installed with Git. Update it with: git -C `"$target`" pull" }

try {
    # Expand-Archive only accepts the .zip extension, so work on a renamed copy.
    New-Item -ItemType Directory -Path $work | Out-Null
    Copy-Item -LiteralPath $Package -Destination (Join-Path $work "package.zip")
    Expand-Archive -LiteralPath (Join-Path $work "package.zip") -DestinationPath (Join-Path $work "new")

    # The package contains the phase-flow folder. Read its version line before anything is replaced.
    $new  = Join-Path $work "new\phase-flow"
    $file = Join-Path $new "SKILL.md"
    $version = if (Test-Path -LiteralPath $file) { Select-String -LiteralPath $file -Pattern "This skill is version ([0-9.]*[0-9])" | ForEach-Object { $_.Matches[0].Groups[1].Value } }
    if (-not $version) { throw "This package does not hold the phase-flow skill. Nothing was changed." }

    if (Test-Path -LiteralPath $target) {
        if (Test-Path -LiteralPath $previous) { Remove-Item -LiteralPath $previous -Recurse -Force }
        Move-Item -LiteralPath $target -Destination $previous
    }
    try { Copy-Item -LiteralPath $new -Destination $target -Recurse }
    catch {
        # Put the old version back when the new one could not be written.
        if (Test-Path -LiteralPath $target) { Remove-Item -LiteralPath $target -Recurse -Force }
        if (Test-Path -LiteralPath $previous) { Move-Item -LiteralPath $previous -Destination $target }
        throw
    }
}
finally { if (Test-Path -LiteralPath $work) { Remove-Item -LiteralPath $work -Recurse -Force } }

Write-Host "phase-flow $version is installed in $target"
if (Test-Path -LiteralPath $previous) { Write-Host "The version before it is kept in $previous" }
Write-Host "Reload the VS Code window, open a new conversation, and check that /skills lists phase-flow."
