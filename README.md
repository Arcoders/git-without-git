# git without git

`git reset --hard` deletes three commits, and a whole city goes with them. In
[the video](https://youtu.be/_zPTuub53y0) we bring them back with 81 lines of
JavaScript and **without calling git**: we open the `.git` folder and read what's
inside.

This is everything you need to follow along.

## Build the city

You need [Node](https://nodejs.org) 20 or newer, and git. On Windows, run these
commands in Git Bash.

```sh
git clone https://github.com/Arcoders/git-without-git.git
cd git-without-git
sh city.sh
```

You get a `city/` folder with four commits, and the same hashes as in the video:

```
a586957 Add the rain
7c710f1 Add the night train
a5874fd Add the skyline
b710792 Empty sky
```

To see it, start a server in another terminal and open <http://localhost:5500>.
Leave it open: the city changes while you work.

```sh
npx http-server city -p 5500 -c-1
```

## Break it

```sh
cd city
git reset --hard HEAD~3
```

## Bring it back

Write your own `rescue.mjs` next to the `city` folder, and run it from inside `city`:

```sh
node ../rescue.mjs
```

Stuck? The finished one is in [`finished/rescue.mjs`](finished/rescue.mjs):

```sh
node ../finished/rescue.mjs
```

One thing doesn't come back: Byte, the bug on the moon. Nobody added it or
committed it, so git never saw it. For the last part of the video, draw it again:

```sh
cp ../sky-with-byte.js layers/sky.js
```

Want to start over? Run `sh city.sh` again from the main folder.

## Your turn

Add a `--list` flag that prints the lost commits and changes nothing.

## Don't run it on a repo you care about

The script is short so you can understand it, and that has a price:

- It overwrites your files, including changes you haven't committed.
- It takes any other branch for a lost commit.
- It only reads loose objects. In a repo you've just cloned, everything is in a
  packfile, so it finds nothing. That's why `city.sh` builds the city on your machine.

On a real day, use `git reflog`: it lists where your branch has been. Then
`git reset --hard <hash>` takes you back.
