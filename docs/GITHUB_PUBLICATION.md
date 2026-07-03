# GitHub Publication Notes

GitHub account: https://github.com/nicholasteixeira744-alt
Repository name: Cassanova
Expected public repository URL: https://github.com/nicholasteixeira744-alt/Cassanova
Local branch: main
Configured remote: origin -> https://github.com/nicholasteixeira744-alt/Cassanova.git

## Authenticate GitHub CLI without admin

```powershell
C:\Users\Iluminar\Documents\gambling\.tools\gh-cli\bin\gh.exe auth login --hostname github.com --git-protocol https --web --clipboard --insecure-storage --scopes public_repo
```

If browser login does not work, create a temporary GitHub token with `public_repo` permission and run:

```powershell
$env:GH_TOKEN = "PASTE_TOKEN_HERE"
C:\Users\Iluminar\Documents\gambling\.tools\gh-cli\bin\gh.exe auth status
```

## Create public repo after authentication

```powershell
C:\Users\Iluminar\Documents\gambling\.tools\gh-cli\bin\gh.exe repo create nicholasteixeira744-alt/Cassanova --public --source C:\Users\Iluminar\Documents\gambling\Cassanova --remote origin --push
```

If the repository already exists:

```powershell
C:\Users\Iluminar\Documents\gambling\.tools\gh-cli\bin\gh.exe repo edit nicholasteixeira744-alt/Cassanova --visibility public
```

## Push with the local portable Node Git helper

The project was initialized with isomorphic-git because Git is not installed globally on this machine.
After authentication, Codex can push the existing commits programmatically to `origin`.
