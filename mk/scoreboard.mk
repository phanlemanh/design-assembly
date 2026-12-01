CHECK_TARGETS += scoreboard-check

.PHONY: scoreboard-check

scoreboard-check: ## Check the scoreboard of spec 0022: its definition, thresholds and their versions
	@node --test tools/scoreboard_test.mjs > /dev/null 2>&1 || (node --test tools/scoreboard_test.mjs; exit 1)
	@node tools/scoreboard.mjs --check
