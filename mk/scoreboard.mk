CHECK_TARGETS += scoreboard-check

.PHONY: scoreboard-check

SCOREBOARD_TESTS := tools/scoreboard_test.mjs tools/scoreboard_rules_test.mjs tools/scoreboard_count_test.mjs tools/scoreboard_structure_test.mjs tools/scoreboard_against_test.mjs tools/scoreboard_consistency_test.mjs tools/scoreboard_screens_test.mjs tools/scoreboard_follow_test.mjs tools/scoreboard_imports_test.mjs tools/scoreboard_run_test.mjs tools/scoreboard_case_run_test.mjs tools/scoreboard_case_copies_test.mjs tools/scoreboard_case_file_test.mjs tools/scoreboard_signed_verdicts_test.mjs

scoreboard-check: ## Check the scoreboard of spec 0022: definition, thresholds, task sets, runs and counting commands
	@node --test $(SCOREBOARD_TESTS) > /dev/null 2>&1 || (node --test $(SCOREBOARD_TESTS); exit 1)
	@node tools/scoreboard.mjs --check
	@node tools/scoreboard_run.mjs --check
