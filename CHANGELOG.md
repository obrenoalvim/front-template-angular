# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Fixed

- Losing the connection while the session is being renewed no longer signs the user out.
- The `has_session` cookie now lasts as long as the refresh token (30 days) and is renewed with it, so an active user is not sent to the login page after a week.
