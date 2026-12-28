## \[Unreleased\]

### Added
### Fixed
- Generate Linux menu icons at standard sizes from the webhapp icon and clear stale sizes on rebuild.
- README and the `version` doc comment now say that every pre-release gets its own data folder and is never auto-updated to another pre-release, matching `breakingVersion()` since the data-folder fix.
### Changed
- Set hAppenings Community package metadata, Linux desktop keywords and the macOS social networking category.
- Updated to Holochain 0.7.1-rc.2 and its bundled lair-keystore binaries for all supported platforms.
- Updated `@holochain/client` to 0.21.1-rc.0 and `@holochain/hc-spin-rust-utils` to 0.700.1-rc.2; migrated signed zome-call types to `ZomeCallParamsSigned`.
- Updated to holochain 0.5.0-rc.1
### Removed
