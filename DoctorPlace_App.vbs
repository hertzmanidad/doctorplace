Set shell = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")
q = Chr(34)
shell.CurrentDirectory = "C:\Users\jose_\Documents\AN_01\doctorplace"
cmd = "powershell.exe -NoProfile -WindowStyle Hidden -Command " & q & "if (-not (Test-NetConnection -ComputerName 127.0.0.1 -Port 8000 -InformationLevel Quiet)) { Start-Process -FilePath 'C:\Users\jose_\AppData\Local\Programs\Python\Launcher\py.exe' -ArgumentList 'safe_server.py' -WorkingDirectory 'C:\Users\jose_\Documents\AN_01\doctorplace' -WindowStyle Hidden }" & q
shell.Run cmd, 0, True

edge = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
chrome = "C:\Program Files\Google\Chrome\Application\chrome.exe"
If fso.FileExists(edge) Then
    shell.Run q & edge & q & " --app=http://127.0.0.1:8000", 1, False
ElseIf fso.FileExists(chrome) Then
    shell.Run q & chrome & q & " --app=http://127.0.0.1:8000", 1, False
Else
    shell.Run "http://127.0.0.1:8000", 1, False
End If