CHECK_TARGETS += scoreboard-check

.PHONY: scoreboard-check

SCOREBOARD_TESTS := tools/scoreboard_test.mjs tools/scoreboard_count_test.mjs

scoreboard-check: ## Check the scoreboard of spec 0022: its definition, thresholds, versions and counting commands
	@node --test $(SCOREBOARD_TESTS) > /dev/null 2>&1 || (node --test $(SCOREBOARD_TESTS); exit 1)
	@node tools/scoreboard.mjs --check
