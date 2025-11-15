**1.**
╭─░▒▓ ~/path ▓▒░                           ░▒▓ 1 ✘  3m 21s  80% ▇  11:57:53 AM ▓▒░
╰─ git init

**Mistake: here, if you generated Licesnse and readme file while creating repository**
**2.**
╭─░▒▓ ~/path  master ?8 ▓▒░                         ░▒▓ ✔ │ 80% ▇  12:09:11 PM ▓▒░
╰─ git remote add origin https://github.com/shimanto-rehman/Confetti-App.git

**3.**
╭─░▒▓ ~/path  master ?8 ▓▒░                         ░▒▓ ✔ │ 80% ▇  12:09:58 PM ▓▒░
╰─ git pull origin main --allow-unrelated-histories

remote: Enumerating objects: 3, done.
remote: Counting objects: 100% (3/3), done.
remote: Compressing objects: 100% (2/2), done.
remote: Total 3 (delta 0), reused 0 (delta 0), pack-reused 0 (from 0)
Unpacking objects: 100% (3/3), 1.44 KiB | 492.00 KiB/s, done.
From https://github.com/shimanto-rehman/Confetti-App
 * branch            main       -> FETCH_HEAD
 * [new branch]      main       -> origin/main

**4.**
╭─░▒▓ ~/path  master ?8 ▓▒░                         ░▒▓ ✔ │ 80% ▇  12:10:50 PM ▓▒░
╰─ git add .

**5.**
╭─░▒▓ ~/path  master +9 ▓▒░                         ░▒▓ ✔ │ 80% ▇  12:11:29 PM ▓▒░
╰─ git status

**7. Mistake: You are still on master branch, you need to switch to main branch before pushing**
╭─░▒▓ ~/path  master ▓▒░                            ░▒▓ ✔ │ 80% ▇  12:12:24 PM ▓▒░
╰─ git commit -m "Initial Commit"

On branch master
nothing to commit, working tree clean

**7.**
╭─░▒▓ ~/path  master ▓▒░                           ░▒▓ 1 ✘  80% ▇  12:12:39 PM ▓▒░
╰─ git branch -M main

╭─░▒▓ ~/Documents/Git Repos/Apps/Confetti-App  main ▓▒░                              ░▒▓ ✔ │ 80% ▇  12:13:02 PM ▓▒░
╰─ git push -u origin main
Enumerating objects: 15, done.
Counting objects: 100% (15/15), done.
Delta compression using up to 8 threads
Compressing objects: 100% (13/13), done.
error: RPC failed; HTTP 400 curl 22 The requested URL returned error: 400
send-pack: unexpected disconnect while reading sideband packet
Writing objects: 100% (14/14), 72.05 MiB | 24.82 MiB/s, done.
Total 14 (delta 0), reused 0 (delta 0), pack-reused 0
fatal: the remote end hung up unexpectedly
Everything up-to-date