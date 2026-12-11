# Changelog

## [0.35.1](https://github.com/lakekeeper/console/compare/v0.35.0...v0.35.1) (2026-12-11)


### Bug Fixes

* show multi-line Cargo feature lists on the dependencies page ([#435](https://github.com/lakekeeper/console/issues/435)) ([32f194e](https://github.com/lakekeeper/console/commit/32f194ea269c2206019a3fa9ba2eb3bb5013486d))

## [0.35.0](https://github.com/lakekeeper/console/compare/v0.34.0...v0.35.0) (2026-12-11)


### Features

* **ui:** console-components 0.38.0 ([#433](https://github.com/lakekeeper/console/issues/433)) ([b129e32](https://github.com/lakekeeper/console/commit/b129e3267ffb36baa253deba66950a9920b5b843))

## [0.34.0](https://github.com/lakekeeper/console/compare/v0.33.1...v0.34.0) (2026-12-07)


### ⚠ BREAKING CHANGES

* **console-rs:** remove enable_user_surveys from LakekeeperConsoleConfig
* **ui:** remove in-app Formbricks surveys
* **ui:** rename LoQE to SQL; /loqe redirects to /sql

### Features

* **console-rs:** remove enable_user_surveys from LakekeeperConsoleConfig ([3d28575](https://github.com/lakekeeper/console/commit/3d28575acfce46d0b5219f908def14542ea0a112))
* **ui:** pinned queries in the navigation; Beta chip removed ([a7affcb](https://github.com/lakekeeper/console/commit/a7affcbe657698b1bf110c9ec9a6368c5c30e53b))
* **ui:** remove in-app Formbricks surveys ([3d28575](https://github.com/lakekeeper/console/commit/3d28575acfce46d0b5219f908def14542ea0a112))
* **ui:** rename LoQE to SQL; /loqe redirects to /sql ([a7affcb](https://github.com/lakekeeper/console/commit/a7affcbe657698b1bf110c9ec9a6368c5c30e53b))

## [0.33.1](https://github.com/lakekeeper/console/compare/v0.33.0...v0.33.1) (2026-11-27)


### Bug Fixes

* embed the console files in debug builds too ([#426](https://github.com/lakekeeper/console/issues/426)) ([cb68d41](https://github.com/lakekeeper/console/commit/cb68d4160cd9741f672bbc2d92d39ee1a51de9ec))

## [0.33.0](https://github.com/lakekeeper/console/compare/v0.32.0...v0.33.0) (2026-11-26)


### Features

* **ui:** console-components 0.36.0 with a virtual table preview, warehouse search in the tree and LoQE .sql export/import ([5a4214b](https://github.com/lakekeeper/console/commit/5a4214b76b7e1932fce3701d91daf7442b084922))
* **ui:** copy the name in delete confirmations with one click ([5a4214b](https://github.com/lakekeeper/console/commit/5a4214b76b7e1932fce3701d91daf7442b084922))


### Bug Fixes

* **ui:** delete on managed warehouses for instance admins only ([5a4214b](https://github.com/lakekeeper/console/commit/5a4214b76b7e1932fce3701d91daf7442b084922))

## [0.32.0](https://github.com/lakekeeper/console/compare/v0.31.0...v0.32.0) (2026-11-25)


### ⚠ BREAKING CHANGES

* serve built console files unchanged and render only index.html per request ([#422](https://github.com/lakekeeper/console/issues/422))

### Bug Fixes

* serve built console files unchanged and render only index.html per request ([#422](https://github.com/lakekeeper/console/issues/422)) ([7b27c67](https://github.com/lakekeeper/console/commit/7b27c67eddb72e0b3ea6cce6966e454869afbb2a))

## [0.31.0](https://github.com/lakekeeper/console/compare/v0.30.0...v0.31.0) (2026-11-15)


### Features

* **ui:** console-components 0.35.0: LoQE History view with run profiles and plans, working Cancel, namespace check fix ([aa17eea](https://github.com/lakekeeper/console/commit/aa17eea1e1ef14583cb5054db1d2d9a6ee23c4f1))
* **ui:** LoQE menu offers Run SQL and Query history ([aa17eea](https://github.com/lakekeeper/console/commit/aa17eea1e1ef14583cb5054db1d2d9a6ee23c4f1))

## [0.30.0](https://github.com/lakekeeper/console/compare/v0.29.0...v0.30.0) (2026-11-14)


### Features

* **ui:** LoQE editor keyboard, suggestions and per-tab history ([8288263](https://github.com/lakekeeper/console/commit/828826342056792793e817af9530e7c4bc68a191))
* **ui:** managed warehouses lock only the admin-only settings ([8288263](https://github.com/lakekeeper/console/commit/828826342056792793e817af9530e7c4bc68a191))
* **ui:** one Contents tab for namespaces, tables, views and datasets, with a details panel beside the list ([8288263](https://github.com/lakekeeper/console/commit/828826342056792793e817af9530e7c4bc68a191))


### Bug Fixes

* **ui:** Contents filter clears on unfiltered links and survives Back ([8288263](https://github.com/lakekeeper/console/commit/828826342056792793e817af9530e7c4bc68a191))

## [0.29.0](https://github.com/lakekeeper/console/compare/v0.28.0...v0.29.0) (2026-11-06)


### Features

* **ui:** add hover menus to the navigation bar with page tabs, pins and recents ([615b535](https://github.com/lakekeeper/console/commit/615b535d943763b3b399a86b5f9e415575dfa381))
* **ui:** console-components 0.33.0 ([615b535](https://github.com/lakekeeper/console/commit/615b535d943763b3b399a86b5f9e415575dfa381))
* **ui:** open a pinned table or view in LoQE from the navigation menu ([615b535](https://github.com/lakekeeper/console/commit/615b535d943763b3b399a86b5f9e415575dfa381))


### Bug Fixes

* **ui:** follow tab changes in the URL on governance, identities and server settings pages ([615b535](https://github.com/lakekeeper/console/commit/615b535d943763b3b399a86b5f9e415575dfa381))

## [0.28.0](https://github.com/lakekeeper/console/compare/v0.27.0...v0.28.0) (2026-11-04)


### Features

* **ui:** console-components 0.31.0, offer the write_data privilege ([54c3313](https://github.com/lakekeeper/console/commit/54c3313e01f4386219d9d1cabdd4e8df5fcb78a8))

## [0.27.0](https://github.com/lakekeeper/console/compare/v0.26.0...v0.27.0) (2026-11-03)


### Features

* **ui:** move tables, views and generic tables between namespaces ([979518b](https://github.com/lakekeeper/console/commit/979518bcffe178c0f993000433780d159d24e1c9))


### Bug Fixes

* **ui:** keep the home page type-checking under vue-tsc 3.3.14 ([979518b](https://github.com/lakekeeper/console/commit/979518bcffe178c0f993000433780d159d24e1c9))

## [0.26.0](https://github.com/lakekeeper/console/compare/v0.25.2...v0.26.0) (2026-10-07)


### Features

* **ui:** bump console-components to 0.29.0, follow Lakekeeper 0.14 grant changes ([aa94b45](https://github.com/lakekeeper/console/commit/aa94b4548688d72a81164cd44e7264a512185347))

## [0.25.2](https://github.com/lakekeeper/console/compare/v0.25.1...v0.25.2) (2026-10-05)


### Bug Fixes

* **ui:** bump console-components to 0.28.0 ([edbb4f8](https://github.com/lakekeeper/console/commit/edbb4f89de617a3bdfe6de0abbe78b6613c6671a))
* **ui:** namespace tabs scroll inside the card ([edbb4f8](https://github.com/lakekeeper/console/commit/edbb4f89de617a3bdfe6de0abbe78b6613c6671a))

## [0.25.1](https://github.com/lakekeeper/console/compare/v0.25.0...v0.25.1) (2026-10-04)


### Bug Fixes

* console-components 0.27.1, neutral storage validation titles ([#396](https://github.com/lakekeeper/console/issues/396)) ([2e8a971](https://github.com/lakekeeper/console/commit/2e8a971ef33c4dc39a90afbf4c8384d68618f78c))

## [0.25.0](https://github.com/lakekeeper/console/compare/v0.24.0...v0.25.0) (2026-10-04)


### Features

* **ui:** LoQE object browser and warehouse tree pass with shared pins (console-components 0.27.0) ([a9914d3](https://github.com/lakekeeper/console/commit/a9914d3d7f06ad3e72c4368547ce7b5c0537eed5))


### Bug Fixes

* **ui:** dialogs opened from an actions menu no longer close with it ([a9914d3](https://github.com/lakekeeper/console/commit/a9914d3d7f06ad3e72c4368547ce7b5c0537eed5))
* **ui:** role members editable wherever manage_role_assignments allows it ([a9914d3](https://github.com/lakekeeper/console/commit/a9914d3d7f06ad3e72c4368547ce7b5c0537eed5))
* **ui:** warehouse tree flush against the rail ([a9914d3](https://github.com/lakekeeper/console/commit/a9914d3d7f06ad3e72c4368547ce7b5c0537eed5))

## [0.24.0](https://github.com/lakekeeper/console/compare/v0.23.2...v0.24.0) (2026-09-29)


### Features

* **ui:** add the projects page and the app bar project switcher ([ab3db9f](https://github.com/lakekeeper/console/commit/ab3db9f0b38843f8a40ac225b1eac9fa32c981de))
* **ui:** open the project and warehouse counts on home ([ab3db9f](https://github.com/lakekeeper/console/commit/ab3db9f0b38843f8a40ac225b1eac9fa32c981de))
* **ui:** pass entity UUIDs to the table, view and generic-table headers ([ab3db9f](https://github.com/lakekeeper/console/commit/ab3db9f0b38843f8a40ac225b1eac9fa32c981de))


### Bug Fixes

* **ui:** stop the projects pages overflowing by their own padding ([ab3db9f](https://github.com/lakekeeper/console/commit/ab3db9f0b38843f8a40ac225b1eac9fa32c981de))

## [0.23.2](https://github.com/lakekeeper/console/compare/v0.23.1...v0.23.2) (2026-09-23)


### Bug Fixes

* **ui:** let every tab pane scroll again ([5e3e902](https://github.com/lakekeeper/console/commit/5e3e902ce1d876ddf90218c0c17bf4df7ba25310))
* **ui:** opt in to the app bar GitHub link ([5e3e902](https://github.com/lakekeeper/console/commit/5e3e902ce1d876ddf90218c0c17bf4df7ba25310))
* **ui:** stop window panes blending into a light background ([5e3e902](https://github.com/lakekeeper/console/commit/5e3e902ce1d876ddf90218c0c17bf4df7ba25310))

## [0.23.1](https://github.com/lakekeeper/console/compare/v0.23.0...v0.23.1) (2026-09-17)


### Bug Fixes

* **ui:** give the Tasks tab a bounded height so its table can scroll ([c6af9d8](https://github.com/lakekeeper/console/commit/c6af9d83dc6003ad5b27634f26a6133283e21f1a))
* **ui:** move the dependency link out of the footer ([c6af9d8](https://github.com/lakekeeper/console/commit/c6af9d83dc6003ad5b27634f26a6133283e21f1a))

## [0.23.0](https://github.com/lakekeeper/console/compare/v0.22.0...v0.23.0) (2026-09-12)


### Features

* STACKIT storage, provider-owned roles and transitive role membership ([#382](https://github.com/lakekeeper/console/issues/382)) ([02f6a65](https://github.com/lakekeeper/console/commit/02f6a65d9d6e9da041f9f202d4556b01f326590f))

## [0.22.0](https://github.com/lakekeeper/console/compare/v0.21.2...v0.22.0) (2026-08-24)


### Features

* **ui:** add /no-access page and redirect authenticated 403 on /info to it ([e8b94fd](https://github.com/lakekeeper/console/commit/e8b94fd21bf6856bbd03373dd7b219895d2878c9))
* **ui:** governance permissions tab + consistent page titles ([9453042](https://github.com/lakekeeper/console/commit/945304233a8bcfe8131d7fbfe87df90c915e9157))
* **ui:** governance tags — Tags tab on Identities, entity tag management, tag detail route ([9453042](https://github.com/lakekeeper/console/commit/945304233a8bcfe8131d7fbfe87df90c915e9157))


### Bug Fixes

* align app with the documented design system ([#374](https://github.com/lakekeeper/console/issues/374)) ([756963a](https://github.com/lakekeeper/console/commit/756963a365a276c37b05b4cd04eaef015eea0341))
* **ui:** bump console-components to 0.17.3 (stopgap pin for NoAccessPage until main releases) ([e8b94fd](https://github.com/lakekeeper/console/commit/e8b94fd21bf6856bbd03373dd7b219895d2878c9))
* **ui:** facet-style tab groups use crossfade instead of a directional slide ([9453042](https://github.com/lakekeeper/console/commit/945304233a8bcfe8131d7fbfe87df90c915e9157))
* **ui:** let the warehouse details tab scroll ([b2b9c7d](https://github.com/lakekeeper/console/commit/b2b9c7d4258c66b85521d320fc76c20496b0760e))
* **ui:** tab-switch animation stalled by router.replace's navigation-guard pipeline; use history.replaceState ([9453042](https://github.com/lakekeeper/console/commit/945304233a8bcfe8131d7fbfe87df90c915e9157))

## [0.21.2](https://github.com/lakekeeper/console/compare/v0.21.1...v0.21.2) (2026-07-21)


### Documentation

* **ui:** add RELEASING.md describing rel-0-X branch/release strategy ([ab8bf5e](https://github.com/lakekeeper/console/commit/ab8bf5e0a14e6df033b63218512ac3d51045c86e))

## [0.21.1](https://github.com/lakekeeper/console/compare/v0.21.0...v0.21.1) (2026-07-20)


### Bug Fixes

* **ui:** bump console-components to v0.17.1 for Lakekeeper 0.13.1 patch ([c1422a5](https://github.com/lakekeeper/console/commit/c1422a5562c1074d6f1c9f458622f4fd50f30a79))

## [0.21.0](https://github.com/lakekeeper/console/compare/v0.20.0...v0.21.0) (2026-07-17)


### Features

* **cache:** precompute weak ETag per cache entry ([#351](https://github.com/lakekeeper/console/issues/351)) ([4ea3416](https://github.com/lakekeeper/console/commit/4ea3416865df436577c0e9c7a7f04f2c0da52e3f))

## [0.20.0](https://github.com/lakekeeper/console/compare/v0.19.2...v0.20.0) (2026-07-12)


### Features

* **ui:** add post-logout redirect override and disable options ([044ce1f](https://github.com/lakekeeper/console/commit/044ce1ffaa933f9c8decf32bc40cddf3bea2b12c))

## [0.19.2](https://github.com/lakekeeper/console/compare/v0.19.1...v0.19.2) (2026-07-06)


### Bug Fixes

* **ui:** bump console-components to 0.16.0 ([131d7cb](https://github.com/lakekeeper/console/commit/131d7cbcecbdbd9b116e1badda9f8f19c7dc76a8))

## [0.19.1](https://github.com/lakekeeper/console/compare/v0.19.0...v0.19.1) (2026-07-03)


### Bug Fixes

* **ui:** bump console-components to 0.15.1 (airgap LoQE extensions, offline GitHub link) ([e18f406](https://github.com/lakekeeper/console/commit/e18f406c51b3e2863b380fb4233a0ab3ccff8455))
* **ui:** bump console-components to 0.15.2 for working airgapped LoQE extensions ([1d4770f](https://github.com/lakekeeper/console/commit/1d4770f1afb650909deaa19824edfc8460c9a079))
* **ui:** self-host Roboto via [@fontsource](https://github.com/fontsource) instead of Google Fonts CDN ([e18f406](https://github.com/lakekeeper/console/commit/e18f406c51b3e2863b380fb4233a0ab3ccff8455))
* **ui:** serve DuckDB extensions via dev middleware so airgapped LoQE loads reliably ([54b43d6](https://github.com/lakekeeper/console/commit/54b43d6acc3da2fe5a9b282ff057e87a44d558e8))

## [0.19.0](https://github.com/lakekeeper/console/compare/v0.18.3...v0.19.0) (2026-06-30)


### Features

* **ui:** register shared light/dark themes with flash-free initial theme ([b45c948](https://github.com/lakekeeper/console/commit/b45c948abecb44b97f8852ab6361b0726f9968b9))


### Bug Fixes

* drop leading slash from default UI client_id (default is "lakekeeper" now) ([#342](https://github.com/lakekeeper/console/issues/342)) ([29984cd](https://github.com/lakekeeper/console/commit/29984cdb23882e98ca3ce6f945baea0c1752da21))
* **ui:** theme-align warehouse resize divider to primary ([b45c948](https://github.com/lakekeeper/console/commit/b45c948abecb44b97f8852ab6361b0726f9968b9))

## [0.18.3](https://github.com/lakekeeper/console/compare/v0.18.2...v0.18.3) (2026-06-28)


### Bug Fixes

* patch ([#338](https://github.com/lakekeeper/console/issues/338)) ([67dd6fb](https://github.com/lakekeeper/console/commit/67dd6fb0c326fdc1b09177e09b700a4666d8c6f2))

## [0.18.2](https://github.com/lakekeeper/console/compare/v0.18.1...v0.18.2) (2026-06-27)


### Bug Fixes

* bump console components ([#336](https://github.com/lakekeeper/console/issues/336)) ([b549fd9](https://github.com/lakekeeper/console/commit/b549fd99ac02b238e51534977ad27eab4dc1b551))

## [0.18.1](https://github.com/lakekeeper/console/compare/v0.18.0...v0.18.1) (2026-06-27)


### Bug Fixes

* **ui:** bump console-components to v0.14.1 ([dead27d](https://github.com/lakekeeper/console/commit/dead27df6090eed3a1040df249805fbdd7523b09))
* **ui:** don't call whoami or redirect to login in router guard when authentication is disabled ([dead27d](https://github.com/lakekeeper/console/commit/dead27df6090eed3a1040df249805fbdd7523b09))

## [0.18.0](https://github.com/lakekeeper/console/compare/v0.17.0...v0.18.0) (2026-06-24)


### Features

* **ui:** add datasets tab, file explorer and storage stats ([4adfb52](https://github.com/lakekeeper/console/commit/4adfb52295e66e38f1503c770e46361077c87ff3))

## [0.17.0](https://github.com/lakekeeper/console/compare/v0.16.0...v0.17.0) (2026-06-24)


### Features

* **ui:** add files tab (storage explorer) to table and generic-table pages ([83f827d](https://github.com/lakekeeper/console/commit/83f827db14817f9fd734c165ae4d15e0c511732c))
* **ui:** wire header cog maintenance, reload details on update, drop raw tab ([83f827d](https://github.com/lakekeeper/console/commit/83f827db14817f9fd734c165ae4d15e0c511732c))

## [0.16.0](https://github.com/lakekeeper/console/compare/v0.15.2...v0.16.0) (2026-06-19)


### Features

* **ui:** default Identities to the Users tab ([4b6fc63](https://github.com/lakekeeper/console/commit/4b6fc63454ad40610df6d7a2b0ce5594cff35e15))


### Bug Fixes

* **ui:** bump console-components to v0.12.0 ([4b6fc63](https://github.com/lakekeeper/console/commit/4b6fc63454ad40610df6d7a2b0ce5594cff35e15))
* **ui:** render home logo by giving the v-img an explicit aspect ratio ([4b6fc63](https://github.com/lakekeeper/console/commit/4b6fc63454ad40610df6d7a2b0ce5594cff35e15))
* **ui:** render Identities tabs after permissions load to avoid Roles flash ([4b6fc63](https://github.com/lakekeeper/console/commit/4b6fc63454ad40610df6d7a2b0ce5594cff35e15))

## [0.15.2](https://github.com/lakekeeper/console/compare/v0.15.1...v0.15.2) (2026-06-18)


### Bug Fixes

* **ui:** bump console-components to 0.10.0 ([847de50](https://github.com/lakekeeper/console/commit/847de507de05e310b66d5cf29e0ac4fa03c5fee3))

## [0.15.1](https://github.com/lakekeeper/console/compare/v0.15.0...v0.15.1) (2026-06-17)


### Bug Fixes

* **ui:** bump console-components to v0.9.0 (OneLake) ([c962080](https://github.com/lakekeeper/console/commit/c96208086412ea83c4907f2f1da14acfdc0bac22))

## [0.15.0](https://github.com/lakekeeper/console/compare/v0.14.4...v0.15.0) (2026-06-08)


### Features

* **ui:** add /warehouse/:id/namespace/:nsid/generic-table/:tid detail page ([eeaea2a](https://github.com/lakekeeper/console/commit/eeaea2a6ed491c61f5c0c0836794b3d8ee05faae))
* **ui:** route generic-table tree/list/search clicks to the new page ([eeaea2a](https://github.com/lakekeeper/console/commit/eeaea2a6ed491c61f5c0c0836794b3d8ee05faae))

## [0.14.4](https://github.com/lakekeeper/console/compare/v0.14.3...v0.14.4) (2026-05-27)


### Bug Fixes

* **ui:** bump console-components to v0.7.2 ([a7ddddc](https://github.com/lakekeeper/console/commit/a7ddddc333c3df0c554e836c29c66cfca1774941))
* **ui:** drop obsolete baseUrl from tsconfig ([a7ddddc](https://github.com/lakekeeper/console/commit/a7ddddc333c3df0c554e836c29c66cfca1774941))

## [0.14.3](https://github.com/lakekeeper/console/compare/v0.14.2...v0.14.3) (2026-05-25)


### Bug Fixes

* **ui:** bump @lakekeeper/console-components to v0.7.0 ([2277270](https://github.com/lakekeeper/console/commit/2277270b6e46cf9a2a850fbaebed650ccd406bfd))

## [0.14.2](https://github.com/lakekeeper/console/compare/v0.14.1...v0.14.2) (2026-05-23)


### Bug Fixes

* **deps:** bump @lakekeeper/console-components to v0.6.2 ([937622e](https://github.com/lakekeeper/console/commit/937622ed306b82f0c26e62d10919ad61fccbac46))

## [0.14.1](https://github.com/lakekeeper/console/compare/v0.14.0...v0.14.1) (2026-05-23)


### Bug Fixes

* **deps:** bump @lakekeeper/console-components to v0.6.1 ([6445828](https://github.com/lakekeeper/console/commit/6445828e940e2b72664f5a8ace9b131bc81f20c3))

## [0.14.0](https://github.com/lakekeeper/console/compare/v0.13.16...v0.14.0) (2026-05-10)


### Features

* **console-rs:** add enable_user_surveys flag to LakekeeperConsoleConfig ([bc6fb5d](https://github.com/lakekeeper/console/commit/bc6fb5d7be9bdce9ca8a7296c59d418893c34c7c))
* **ui:** add optional in-app user surveys via Formbricks ([bc6fb5d](https://github.com/lakekeeper/console/commit/bc6fb5d7be9bdce9ca8a7296c59d418893c34c7c))


### Bug Fixes

* **console-rs:** stop build.rs loop on Vue source edits ([509d846](https://github.com/lakekeeper/console/commit/509d846387f97db0d07bcf8ff4963525083ddd30))

## [0.13.16](https://github.com/lakekeeper/console/compare/v0.13.15...v0.13.16) (2026-04-29)


### Bug Fixes

* **ui:** bump console-components to v0.5.7 ([61e520e](https://github.com/lakekeeper/console/commit/61e520e1b16cb48daac314583345d08fe2abd090))
* **ui:** wipe persisted state on fresh bootstrap ([61e520e](https://github.com/lakekeeper/console/commit/61e520e1b16cb48daac314583345d08fe2abd090))

## [0.13.15](https://github.com/lakekeeper/console/compare/v0.13.14...v0.13.15) (2026-04-24)


### Bug Fixes

* **ui:** fix double-slash catalog URL and bump console-components to v0.5.6 ([d476966](https://github.com/lakekeeper/console/commit/d47696688339869a2626d9bcf3714b1ee2742af8))

## [0.13.14](https://github.com/lakekeeper/console/compare/v0.13.13...v0.13.14) (2026-04-21)


### Bug Fixes

* **ui:** bump console-components to v0.5.5 ([709fcf5](https://github.com/lakekeeper/console/commit/709fcf571978d25b6833c1e8f8234885bc84eb81))
* **ui:** pass warehouse-name to TablePreview to fix stale name after rename ([709fcf5](https://github.com/lakekeeper/console/commit/709fcf571978d25b6833c1e8f8234885bc84eb81))

## [0.13.13](https://github.com/lakekeeper/console/compare/v0.13.12...v0.13.13) (2026-04-21)


### Bug Fixes

* **ui:** replace catalog URL placeholder with empty string when not configured ([fb48fc0](https://github.com/lakekeeper/console/commit/fb48fc0375ead3168ea80d3c0c137ef2b255391b))
* **ui:** set ENABLE_AUTHENTICATION and ENABLE_PERMISSIONS to true in placeholder build ([fb48fc0](https://github.com/lakekeeper/console/commit/fb48fc0375ead3168ea80d3c0c137ef2b255391b))

## [0.13.12](https://github.com/lakekeeper/console/compare/v0.13.11...v0.13.12) (2026-04-20)


### Bug Fixes

* **ui:** bump console-components to v0.5.4 ([aaef000](https://github.com/lakekeeper/console/commit/aaef000f8630bf6fa10a51e2a6e311a59f63db16))

## [0.13.11](https://github.com/lakekeeper/console/compare/v0.13.10...v0.13.11) (2026-04-20)


### Bug Fixes

* **ui:** bump console-components to v0.5.2 ([342ec72](https://github.com/lakekeeper/console/commit/342ec7256dc2e6071b1a9f0a4bea53cfe70d7097))

## [0.13.10](https://github.com/lakekeeper/console/compare/v0.13.9...v0.13.10) (2026-04-19)


### Miscellaneous Chores

* **deps-dev:** bump vite from 7.3.2 to 8.0.8 in the vite group ([#266](https://github.com/lakekeeper/console/issues/266)) ([7cb44fd](https://github.com/lakekeeper/console/commit/7cb44fd44beefe66b9e272ecc3d7a9adbde243ac))

## [0.13.9](https://github.com/lakekeeper/console/compare/v0.13.8...v0.13.9) (2026-04-19)


### Miscellaneous Chores

* **deps-dev:** bump unplugin-fonts from 1.4.0 to 2.0.0 ([#267](https://github.com/lakekeeper/console/issues/267)) ([d934b09](https://github.com/lakekeeper/console/commit/d934b090fbffb6fef6c7f4bb6f0e118dfb8c8a01))
* **ui:** upgrade unplugin-fonts to v2 for Vite 8 compatibility ([2878fd9](https://github.com/lakekeeper/console/commit/2878fd9905aee58c8a57cbb648c0185f8b15635f))

## [0.13.8](https://github.com/lakekeeper/console/compare/v0.13.7...v0.13.8) (2026-04-19)


### Miscellaneous Chores

* **deps-dev:** bump globals from 16.5.0 to 17.5.0 in the eslint group ([#265](https://github.com/lakekeeper/console/issues/265)) ([9a4fb3d](https://github.com/lakekeeper/console/commit/9a4fb3ddce7d234f3d12bc0fa87fa4f93bf02360))
* **deps-dev:** bump unplugin-vue-components from 31.1.0 to 32.0.0 ([#268](https://github.com/lakekeeper/console/issues/268)) ([491b850](https://github.com/lakekeeper/console/commit/491b850cd1c80b46817a23d97b9fc6d907328a51))

## [0.13.7](https://github.com/lakekeeper/console/compare/v0.13.6...v0.13.7) (2026-04-19)


### Miscellaneous Chores

* **deps:** update dependency @vitejs/plugin-vue to v6.0.6 ([#261](https://github.com/lakekeeper/console/issues/261)) ([698f6f4](https://github.com/lakekeeper/console/commit/698f6f4bc5b3371e1279ea56043583742ad1b8dd))
* **deps:** update dependency vite to v7.3.2 [security] ([#241](https://github.com/lakekeeper/console/issues/241)) ([17886ff](https://github.com/lakekeeper/console/commit/17886ff81fa2c63069f2a4e17ba028a92b62e28a))

## [0.13.6](https://github.com/lakekeeper/console/compare/v0.13.5...v0.13.6) (2026-04-19)


### Miscellaneous Chores

* **deps:** update dependency @playwright/test to v1.59.1 ([#238](https://github.com/lakekeeper/console/issues/238)) ([091dc08](https://github.com/lakekeeper/console/commit/091dc08d1e64f6ae51658ec813b82fd63cdfe714))
* **deps:** update dependency @types/node to v24.12.2 ([#237](https://github.com/lakekeeper/console/issues/237)) ([2e4d506](https://github.com/lakekeeper/console/commit/2e4d506f447b334308f2d9741316e89821bd8567))
* **deps:** update dependency dotenv to v17.4.2 ([#239](https://github.com/lakekeeper/console/issues/239)) ([76afccf](https://github.com/lakekeeper/console/commit/76afccfd04cff927edff8c94d45d81d92c373755))
* **deps:** update dependency prettier to v3.8.3 ([#242](https://github.com/lakekeeper/console/issues/242)) ([5944e78](https://github.com/lakekeeper/console/commit/5944e780fcfc762f0c93ff5cf8383a731931293f))
* **deps:** update dependency typescript-eslint to v8.58.2 ([#243](https://github.com/lakekeeper/console/issues/243)) ([b7d51e3](https://github.com/lakekeeper/console/commit/b7d51e34376a00c5e2808a280ac3019006c499d4))
* **deps:** update vue ecosystem ([#220](https://github.com/lakekeeper/console/issues/220)) ([92bd5dc](https://github.com/lakekeeper/console/commit/92bd5dce1e812e159946cad6f785be81d8d4ec73))

## [0.13.5](https://github.com/lakekeeper/console/compare/v0.13.4...v0.13.5) (2026-04-19)


### Miscellaneous Chores

* **ui:** migrate from unplugin-vue-router to vue-router v5 ([027f03a](https://github.com/lakekeeper/console/commit/027f03a1d1bb8b805dbcd214fd0a86bb9c1af7f5))

## [0.13.4](https://github.com/lakekeeper/console/compare/v0.13.3...v0.13.4) (2026-04-19)


### Miscellaneous Chores

* **ui:** block all major dependency updates in Renovate ([f448514](https://github.com/lakekeeper/console/commit/f44851454a4c719cd85c2d5e36b8413fd920484c))
* **ui:** fix Renovate config error caused by invalid packageRules fields ([c7d1c42](https://github.com/lakekeeper/console/commit/c7d1c42e109060e24edd5917908f4d6ef5fd1460))
* **ui:** ignore major upgrades for typescript, vuetify, and eslint ([7447a5c](https://github.com/lakekeeper/console/commit/7447a5cbd79c4b3dcd9bc59ab6649f5679f2aac0))
* **ui:** require dashboard approval for major dependency updates ([8f21987](https://github.com/lakekeeper/console/commit/8f21987719db18b170285df8aad65c99c65e1c1d))

## [0.13.3](https://github.com/lakekeeper/console/compare/v0.13.2...v0.13.3) (2026-04-19)


### Bug Fixes

* **deps:** bump console-components to v0.5.1 ([2c15dd2](https://github.com/lakekeeper/console/commit/2c15dd25eace911a7f3b21a55f2ba9c39c832616))

## [0.13.2](https://github.com/lakekeeper/console/compare/v0.13.1...v0.13.2) (2026-03-31)


### Bug Fixes

* **ui:** remove counter chips from Cedar policies vertical tabs ([ddc843d](https://github.com/lakekeeper/console/commit/ddc843ded2ec7527e8a5d0f5993f107ea7e1e50d))

## [0.13.1](https://github.com/lakekeeper/console/compare/v0.13.0...v0.13.1) (2026-03-24)


### Bug Fixes

* patch ([#231](https://github.com/lakekeeper/console/issues/231)) ([ce5fa40](https://github.com/lakekeeper/console/commit/ce5fa404f266f58fa016a7d206dd569c3c7b9011))


### Miscellaneous Chores

* claude ([6ece74f](https://github.com/lakekeeper/console/commit/6ece74f13a717c3ee6d927d180a096b18a3f6a2d))

## [0.13.0](https://github.com/lakekeeper/console/compare/v0.12.7...v0.13.0) (2026-03-22)


### Features

* **ui:** copy path copies quoted identifier to clipboard with snackbar ([de56b71](https://github.com/lakekeeper/console/commit/de56b71a18c7335f54290329097dec1d304a7964))
* **ui:** DDL dialog with read-only SqlEditor for syntax highlighting ([de56b71](https://github.com/lakekeeper/console/commit/de56b71a18c7335f54290329097dec1d304a7964))
* **ui:** DDL generated client-side from Iceberg REST API metadata ([de56b71](https://github.com/lakekeeper/console/commit/de56b71a18c7335f54290329097dec1d304a7964))
* **ui:** kebab menu actions Preview data, Show DDL, Copy path ([de56b71](https://github.com/lakekeeper/console/commit/de56b71a18c7335f54290329097dec1d304a7964))
* **ui:** preview dialog gains Copy path button next to Insert SELECT ([de56b71](https://github.com/lakekeeper/console/commit/de56b71a18c7335f54290329097dec1d304a7964))
* **ui:** replace standalone eye button with kebab menu on table/view nodes ([de56b71](https://github.com/lakekeeper/console/commit/de56b71a18c7335f54290329097dec1d304a7964))
* **ui:** same kebab menu on search results alongside insert button ([de56b71](https://github.com/lakekeeper/console/commit/de56b71a18c7335f54290329097dec1d304a7964))


### Bug Fixes

* **ui:** added Logout button on offline page when auth is enabled ([de56b71](https://github.com/lakekeeper/console/commit/de56b71a18c7335f54290329097dec1d304a7964))
* **ui:** aligned console-plus-components error handling ([de56b71](https://github.com/lakekeeper/console/commit/de56b71a18c7335f54290329097dec1d304a7964))
* **ui:** bump console-components to 0.4.0 and console-plus-components to 0.3.1 ([de56b71](https://github.com/lakekeeper/console/commit/de56b71a18c7335f54290329097dec1d304a7964))
* **ui:** consistent 401 behavior ([de56b71](https://github.com/lakekeeper/console/commit/de56b71a18c7335f54290329097dec1d304a7964))
* **ui:** loading spinners and page-level error alerts for detail pages ([de56b71](https://github.com/lakekeeper/console/commit/de56b71a18c7335f54290329097dec1d304a7964))
* **ui:** normalized server-error handling with fewer retries for 4xx ([de56b71](https://github.com/lakekeeper/console/commit/de56b71a18c7335f54290329097dec1d304a7964))
* **ui:** reduce tree page size from 1000 to 100 and add load-more pagination ([de56b71](https://github.com/lakekeeper/console/commit/de56b71a18c7335f54290329097dec1d304a7964))
* **ui:** unified forbidden/not-found handling and stale update prevention ([de56b71](https://github.com/lakekeeper/console/commit/de56b71a18c7335f54290329097dec1d304a7964))

## [0.12.7](https://github.com/lakekeeper/console/compare/v0.12.6...v0.12.7) (2026-03-16)


### Bug Fixes

* **ui:** hide only chart card on statistics 403 instead of showing error snackbar ([e1f11b2](https://github.com/lakekeeper/console/commit/e1f11b2f6b08a070c9d071d39faa8ec00d5e1d8b))
* **ui:** namespace permissions GRANT button missing due to missing warehouseId prop ([e1f11b2](https://github.com/lakekeeper/console/commit/e1f11b2f6b08a070c9d071d39faa8ec00d5e1d8b))
* **ui:** navigation tree auto-expands to reflect current route ([e1f11b2](https://github.com/lakekeeper/console/commit/e1f11b2f6b08a070c9d071d39faa8ec00d5e1d8b))
* **ui:** navigation tree auto-updates on namespace/table/view create and delete ([e1f11b2](https://github.com/lakekeeper/console/commit/e1f11b2f6b08a070c9d071d39faa8ec00d5e1d8b))
* **ui:** refresh button preserves expanded tree state ([e1f11b2](https://github.com/lakekeeper/console/commit/e1f11b2f6b08a070c9d071d39faa8ec00d5e1d8b))

## [0.12.6](https://github.com/lakekeeper/console/compare/v0.12.5...v0.12.6) (2026-03-15)


### Bug Fixes

* patch console components ([#218](https://github.com/lakekeeper/console/issues/218)) ([0a4e5be](https://github.com/lakekeeper/console/commit/0a4e5bee5784856bb5aec3f7f3d92949cee1e4bc))

## [0.12.5](https://github.com/lakekeeper/console/compare/v0.12.4...v0.12.5) (2026-03-14)


### Bug Fixes

* **ui:** adapt layout heights for 14-inch MacBook screens ([#216](https://github.com/lakekeeper/console/issues/216)) ([01e5368](https://github.com/lakekeeper/console/commit/01e53689d7a934cea702bca28cd84bfb9ff95bf8))
* **ui:** AppBar and BreadcrumbsFromUrl add density=compact to reduce vertical space ([01e5368](https://github.com/lakekeeper/console/commit/01e53689d7a934cea702bca28cd84bfb9ff95bf8))
* **ui:** AppFooter reduce height from 40px to 32px ([01e5368](https://github.com/lakekeeper/console/commit/01e53689d7a934cea702bca28cd84bfb9ff95bf8))
* **ui:** HomeStatistics reduce chart height from 180px to 140px ([01e5368](https://github.com/lakekeeper/console/commit/01e53689d7a934cea702bca28cd84bfb9ff95bf8))
* **ui:** LoQEExplorer fix height and overflow for proper container sizing ([01e5368](https://github.com/lakekeeper/console/commit/01e53689d7a934cea702bca28cd84bfb9ff95bf8))
* **ui:** ProjectManager add overflow-y auto to tabs window and height propagation for statistics tab ([01e5368](https://github.com/lakekeeper/console/commit/01e53689d7a934cea702bca28cd84bfb9ff95bf8))
* **ui:** replace fixed data table heights (60vh, 75vh, 288px) with calc-based responsive heights ([01e5368](https://github.com/lakekeeper/console/commit/01e53689d7a934cea702bca28cd84bfb9ff95bf8))
* **ui:** ServerOverview add max-height with overflow-y auto ([01e5368](https://github.com/lakekeeper/console/commit/01e53689d7a934cea702bca28cd84bfb9ff95bf8))
* **ui:** TableVersioningVisualization fix snapshot-log ordering (topological) and remove diverge-pass double-draw ([01e5368](https://github.com/lakekeeper/console/commit/01e53689d7a934cea702bca28cd84bfb9ff95bf8))
* **ui:** ViewOverview remove double v-card-text wrapping ([01e5368](https://github.com/lakekeeper/console/commit/01e53689d7a934cea702bca28cd84bfb9ff95bf8))
* **ui:** WarehouseStatistics and ProjectStatistics use container-relative height with flex layout ([01e5368](https://github.com/lakekeeper/console/commit/01e53689d7a934cea702bca28cd84bfb9ff95bf8))

## [0.12.4](https://github.com/lakekeeper/console/compare/v0.12.3...v0.12.4) (2026-03-13)


### Bug Fixes

* bump console-components to v0.3.4 ([#214](https://github.com/lakekeeper/console/issues/214)) ([386635f](https://github.com/lakekeeper/console/commit/386635f55a048bfa78332868ce8df7e377fa25d4))

## [0.12.3](https://github.com/lakekeeper/console/compare/v0.12.2...v0.12.3) (2026-03-09)


### Miscellaneous Chores

* update package-lock.json ([#211](https://github.com/lakekeeper/console/issues/211)) ([89411c2](https://github.com/lakekeeper/console/commit/89411c2c7ad7a4c7d9ad647d6eaec24917c5e9ba))

## [0.12.2](https://github.com/lakekeeper/console/compare/v0.12.1...v0.12.2) (2026-03-09)


### Bug Fixes

* **ui:** maintenance - upgrade deps, gitignore DuckDB WASM, CI improvements ([#209](https://github.com/lakekeeper/console/issues/209)) ([b923867](https://github.com/lakekeeper/console/commit/b923867a7f4914388a7560547c6564d13c15d4cd))

## [0.12.1](https://github.com/lakekeeper/console/compare/v0.12.0...v0.12.1) (2026-03-08)


### Miscellaneous Chores

* claude ([bea5e46](https://github.com/lakekeeper/console/commit/bea5e461eb573cdf19c93ee1122bf9b08690f659))
* prettier ([f9845a5](https://github.com/lakekeeper/console/commit/f9845a57cd975ae0b8d6612e0ec9707b3b554fba))

## [0.12.0](https://github.com/lakekeeper/console/compare/v0.11.4...v0.12.0) (2026-03-08)


### Features

* **ui:** add community action cards (Star, Contribute, Share on LinkedIn) to Home page ([c477e37](https://github.com/lakekeeper/console/commit/c477e372f4b915d784e56b40c8dd0fc7557f8dff))
* **ui:** add HomeStatistics dashboard with project/warehouse/table/view counts and API calls area chart ([c477e37](https://github.com/lakekeeper/console/commit/c477e372f4b915d784e56b40c8dd0fc7557f8dff))
* **ui:** add WarehouseStatistics tab with D3 stacked area charts and server-side filtering ([c477e37](https://github.com/lakekeeper/console/commit/c477e372f4b915d784e56b40c8dd0fc7557f8dff))
* **ui:** move GitHub stars to AppBar linked to repository ([c477e37](https://github.com/lakekeeper/console/commit/c477e372f4b915d784e56b40c8dd0fc7557f8dff))
* **ui:** pass storageLayout prop to NamespaceTables and NamespaceViews ([c477e37](https://github.com/lakekeeper/console/commit/c477e372f4b915d784e56b40c8dd0fc7557f8dff))
* **ui:** update Contributing section in README to point to shared CONTRIBUTING.md ([c477e37](https://github.com/lakekeeper/console/commit/c477e372f4b915d784e56b40c8dd0fc7557f8dff))
* **ui:** upgrade console-components to v0.3.0 ([#207](https://github.com/lakekeeper/console/issues/207)) ([c477e37](https://github.com/lakekeeper/console/commit/c477e372f4b915d784e56b40c8dd0fc7557f8dff))


### Bug Fixes

* **ui:** remove deprecated GitHub stats chips, quick access cards, and routeToRoles from Home ([c477e37](https://github.com/lakekeeper/console/commit/c477e372f4b915d784e56b40c8dd0fc7557f8dff))


### Miscellaneous Chores

* add npm link/unlink scripts for local dev ([9b86fbd](https://github.com/lakekeeper/console/commit/9b86fbd261a52ee5096bc107361fb124cfdc3178))
* fix npm link compatibility for singleton packages ([bb83205](https://github.com/lakekeeper/console/commit/bb83205dda63a19777c233e010a217084f3207e3))

## [0.11.4](https://github.com/lakekeeper/console/compare/v0.11.3...v0.11.4) (2026-03-07)


### Bug Fixes

* patch ([#203](https://github.com/lakekeeper/console/issues/203)) ([c9443cf](https://github.com/lakekeeper/console/commit/c9443cf124ad37fddb1e931ec52ee8558ed42c1c))
* patch components to 0.2.22 ([#195](https://github.com/lakekeeper/console/issues/195)) ([58e2ea2](https://github.com/lakekeeper/console/commit/58e2ea2f420c96118cb819dfc4af47c6960087d8))
* patch version ([#197](https://github.com/lakekeeper/console/issues/197)) ([a78db64](https://github.com/lakekeeper/console/commit/a78db649b239cfa57f43b88fcf06b06d3e47b764))
* patch version console-components ([#202](https://github.com/lakekeeper/console/issues/202)) ([6b714a8](https://github.com/lakekeeper/console/commit/6b714a8d96ca9c2efd96c147e7aaa10782bd9d3a))
* query iverload ([#200](https://github.com/lakekeeper/console/issues/200)) ([051be2f](https://github.com/lakekeeper/console/commit/051be2fdb4791a12c0474a47739580bfed3fb6e4))
* ui improvements ([#199](https://github.com/lakekeeper/console/issues/199)) ([a88b087](https://github.com/lakekeeper/console/commit/a88b08712e51292af22a7788e55cd1b047636792))
* **ui:** bump console-components to v0.2.31 ([#205](https://github.com/lakekeeper/console/issues/205)) ([78fb496](https://github.com/lakekeeper/console/commit/78fb4968b0f3c7813b60d657914a73bc665d5e39))
* **ui:** handle sub-namespaces with dots in API calls, DuckDB SQL, and SQL autocomplete ([4afec4f](https://github.com/lakekeeper/console/commit/4afec4f96f9edcca7d3d98dfa3f86b541a5954bb))

## [0.11.3](https://github.com/lakekeeper/console/compare/v0.11.2...v0.11.3) (2026-01-29)


### Bug Fixes

* reload nav tabs ([#193](https://github.com/lakekeeper/console/issues/193)) ([8d05ed5](https://github.com/lakekeeper/console/commit/8d05ed561e33b2c93c65e52d05bbccf1c62cd759))

## [0.11.2](https://github.com/lakekeeper/console/compare/v0.11.1...v0.11.2) (2026-01-29)


### Bug Fixes

* duckdb attach catalog improvements ([#189](https://github.com/lakekeeper/console/issues/189)) ([e445a31](https://github.com/lakekeeper/console/commit/e445a31aa0fefb100e15e3b8c241deb43fe468e0))

## [0.11.1](https://github.com/lakekeeper/console/compare/v0.11.0...v0.11.1) (2026-01-06)


### Bug Fixes

* Remove dependency on unmaintained lib derivative ([52f79cc](https://github.com/lakekeeper/console/commit/52f79cccebba1b0e9d69b2be0f28250bf338e175))
* rust build script should not copy target ([#184](https://github.com/lakekeeper/console/issues/184)) ([2734b52](https://github.com/lakekeeper/console/commit/2734b5220c328b4e004ca6fbd602f8a9aa6c6b3f))

## [0.11.0](https://github.com/lakekeeper/console/compare/v0.10.3...v0.11.0) (2026-01-01)


### Miscellaneous Chores

* component logic ([#168](https://github.com/lakekeeper/console/issues/168)) ([233a866](https://github.com/lakekeeper/console/commit/233a8664035e7d15750467966309370c5824edc0))

## [0.10.3](https://github.com/lakekeeper/console/compare/v0.10.2...v0.10.3) (2025-10-28)


### Bug Fixes

* create s3 with aws identity ([#171](https://github.com/lakekeeper/console/issues/171)) ([69a918c](https://github.com/lakekeeper/console/commit/69a918cf20a3cb8d32fe1ced00b89be62fbb76fe))

## [0.10.2](https://github.com/lakekeeper/console/compare/v0.10.1...v0.10.2) (2025-10-05)


### Features

* filter warehouses ([#166](https://github.com/lakekeeper/console/issues/166)) ([1e1078c](https://github.com/lakekeeper/console/commit/1e1078cb81e748b997a76102ffd79bff210fc5a6))


### Bug Fixes

* user pagination and search ([#164](https://github.com/lakekeeper/console/issues/164)) ([4221f1c](https://github.com/lakekeeper/console/commit/4221f1c2e33eb8d803cd7d756242cb72413c90e0))


### Miscellaneous Chores

* release 0.10.1 ([600666c](https://github.com/lakekeeper/console/commit/600666cc6554918e9df128cabf47480e1863caa1))
* release 0.10.2 ([32198a0](https://github.com/lakekeeper/console/commit/32198a0f71b21a9feaf34870744d2900e3bc2df6))

## [0.10.1](https://github.com/lakekeeper/console/compare/v0.10.1...v0.10.1) (2025-10-03)


### Features

* filter warehouses ([#166](https://github.com/lakekeeper/console/issues/166)) ([1e1078c](https://github.com/lakekeeper/console/commit/1e1078cb81e748b997a76102ffd79bff210fc5a6))


### Bug Fixes

* user pagination and search ([#164](https://github.com/lakekeeper/console/issues/164)) ([4221f1c](https://github.com/lakekeeper/console/commit/4221f1c2e33eb8d803cd7d756242cb72413c90e0))


### Miscellaneous Chores

* release 0.10.1 ([600666c](https://github.com/lakekeeper/console/commit/600666cc6554918e9df128cabf47480e1863caa1))

## [0.10.1](https://github.com/lakekeeper/console/compare/v0.10.0...v0.10.1) (2025-09-29)


### Bug Fixes

* UI added entity name ([#162](https://github.com/lakekeeper/console/issues/162)) ([b72f1bf](https://github.com/lakekeeper/console/commit/b72f1bf0a44cb78539db338856394e7128a2a828))

## [0.10.0](https://github.com/lakekeeper/console/compare/v0.9.0...v0.10.0) (2025-09-28)


### Features

* add Task Manager with filtering, pagination, and task actions ([761e842](https://github.com/lakekeeper/console/commit/761e8422082c80b060b5524ad53c700258574c8b))
* **insights:** add Table Details and Branch Visualization ([761e842](https://github.com/lakekeeper/console/commit/761e8422082c80b060b5524ad53c700258574c8b))
* **insights:** add View Details and View History with rich timelines ([761e842](https://github.com/lakekeeper/console/commit/761e8422082c80b060b5524ad53c700258574c8b))
* search tables and vie inside warehouse ([#161](https://github.com/lakekeeper/console/issues/161)) ([481a201](https://github.com/lakekeeper/console/commit/481a201cd52f4f6abefdd1879ce191a81960cc0e))
* **tasks:** add task tabs to warehouse, table, and view pages ([761e842](https://github.com/lakekeeper/console/commit/761e8422082c80b060b5524ad53c700258574c8b))
* **tasks:** implement per-warehouse queue configuration with friendly naming ([761e842](https://github.com/lakekeeper/console/commit/761e8422082c80b060b5524ad53c700258574c8b))
* **ui:** add copy-to-clipboard for JSON data in tables and views ([761e842](https://github.com/lakekeeper/console/commit/761e8422082c80b060b5524ad53c700258574c8b))
* **warehouse:** add STS Session Tags editor for S3 configuration ([761e842](https://github.com/lakekeeper/console/commit/761e8422082c80b060b5524ad53c700258574c8b))


### Bug Fixes

* **console-rs:** correct path to node build artifacts ([#155](https://github.com/lakekeeper/console/issues/155)) ([64dc2e6](https://github.com/lakekeeper/console/commit/64dc2e632ab3762517064c4dc925c1699d5392f7))
* tasks access ([#156](https://github.com/lakekeeper/console/issues/156)) ([be83bfa](https://github.com/lakekeeper/console/commit/be83bfa3493099ffd14652f50414d8536e77f4ca))
* **ui:** improve gesture handling to prevent accidental navigation on macOS/Safari ([761e842](https://github.com/lakekeeper/console/commit/761e8422082c80b060b5524ad53c700258574c8b))

## [0.9.0](https://github.com/lakekeeper/console/compare/v0.8.0...v0.9.0) (2025-08-06)


### Features

* add multi project support ([#145](https://github.com/lakekeeper/console/issues/145)) ([26d70fe](https://github.com/lakekeeper/console/commit/26d70fe56d00fb484aabff01403d75c6100e9e0a))


### Bug Fixes

* publish build ([6222b60](https://github.com/lakekeeper/console/commit/6222b60c35fd1622d20fb654b93dfdfdfa9f72fe))

## [0.8.0](https://github.com/lakekeeper/console/compare/v0.7.0...v0.8.0) (2025-06-15)


### Features

* Add new warehouse as json object ([#126](https://github.com/lakekeeper/console/issues/126)) ([5fd4c92](https://github.com/lakekeeper/console/commit/5fd4c922a69e22d1d4be2be70ad4050a04fd3d9a))
* Support UI beeing hosted with a prefix in the URL path ([#140](https://github.com/lakekeeper/console/issues/140)) ([bb0cc91](https://github.com/lakekeeper/console/commit/bb0cc913519977436b2e6e85a9ae622936051510))
* use different token for authentication  ([#141](https://github.com/lakekeeper/console/issues/141)) ([446a341](https://github.com/lakekeeper/console/commit/446a341a8318c4ed309632da559a00b87531148a))


### Bug Fixes

* assign permissions ([#130](https://github.com/lakekeeper/console/issues/130)) ([e250484](https://github.com/lakekeeper/console/commit/e25048477f1896ce608ba5a3bfeef7268655c30e))
* big int represented as string([#125](https://github.com/lakekeeper/console/issues/125)) ([ffeb188](https://github.com/lakekeeper/console/commit/ffeb18850ec5fd7fe0db25d1e17858af3a91bf2d))
* rename switch field push-s3-delete-disabled ([#131](https://github.com/lakekeeper/console/issues/131)) ([9cf6414](https://github.com/lakekeeper/console/commit/9cf64142784f996079e943d91cadee0330031d45))
* role owner can delete role ([#139](https://github.com/lakekeeper/console/issues/139)) ([e7d42ce](https://github.com/lakekeeper/console/commit/e7d42cec8ae5f87618ec427ce2a7fabe98c59468))
* Typo for recursive deletion ([e3b6dc8](https://github.com/lakekeeper/console/commit/e3b6dc81212a60e1354b1b9d5da8374b98828be5))
* wrong data type of sts-token-validity-seconds and S3 update profile ([#134](https://github.com/lakekeeper/console/issues/134)) ([7d41a48](https://github.com/lakekeeper/console/commit/7d41a4871631b6ca24613d2f874845e7fd91b6e1))

## [0.7.0](https://github.com/lakekeeper/console/compare/v0.6.0...v0.7.0) (2025-04-13)


### Features

* GCP & Azure System Identities, Delete Options ([#114](https://github.com/lakekeeper/console/issues/114)) ([#114](https://github.com/lakekeeper/console/issues/114)) ([5cca272](https://github.com/lakekeeper/console/commit/5cca272ebccd673c5f3ed9a69a77227c78b1019c))


### Bug Fixes

* added project statistics if auth is off ([#110](https://github.com/lakekeeper/console/issues/110)) ([c38c0cf](https://github.com/lakekeeper/console/commit/c38c0cf8f2c9851a8e5d104c6eaf6d056ad62d73))
* **deps:** update dependency @wdns/vue-code-block to v2.3.5 ([#61](https://github.com/lakekeeper/console/issues/61)) ([f75a544](https://github.com/lakekeeper/console/commit/f75a544fb1533defd4b1f07df1cb0a76f162e00d))
* **deps:** update dependency pinia-plugin-persistedstate-2 to v2.0.30 ([#115](https://github.com/lakekeeper/console/issues/115)) ([84312b8](https://github.com/lakekeeper/console/commit/84312b8ea2e61b3f324f4d18d45630eb37220441))

## [0.6.0](https://github.com/lakekeeper/console/compare/v0.5.0...v0.6.0) (2025-04-07)


### Features

* AppBar help button ([#100](https://github.com/lakekeeper/console/issues/100)) ([e0fb0f4](https://github.com/lakekeeper/console/commit/e0fb0f43195657f1271e38613e96b597c42e438a))
* **az:** add shared key auth for azure ([#94](https://github.com/lakekeeper/console/issues/94)) ([0e2a548](https://github.com/lakekeeper/console/commit/0e2a5482b3a21c7b148cf013d1f497ec0cacd453))
* expand and collapse raw iceberg table representation ([#98](https://github.com/lakekeeper/console/issues/98)) ([c32b19f](https://github.com/lakekeeper/console/commit/c32b19fafd52b7b7692f37046cdf09cc2862c657))
* Update OpenAPI, Add assume-role-arn, Add S3 System Identities  ([#106](https://github.com/lakekeeper/console/issues/106)) ([4a0e707](https://github.com/lakekeeper/console/commit/4a0e7077dbad236e2ef3c7cdbc37c097a3d7474b))
* warehouse and project statistics ([#109](https://github.com/lakekeeper/console/issues/109)) ([4a32d6e](https://github.com/lakekeeper/console/commit/4a32d6e2fca4a80e1fb7bd91a3ff83cc92216dcf))


### Bug Fixes

* spelling ([#99](https://github.com/lakekeeper/console/issues/99)) ([277e6f0](https://github.com/lakekeeper/console/commit/277e6f0884e8dbcf3e17071368ca8f4e6d1c378d))
* Storage Profile required fields for S3-compat storage ([#105](https://github.com/lakekeeper/console/issues/105)) ([036dddd](https://github.com/lakekeeper/console/commit/036dddd01dec7c34ca4bf05852fae034a57a6f74))
* text and PyIceberg connect option ([#97](https://github.com/lakekeeper/console/issues/97)) ([e8426f0](https://github.com/lakekeeper/console/commit/e8426f02c3c924d24079eb8a2085f852eadd6a3c))
* update profile and update credentials UI ([#96](https://github.com/lakekeeper/console/issues/96)) ([ffc8b30](https://github.com/lakekeeper/console/commit/ffc8b3093f93128b068d631ca88f16e985e6d80e))

## [0.5.0](https://github.com/lakekeeper/console/compare/v0.4.0...v0.5.0) (2025-02-27)


### Features

* added s3 path sytle access option ([#81](https://github.com/lakekeeper/console/issues/81)) ([11abbcf](https://github.com/lakekeeper/console/commit/11abbcfa25a179b5bc57dfb9bb38d71a63095988))
* allow-alternative-protocols ([#87](https://github.com/lakekeeper/console/issues/87)) ([4c67bf7](https://github.com/lakekeeper/console/commit/4c67bf761e7a8c2d294221158917cd4a571c4587))
* update warehouse profile ([#88](https://github.com/lakekeeper/console/issues/88)) ([7cd090a](https://github.com/lakekeeper/console/commit/7cd090a76757a70085783403c47019577652f421))


### Bug Fixes

* **deps:** update dependency pinia-plugin-persistedstate-2 to v2.0.28 ([#68](https://github.com/lakekeeper/console/issues/68)) ([66dcf9f](https://github.com/lakekeeper/console/commit/66dcf9f49863ac88535105a7f58ded5df179a808))

## [0.4.0](https://github.com/lakekeeper/console/compare/v0.3.0...v0.4.0) (2025-01-07)


### Features

* copy user id from user table ([#77](https://github.com/lakekeeper/console/issues/77)) ([eacc396](https://github.com/lakekeeper/console/commit/eacc39688b191262cce0dca68bf3d1d2d2a8e0cc))
* warning banner auth is off and .env to manage enabledPermissions to overwrite  'authz-backend' ([#73](https://github.com/lakekeeper/console/issues/73)) ([ec73260](https://github.com/lakekeeper/console/commit/ec73260c3271d5f3155b9b0c17900814761fa841))


### Bug Fixes

* enable trino nested namespaces ([#76](https://github.com/lakekeeper/console/issues/76)) ([6a13bd2](https://github.com/lakekeeper/console/commit/6a13bd2b39dba7ecdae28043bad9c64434125fee))
* keep permission data on existing object by cancel ([#79](https://github.com/lakekeeper/console/issues/79)) ([de08068](https://github.com/lakekeeper/console/commit/de080681e1b6f21d1bad2d7654a6026a3723b63f))

## [0.3.0](https://github.com/lakekeeper/console/compare/v0.2.0...v0.3.0) (2024-12-17)


### Features

* Introduce VITE_ENABLE_PERMISSIONS, rename VITE_ENABLE_AUTHORIZATION ([#72](https://github.com/lakekeeper/console/issues/72)) ([a3af238](https://github.com/lakekeeper/console/commit/a3af238110dec9f27901a1a16c603003fc42c046))


### Bug Fixes

* aws key prefix is optional ([#65](https://github.com/lakekeeper/console/issues/65)) ([5683708](https://github.com/lakekeeper/console/commit/568370898e4580e6fb686dd40fd766a768c7026c))
* UI by enabled authentication and disabled authorization ([#70](https://github.com/lakekeeper/console/issues/70)) ([d29d453](https://github.com/lakekeeper/console/commit/d29d453370217ea4d2d55de26b3e35f8a67a4b6b))

## [0.2.0](https://github.com/lakekeeper/console/compare/v0.1.0...v0.2.0) (2024-12-12)


### Features

* Add azure key-prefix field ([#40](https://github.com/lakekeeper/console/issues/40)) ([a49f53d](https://github.com/lakekeeper/console/commit/a49f53d118d1f0aeda598449cf324e11845e4368))
* Add id search user or role ([#43](https://github.com/lakekeeper/console/issues/43)) ([68651b2](https://github.com/lakekeeper/console/commit/68651b224e2b3fa7c441584dabf4cc326bd353c3))
* Add load tab data ([#45](https://github.com/lakekeeper/console/issues/45)) ([edebbc7](https://github.com/lakekeeper/console/commit/edebbc735c2272d074451b1de0e944a1738e9e34))
* connect compute ([#60](https://github.com/lakekeeper/console/issues/60)) ([633c94c](https://github.com/lakekeeper/console/commit/633c94c6d0a4702095f3d4983bcfb7ee24b691ae))
* get token ([#51](https://github.com/lakekeeper/console/issues/51)) ([02b5176](https://github.com/lakekeeper/console/commit/02b5176ca7b09a749da43bfbeccd27e775542156))
* undrop tabulars ([#44](https://github.com/lakekeeper/console/issues/44)) ([b250595](https://github.com/lakekeeper/console/commit/b250595e7b23ed2d18442939f694ea7d0bc24cf1))


### Bug Fixes

* callback.vue user import ([#49](https://github.com/lakekeeper/console/issues/49)) ([f832aab](https://github.com/lakekeeper/console/commit/f832aab686aeb9180482e3d1dde55aac22a5c6f6))
* refresh tab after delete ([#47](https://github.com/lakekeeper/console/issues/47)) ([283644d](https://github.com/lakekeeper/console/commit/283644d11a66f284d7915ffa83a1f2dfa760b00f))
* rename-project ([#58](https://github.com/lakekeeper/console/issues/58)) ([15c7309](https://github.com/lakekeeper/console/commit/15c730976eccc666f1ef5344551d3ef937e47ebe))
* rust build location ([#38](https://github.com/lakekeeper/console/issues/38)) ([6d54659](https://github.com/lakekeeper/console/commit/6d5465997c17191ffe28e04b1653b4f4356da521))

## 0.1.0 (2024-12-06)


### Features

* added rename user , rename s3 flavor ([#34](https://github.com/lakekeeper/console/issues/34)) ([ebfb456](https://github.com/lakekeeper/console/commit/ebfb456f69e349a91e7be2672eaee5deab289b07))
* Authorization resources ([#26](https://github.com/lakekeeper/console/issues/26)) ([3f88cda](https://github.com/lakekeeper/console/commit/3f88cda4bc9d148de303af86f48232169ece19ea))
* Better S3 placeholders ([#35](https://github.com/lakekeeper/console/issues/35)) ([a023c9d](https://github.com/lakekeeper/console/commit/a023c9df46b64b71962e67ce794a8f25423cbcb7))
* embedded rust ([#15](https://github.com/lakekeeper/console/issues/15)) ([d7e9010](https://github.com/lakekeeper/console/commit/d7e901001dcf9a0a29554aaa2939fe772c9e3d5c))
* parse first and given names from name field in profile ([c925d1e](https://github.com/lakekeeper/console/commit/c925d1ee8076b3455f03a9d4eaf1413c5765be74))
* Use S3 logo for s3-compat storages ([#33](https://github.com/lakekeeper/console/issues/33)) ([de27d7d](https://github.com/lakekeeper/console/commit/de27d7d9301b264054a0a37cb6219af99d48268e))


### Bug Fixes

* **deps:** update dependency axios to v1.7.9 ([#4](https://github.com/lakekeeper/console/issues/4)) ([9dcb6bb](https://github.com/lakekeeper/console/commit/9dcb6bbab5075a12170bd42626d21e9d18824421))
* fixed gcs and az ([#20](https://github.com/lakekeeper/console/issues/20)) ([b573918](https://github.com/lakekeeper/console/commit/b57391818b64d638716b55ba53908caf216b8cbc))
* gcs key details and initial message on bootstrap ([#32](https://github.com/lakekeeper/console/issues/32)) ([6aaff01](https://github.com/lakekeeper/console/commit/6aaff010af427eb84ad11d268c97c86ea3407cf2))


### Miscellaneous Chores

* release 0.1.0 ([3b9c636](https://github.com/lakekeeper/console/commit/3b9c6363357f2c7d429f9c287d9e7145ce68ad81))
