.PHONY: install up down logs migrate update backup uninstall

install:
	./scripts/install.sh

up:
	docker compose --env-file .env up -d

down:
	docker compose --env-file .env down

logs:
	docker compose --env-file .env logs -f app

migrate:
	docker compose --env-file .env run --rm migrate

update:
	./scripts/update.sh

backup:
	./scripts/backup.sh

uninstall:
	./scripts/uninstall.sh
