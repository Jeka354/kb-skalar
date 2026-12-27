---
title: "Не работает авторизация в Шлюзе после смены токена"
description: "Материал по машине МХД.О: не работает авторизация в шлюзе после смены токена."
sidebar_position: 30
tags: [troubleshooting]
machine: mxd-o
version: "X.Y (уточнить)"
---

<!-- TODO(review): версия машины МХД.О не указана в экспорте — уточнить -->

По мотивам 

[SUPSK-303](https://jira.skala-r.ru/browse/SUPSK-303?src=confmacro) - Jira issue doesn't exist or you don't have permission to view it.

После смены токена для keycloak и добавления его в s3gateway.config.json авторизация работала какое то время. В последствии было замечено, что авторизация не работает.

&lt;!-- TODO(review): изображение 189209902.png не входило в экспорт Confluence — вставить в static/img после доэкспорта -->

При этом в /var/log/skala-s3gw-control/control.log наблюдаются ошибки типа:

FAILED ( get token: 400 Bad Requset: invalid Grant: code not valid)

&lt;!-- TODO(review): изображение 189209901.png не входило в экспорт Confluence — вставить в static/img после доэкспорта -->

Со стороны Keycloak в событиях происходит следующее:

CODE\_TO\_TOKEN ERROR (Invalid token)

&lt;!-- TODO(review): изображение 189209900.png не входило в экспорт Confluence — вставить в static/img после доэкспорта -->

**Решением является либо перегенерация клиента и его секрета с последующим изменением конфигурации в s3gateway.config.json, либо регенерация токена и проверка имени клиента в s3gateway.config.json.**

**В любом случае здесь присутствует человеческая ошибка при копировании, либо лишние символы в паре клиент/ключ.**
