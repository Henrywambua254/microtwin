; MicroTwin: installer.nsh
; Wording and steps for the Windows installer and uninstaller.
; Copyright (c) 2026 Henry Wambua. MIT License.

!include WinMessages.nsh

; ---- Install for the current user, unless MicroTwin was already installed for everyone ----
!macro customInstallMode
  !ifndef BUILD_UNINSTALLER
    ${if} $hasPerMachineInstallation == "1"
      StrCpy $isForceMachineInstall "1"
    ${else}
      StrCpy $isForceCurrentInstall "1"
    ${endif}
  !endif
!macroend
; This version of the tool looks for the same name with a small m.
!ifmacrondef customInstallmode
  !macro customInstallmode
  !macroend
!endif

; ---- Installer: first screen ----
!macro customWelcomePage
  !insertmacro skipPageIfUpdated
  !define MUI_WELCOMEPAGE_TITLE "Install MicroTwin"
  !define MUI_WELCOMEPAGE_TEXT "Write, run and understand Z80 and 8085 programs.$\r$\n$\r$\nMicroTwin is free and works without the internet.$\r$\n$\r$\nIf MicroTwin is open, close it first. Your saved programs will not be changed.$\r$\n$\r$\nPress Install to begin."
  !define MUI_PAGE_CUSTOMFUNCTION_SHOW mtWelcomeShow
  !insertmacro MUI_PAGE_WELCOME

  Function mtWelcomeShow
    Push $0
    GetDlgItem $0 $HWNDPARENT 1
    SendMessage $0 ${WM_SETTEXT} 0 "STR:&Install"
    Pop $0
  FunctionEnd
!macroend

; ---- Installer: progress and last screen ----
!macro customPageAfterChangeDir
  !define MUI_PAGE_HEADER_TEXT "Installing MicroTwin"
  !define MUI_PAGE_HEADER_SUBTEXT "You can keep using your computer while this finishes."
  !define MUI_PAGE_CUSTOMFUNCTION_SHOW mtProgressShow

  !define MUI_FINISHPAGE_TITLE "MicroTwin is ready"
  !define MUI_FINISHPAGE_TEXT "You can open it any time from the Start menu or your desktop.$\r$\n$\r$\nNew to assembly? Start with the first lesson under Learn."
  !define MUI_FINISHPAGE_RUN_TEXT "Open MicroTwin now"
  !define MUI_FINISHPAGE_LINK "Read the guide"
  !define MUI_FINISHPAGE_LINK_LOCATION "https://henrywambua254.github.io/microtwin/guide.html"

  Function mtProgressShow
    Push $0
    Push $1
    Push $2
    Push $3
    Push $4
    Push $5
    Push $6

    ; $1 is this screen, $2 is the line of text above the progress bar
    FindWindow $1 "#32770" "" $HWNDPARENT
    GetDlgItem $2 $1 1006
    SendMessage $2 ${WM_SETTEXT} 0 "STR:Copying files. This usually takes less than a minute."

    ; A short list under the bar, sized to fit the window
    System::Call '*(i 0, i 0, i 0, i 0) p .r0'
    System::Call 'user32::GetClientRect(p r1, p r0)'
    System::Call '*$0(i, i, i .r3, i .r4)'
    System::Free $0
    IntOp $5 $4 * 36
    IntOp $5 $5 / 100
    IntOp $6 $4 - $5
    System::Call 'user32::CreateWindowExW(i 0, w "STATIC", w "", i 0x50000000, i 0, i r5, i r3, i r6, p r1, p 0, p 0, p 0) p .r0'
    SendMessage $2 ${WM_GETFONT} 0 0 $3
    SendMessage $0 ${WM_SETFONT} $3 1
    SendMessage $0 ${WM_SETTEXT} 0 "STR:What is being added:$\r$\n$\r$\n-  Z80 and 8085 simulator and assembler$\r$\n-  Inside CPU, the Lab and lab reports$\r$\n-  78 lessons and 60 example programs$\r$\n-  Shortcuts on your desktop and Start menu"

    Pop $6
    Pop $5
    Pop $4
    Pop $3
    Pop $2
    Pop $1
    Pop $0
  FunctionEnd
!macroend

; Runs after the files and shortcuts are in place
!macro customInstall
  ${ifNot} ${Silent}
    SetDetailsPrint textonly
    DetailPrint "Files and shortcuts added. Finishing..."
    SetDetailsPrint none
  ${endif}
!macroend

; ---- Uninstaller ----
!macro customUnWelcomePage
  !define MUI_WELCOMEPAGE_TITLE "Uninstall MicroTwin?"
  !define MUI_WELCOMEPAGE_TEXT "This removes the app and its shortcuts from your computer.$\r$\n$\r$\nPrograms you saved in MicroTwin stay on this computer, so they will be here if you install it again.$\r$\n$\r$\nIf MicroTwin is open, close it first.$\r$\n$\r$\nPress Uninstall to continue."
  !define MUI_PAGE_CUSTOMFUNCTION_SHOW un.mtWelcomeShow
  !insertmacro MUI_UNPAGE_WELCOME

  Function un.mtWelcomeShow
    Push $0
    GetDlgItem $0 $HWNDPARENT 1
    SendMessage $0 ${WM_SETTEXT} 0 "STR:&Uninstall"
    Pop $0
  FunctionEnd
!macroend

; Runs just before the files are removed
!macro customUnInstall
  ${ifNot} ${Silent}
    SetDetailsPrint textonly
    DetailPrint "Removing the app and shortcuts. Your saved programs are kept."
    SetDetailsPrint none
  ${endif}
!macroend

!macro customUninstallPage
  !define MUI_FINISHPAGE_TITLE "MicroTwin has been removed"
  !define MUI_FINISHPAGE_TEXT "Your saved programs are still on this computer.$\r$\n$\r$\nYou can install MicroTwin again at any time, or keep using it in your browser."
  !define MUI_FINISHPAGE_LINK "Open MicroTwin in your browser"
  !define MUI_FINISHPAGE_LINK_LOCATION "https://henrywambua254.github.io/microtwin/"
!macroend
