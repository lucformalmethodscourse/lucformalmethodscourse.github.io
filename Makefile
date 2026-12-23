# Site and book use the same MyST project. Serialize combined builds because
# both exports write to the shared _build directory.
MYST = myst build --strict --ci --max-size-webp 2

.NOTPARALLEL:
.PHONY: all site html pdf
all: html pdf

site:
	$(MYST) --site

html:
	$(MYST) --html
	node scripts/redirects.mjs

pdf:
	node scripts/build-pdf.mjs
