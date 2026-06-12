param(
  [Parameter(Mandatory = $true)]
  [ValidateSet("Attach", "Detach")]
  [string]$Action,

  [Parameter(Mandatory = $true)]
  [Int64]$Hwnd,
  [Parameter(Mandatory = $false)]
  [int]$X = 0,

  [Parameter(Mandatory = $false)]
  [int]$Y = 0,

  [Parameter(Mandatory = $false)]
  [int]$Width = 0,

  [Parameter(Mandatory = $false)]
  [int]$Height = 0
)

$ErrorActionPreference = "Stop"

Add-Type @"
using System;
using System.Runtime.InteropServices;

public static class DesktopWindowApi
{
    public delegate bool EnumWindowsProc(IntPtr hWnd, IntPtr lParam);

    [DllImport("user32.dll", SetLastError = true)]
    public static extern IntPtr FindWindow(string lpClassName, string lpWindowName);

    [DllImport("user32.dll", SetLastError = true)]
    public static extern IntPtr FindWindowEx(IntPtr hwndParent, IntPtr hwndChildAfter, string lpszClass, string lpszWindow);

    [DllImport("user32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
    public static extern int GetClassName(IntPtr hWnd, System.Text.StringBuilder lpClassName, int nMaxCount);

    [DllImport("user32.dll", SetLastError = true)]
    public static extern bool EnumWindows(EnumWindowsProc lpEnumFunc, IntPtr lParam);

    [DllImport("user32.dll", SetLastError = true)]
    public static extern IntPtr SendMessageTimeout(IntPtr hWnd, uint Msg, IntPtr wParam, IntPtr lParam, uint fuFlags, uint uTimeout, out IntPtr lpdwResult);

    [DllImport("user32.dll", SetLastError = true)]
    public static extern IntPtr SetParent(IntPtr hWndChild, IntPtr hWndNewParent);

    [DllImport("user32.dll", SetLastError = true)]
    public static extern bool SetWindowPos(IntPtr hWnd, IntPtr hWndInsertAfter, int X, int Y, int cx, int cy, uint uFlags);

    [DllImport("user32.dll", SetLastError = true)]
    public static extern bool ShowWindow(IntPtr hWnd, int nCmdShow);

}
"@

function Get-ProgmanWindow {
  $progman = [DesktopWindowApi]::FindWindow("Progman", "Program Manager")
  if ($progman -ne [IntPtr]::Zero) {
    return $progman
  }

  $progman = [DesktopWindowApi]::FindWindow("Progman", $null)
  if ($progman -ne [IntPtr]::Zero) {
    return $progman
  }

  return [IntPtr]::Zero
}

function Get-WindowClassName([IntPtr]$Handle) {
  $builder = New-Object System.Text.StringBuilder 256
  [void][DesktopWindowApi]::GetClassName($Handle, $builder, $builder.Capacity)
  return $builder.ToString()
}

function New-WorkerW {
  $progman = Get-ProgmanWindow
  if ($progman -eq [IntPtr]::Zero) {
    return [IntPtr]::Zero
  }

  $result = [IntPtr]::Zero
  [void][DesktopWindowApi]::SendMessageTimeout($progman, 0x052C, [IntPtr]::Zero, [IntPtr]::Zero, 0, 1000, [ref]$result)
  return $progman
}

function Get-WallpaperWorkerW {
  $progman = New-WorkerW

  $script:workerw = [IntPtr]::Zero
  $script:defViewParent = [IntPtr]::Zero

  [DesktopWindowApi+EnumWindowsProc]$enumProc = {
    param([IntPtr]$topHandle, [IntPtr]$param)

    $shellView = [DesktopWindowApi]::FindWindowEx($topHandle, [IntPtr]::Zero, "SHELLDLL_DefView", $null)

    if ($shellView -ne [IntPtr]::Zero) {
      $script:defViewParent = $topHandle
      $script:workerw = [DesktopWindowApi]::FindWindowEx([IntPtr]::Zero, $topHandle, "WorkerW", $null)
    }

    return $true
  }

  [void][DesktopWindowApi]::EnumWindows($enumProc, [IntPtr]::Zero)

  if ($script:workerw -eq [IntPtr]::Zero) {
    $script:workerw = $script:defViewParent
  }

  if ($script:workerw -eq [IntPtr]::Zero) {
    $script:workerw = $progman
  }

  if ($script:workerw -eq [IntPtr]::Zero) {
    throw "Could not find WorkerW or Progman."
  }

  return $script:workerw
}

$target = [IntPtr]::new($Hwnd)

if ($Action -eq "Attach") {
  $parent = Get-WallpaperWorkerW
  [void][DesktopWindowApi]::SetParent($target, $parent)
  [void][DesktopWindowApi]::ShowWindow($target, 5)
  if ($Width -gt 0 -and $Height -gt 0) {
    [void][DesktopWindowApi]::SetWindowPos($target, [IntPtr]::Zero, $X, $Y, $Width, $Height, 0x0040)
  } else {
    [void][DesktopWindowApi]::SetWindowPos($target, [IntPtr]::Zero, 0, 0, 0, 0, 0x0001 -bor 0x0002 -bor 0x0040)
  }
  Write-Output ("Attached to desktop parent 0x{0:X} ({1})." -f $parent.ToInt64(), (Get-WindowClassName $parent))
  exit 0
}

[void][DesktopWindowApi]::SetParent($target, [IntPtr]::Zero)
[void][DesktopWindowApi]::ShowWindow($target, 5)
Write-Output "Detached from desktop."
