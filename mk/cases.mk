CHECK_TARGETS += cases-check

.PHONY: cases-check

cases-check: ## Check the case set of stage 26 and say what it does not cover
	@node --test tools/cases_test.mjs > /dev/null 2>&1 || (node --test tools/cases_test.mjs; exit 1)
	@node tools/cases.mjs
