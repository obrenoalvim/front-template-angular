# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Changed

- Pages other than Home load on demand, cutting the initial JavaScript from 967 kB to 377 kB.

### Fixed

- A page that fails to download reloads once to fetch the new version, then shows an error toast instead of a dead click.
- Losing the connection while the session is being renewed no longer signs the user out.
- The `has_session` cookie now lasts as long as the refresh token (30 days) and is renewed with it, so an active user is not sent to the login page after a week.
- Login, account and reset password show the message that matches the failure (wrong password, invalid reset link, or a generic error) instead of always saying the credentials are invalid.
- Failed note changes and forgot-password requests show an error toast instead of failing silently.
- Notes and admin lists show an error with a retry button when they fail to load, instead of breaking the page.
- Notes table headers are keyboard-operable buttons that expose the active sort order with `aria-sort` and a visible arrow.
- Pages keep a 16 px side margin on phones instead of touching the screen edges.
- The header and navigation wrap onto more lines on small screens instead of scrolling the page sideways.
- Long note titles and admin e-mails break inside their cell instead of widening the table.
- Note titles sort alphabetically, ignoring letter case and accents, instead of by character code.
