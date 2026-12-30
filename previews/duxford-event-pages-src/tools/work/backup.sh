# backup.sh "message": copies the build folder and the built guides into the backup branch's worktree, commits and pushes it
D=/private/tmp/claude-501/s/200433823892/scratchpad/wtd; P=/Users/jackskedge/airshow-pages-repo/previews
[ "$(git -C $D branch --show-current)" = duxford-feature-pages ] || { echo "worktree is not on the backup branch"; exit 1; }
rsync -a --exclude __pycache__ --exclude .DS_Store --exclude-from=$P/duxford-event-pages-src/tools/work/not-in-backup.txt $P/duxford-event-pages-src/ $D/previews/duxford-event-pages-src/
cp $P/*-event-pages.html $P/*-event-pages-wix.html $D/previews/
cp $P/duxford-event-pages-src/HANDOVER.md "/Volumes/Jacks Drive/Uk Airshow Guide/_Site Projects/Show feature pages.md"
cd $D && git add previews && git commit -q -m "$1

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>" && git -c credential.helper= -c credential.helper='!gh auth git-credential' push -q origin duxford-feature-pages; git log --oneline -1; git status -sb | head -3
