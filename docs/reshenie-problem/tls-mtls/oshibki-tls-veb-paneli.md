---
title: "Ошибки TLS-сертификатов веб-панели"
description: "Материал по машине МХД.О: ошибки tls-сертификатов веб-панели."
sidebar_position: 30
tags: [troubleshooting]
machine: mxd-o
version: "X.Y (уточнить)"
---

<!-- TODO(review): версия машины МХД.О не указана в экспорте — уточнить -->

|  |  |
| --- | --- |
| Задача | Диагностика и устранение ошибок взаимной TLS-сертификатов и приватных ключей в конфигурации Nginx веб-панели МХД.О |
| Авторы | - **Оригинал:** Михаил Дегтярев<br />- **Редактор:** Евгения Александрова |

:::warning

Ошибки конфигурации диагностируются командой `nginx -t` на этапе проверки синтаксиса до применения изменений.

:::

:::danger

Предупреждение

Никогда не выполняйте `systemctl reload nginx` без предварительной проверки синтаксиса конфигурационных файлов.

:::
## Некорректное содержимое файла сертификата

**Воспроизведение ошибки:** выполнение команды `nginx -t` возвращает ошибку

:::warning

```
nginx: [emerg] cannot load certificate "/etc/nginx/ssl/webui-skala-test.crt": PEM_read_bio_X509_AUX() failed (SSL: error:0909006C:PEM routines:get_name:no start line:Expecting: TRUSTED CERTIFICATE)
nginx: configuration file /etc/nginx/nginx.conf test failed
```

:::
**Причина возникновения:** файл перезаписан некорректными данными (например, при ошибке в пути команды `cat`). Файл сохраняет корректные права и размер, но его содержимое не соответствует формату PEM.

**Решение:** выполняется повторная корректная перезапись файла сертификата из исходного каталога.

## Несоответствие сертификата и приватного ключа

**Воспроизведение ошибки:** выполнение `nginx -t` возвращает ошибку

:::warning

```
nginx: [emerg] SSL_CTX_use_PrivateKey_file("/etc/nginx/ssl/webui-skala-test.key") failed
(SSL: error:0B080074:x509 certificate routines:X509_check_private_key:key values mismatch)
nginx: configuration file /etc/nginx/nginx.conf test failed
```

:::
**Причина возникновения:** файлы сертификата и ключа, указанные в конфигурации `/etc/nginx/conf.d/s3_gateway.conf`, принадлежат разным парам.

**Решение:** выполняется проверка соответствия модулей файлов

```bash
openssl x509 -noout -modulus -in /etc/nginx/ssl/webui-skala-test.crt | md5sum
openssl rsa  -noout -modulus -in /etc/nginx/ssl/webui-skala-test.key | md5sum
```

:::tip

Критерий проверки

Совпадение вычисленных хэшей подтверждает принадлежность файлов одной паре.

:::

:::danger

При расхождении требуется замена на корректную пару.

:::
