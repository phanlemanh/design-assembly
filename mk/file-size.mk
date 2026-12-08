CHECK_TARGETS += file-size-check

.PHONY: file-size-check file-size-update

file-size-check: ## Check that no code file grew past 800 lines, or past its count in tools/file_size.json
	@node --test tools/file_size_test.mjs > /dev/null 2>&1 || (node --test tools/file_size_test.mjs; exit 1)
	@node tools/file_size.mjs

file-size-update: ## Lower the counts in tools/file_size.json to the files' sizes of today; it never raises or adds
	@node tools/file_size.mjs --update
