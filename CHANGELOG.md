# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Fixed

- Losing the connection while the session is being renewed no longer signs the user out.
- The `has_session` cookie now lasts as long as the refresh token (30 days) and is renewed with it, so an active user is not sent to the login page after a week.
- Login, account and reset password show the message that matches the failure (wrong password, invalid reset link, or a generic error) instead of always saying the credentials are invalid.
- Failed note changes and forgot-password requests show an error toast instead of failing silently.
- Notes and admin lists show an error with a retry button when they fail to load, instead of breaking the page.
