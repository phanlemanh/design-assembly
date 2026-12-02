CHECK_TARGETS += charter-check

.PHONY: charter-check

charter-check: ## Check that a specification and a stage written after the charter say how they fit wiki/charter.md
	@node --test tools/charter_test.mjs > /dev/null 2>&1 || (node --test tools/charter_test.mjs; exit 1)
	@node tools/charter.mjs
