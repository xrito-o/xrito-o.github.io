#!/bin/bash
set -e

# Check if the current directory is a Git repository
if [ ! -d ".git" ]; then
    git init
fi

if [ -z "$(git config user.name)" ] || [ -z "$(git config user.email)" ]; then
    echo "Git author identity is not configured for this repository."
    echo "Set it with:"
    echo '  git config user.name "Your Name"'
    echo '  git config user.email "you@example.com"'
    exit 1
fi

# Add all changes
git add .

# Commit with a provided message or default message
commit_message=${1:-"Update deployment"}
if git diff --cached --quiet; then
    echo "No changes to commit."
else
    git commit -m "$commit_message"
fi

# Push to the main branch
git push origin main

echo "Changes have been pushed to the main branch."

