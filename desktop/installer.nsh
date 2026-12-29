; MicroTwin: installer.nsh
; Wording and steps for the Windows installer and uninstaller.
; Copyright (c) 2026 Henry Wambua. MIT License.

!include WinMessages.nsh

; Puts today's day number in $0
!macro mtToday
  System::Call 'kernel32::GetSystemTimeAsFileTime(*l .r0)'
  System::Int64Op $0 / 864000000000
  Pop $0
!macroend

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
  ; Remember the first day, so the uninstaller can tell how long MicroTwin was kept
  Push $0
  ReadRegStr $0 SHCTX "Software\MicroTwin" "Installed"
  ${if} $0 == ""
    !insertmacro mtToday
    WriteRegStr SHCTX "Software\MicroTwin" "Installed" $0
  ${endif}
  Pop $0

  ${ifNot} ${Silent}
    SetDetailsPrint textonly
    DetailPrint "Files and shortcuts added. Finishing..."
    SetDetailsPrint none
  ${endif}
!macroend

; ---- Uninstaller: first screen ----
!macro customUnWelcomePage
  Var mtKept
  Var mtReason
  Var mtDay
  Var mtPage
  Var mtImage
  Var mtAgree
  Var mtTell
  Var mtGuide
  Var mtWhy1
  Var mtWhy2
  Var mtWhy3
  Var mtWhy4
  Var mtWhy5
  Var mtWhy6
  Var mtWhy7
  Var mtWhy8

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

; Runs just before the files are removed. Updates also pass through here.
!macro customUnInstall
  ${ifNot} ${isUpdated}
    Push $0
    Push $1
    ReadRegStr $1 SHCTX "Software\MicroTwin" "Installed"
    ${if} $1 != ""
      !insertmacro mtToday
      IntOp $1 $0 - $1
      ${if} $1 < 7
        StrCpy $mtKept "week"
      ${elseif} $1 < 30
        StrCpy $mtKept "month"
      ${elseif} $1 < 120
        StrCpy $mtKept "term"
      ${else}
        StrCpy $mtKept "longer"
      ${endif}
    ${endif}
    DeleteRegValue SHCTX "Software\MicroTwin" "Installed"
    DeleteRegKey /ifempty SHCTX "Software\MicroTwin"
    Pop $1
    Pop $0
  ${endif}

  ${ifNot} ${Silent}
    SetDetailsPrint textonly
    DetailPrint "Removing the app and shortcuts. Your saved programs are kept."
    SetDetailsPrint none
  ${endif}
!macroend

; ---- Uninstaller: last screen, with one optional question ----
!macro mtReasonLine VAR TOP TEXT
  ${NSD_CreateRadioButton} 120u ${TOP} 195u 11u "${TEXT}"
  Pop ${VAR}
  SetCtlColors ${VAR} "000000" "FFFFFF"
  ${NSD_OnClick} ${VAR} un.mtPicked
!macroend

!macro mtIfPicked VAR NAME
  ${NSD_GetState} ${VAR} $0
  ${if} $0 == ${BST_CHECKED}
    StrCpy $mtReason "${NAME}"
  ${endif}
!macroend

!macro customUninstallPage
  UninstPage custom un.mtLast un.mtLastLeave

  Function un.mtLast
    InitPluginsDir
    File "/oname=$PLUGINSDIR\mt-side.bmp" "${BUILD_RESOURCES_DIR}\installerSidebar.bmp"
    nsDialogs::Create 1044
    Pop $mtPage
    ${if} $mtPage == "error"
      Abort
    ${endif}
    SetCtlColors $mtPage "" "FFFFFF"

    ${NSD_CreateBitmap} 0u 0u 109u 193u ""
    Pop $0
    ${NSD_SetStretchedImage} $0 "$PLUGINSDIR\mt-side.bmp" $mtImage

    ${NSD_CreateLabel} 120u 10u 195u 16u "MicroTwin has been removed"
    Pop $0
    CreateFont $1 "$(^Font)" "12" "700"
    SendMessage $0 ${WM_SETFONT} $1 0
    SetCtlColors $0 "000000" "FFFFFF"

    ${NSD_CreateLabel} 120u 29u 195u 10u "Your saved programs are still on this computer."
    Pop $0
    SetCtlColors $0 "000000" "FFFFFF"

    ${NSD_CreateLabel} 120u 46u 195u 10u "What is your main reason? (optional)"
    Pop $0
    SetCtlColors $0 "000000" "FFFFFF"

    !insertmacro mtReasonLine $mtWhy1 58u "I finished the unit"
    !insertmacro mtReasonLine $mtWhy2 69u "I only needed it for one task"
    !insertmacro mtReasonLine $mtWhy3 80u "I use it in the browser or on my phone"
    !insertmacro mtReasonLine $mtWhy4 91u "Something did not work"
    !insertmacro mtReasonLine $mtWhy5 102u "It was hard to use"
    !insertmacro mtReasonLine $mtWhy6 113u "I use another simulator"
    !insertmacro mtReasonLine $mtWhy7 124u "I am reinstalling or changing computer"
    !insertmacro mtReasonLine $mtWhy8 135u "Another reason"

    ${NSD_CreateLink} 120u 149u 195u 10u "Tell Henry: henrywambuajnr@gmail.com"
    Pop $mtTell
    SetCtlColors $mtTell "0B3D91" "FFFFFF"
    ${NSD_OnClick} $mtTell un.mtTellClick
    ShowWindow $mtTell 0

    ${NSD_CreateLink} 120u 149u 195u 10u "The guide may help. Read it here"
    Pop $mtGuide
    SetCtlColors $mtGuide "0B3D91" "FFFFFF"
    ${NSD_OnClick} $mtGuide un.mtGuideClick
    ShowWindow $mtGuide 0

    ${NSD_CreateCheckBox} 120u 164u 195u 11u "Add this to MicroTwin's anonymous totals"
    Pop $mtAgree
    SetCtlColors $mtAgree "000000" "FFFFFF"
    ${NSD_SetState} $mtAgree ${BST_CHECKED}

    ${NSD_CreateLabel} 120u 178u 195u 10u "No name, email or ID is sent."
    Pop $0
    SetCtlColors $0 "505050" "FFFFFF"

    GetDlgItem $0 $HWNDPARENT 1
    SendMessage $0 ${WM_SETTEXT} 0 "STR:&Finish"
    ; Start on Finish, so no reason is chosen by accident
    SendMessage $HWNDPARENT 0x28 $0 1

    Call un.muiPageLoadFullWindow
    nsDialogs::Show
    Call un.muiPageUnloadFullWindow
    ${NSD_FreeImage} $mtImage
  FunctionEnd

  ; Show a helpful link for the two reasons where one makes sense
  Function un.mtPicked
    Pop $0
    ShowWindow $mtTell 0
    ShowWindow $mtGuide 0
    ${NSD_GetState} $mtWhy4 $0
    ${if} $0 == ${BST_CHECKED}
      ShowWindow $mtTell 5
    ${endif}
    ${NSD_GetState} $mtWhy5 $0
    ${if} $0 == ${BST_CHECKED}
      ShowWindow $mtGuide 5
    ${endif}
  FunctionEnd

  Function un.mtTellClick
    Pop $0
    ExecShell "open" "mailto:henrywambuajnr@gmail.com?subject=MicroTwin"
  FunctionEnd

  Function un.mtGuideClick
    Pop $0
    ExecShell "open" "https://henrywambua254.github.io/microtwin/guide.html"
  FunctionEnd

  Function un.mtLastLeave
    ${NSD_GetState} $mtAgree $0
    ${if} $0 != ${BST_CHECKED}
      Return
    ${endif}
    StrCpy $mtReason "none"
    !insertmacro mtIfPicked $mtWhy1 "finished"
    !insertmacro mtIfPicked $mtWhy2 "onetask"
    !insertmacro mtIfPicked $mtWhy3 "browser"
    !insertmacro mtIfPicked $mtWhy4 "broken"
    !insertmacro mtIfPicked $mtWhy5 "hard"
    !insertmacro mtIfPicked $mtWhy6 "simulator"
    !insertmacro mtIfPicked $mtWhy7 "moving"
    !insertmacro mtIfPicked $mtWhy8 "other"
    ; Close the window first, so nobody waits for the internet
    HideWindow
    Call un.mtSend
  FunctionEnd

  ; Adds one to the day's totals. If it cannot, it gives up quietly.
  Function un.mtSend
    System::Call '*(i 0, i 0, i 0, i 0) p .r0'
    System::Call 'kernel32::GetLocalTime(p r0)'
    System::Call '*$0(&i2 .r1, &i2 .r2, &i2, &i2 .r3)'
    System::Free $0
    IntFmt $2 "%02d" $2
    IntFmt $3 "%02d" $3
    StrCpy $mtDay "$1-$2-$3"

    FileOpen $4 "$PLUGINSDIR\count.json" w
    FileWrite $4 '{"writes":[{"update":{"name":"projects/microtwin-9ce7b/databases/(default)/documents/traffic/$mtDay",'
    FileWrite $4 '"fields":{"last":{"mapValue":{"fields":{"u":{"stringValue":"$mtReason"}'
    ${if} $mtKept != ""
      FileWrite $4 ',"h":{"stringValue":"$mtKept"}'
    ${endif}
    FileWrite $4 '}}}}},"updateMask":{"fieldPaths":["last"]},"updateTransforms":['
    FileWrite $4 '{"fieldPath":"u.$mtReason","increment":{"integerValue":"1"}}'
    ${if} $mtKept != ""
      FileWrite $4 ',{"fieldPath":"h.$mtKept","increment":{"integerValue":"1"}}'
    ${endif}
    FileWrite $4 ']}]}'
    FileClose $4

    StrCpy $0 "$SYSDIR\curl.exe"
    ${ifNot} ${FileExists} "$0"
      StrCpy $0 "$WINDIR\Sysnative\curl.exe"
    ${endif}
    ${if} ${FileExists} "$0"
      nsExec::Exec /TIMEOUT=10000 '"$0" -s -m 8 -H "Content-Type: text/plain" --data-binary "@$PLUGINSDIR\count.json" "https://firestore.googleapis.com/v1/projects/microtwin-9ce7b/databases/(default)/documents:commit?key=AIzaSyDo6bvHoptT-uy34T2aJT6FryMf4M26xBo"'
      Pop $0
    ${endif}
  FunctionEnd

  ; The tool always adds its own last screen. This one replaces it.
  Function un.mtSkip
    Abort
  FunctionEnd
  !define MUI_PAGE_CUSTOMFUNCTION_PRE un.mtSkip
!macroend
