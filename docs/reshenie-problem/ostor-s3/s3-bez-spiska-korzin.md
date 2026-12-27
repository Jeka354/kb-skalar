---
title: "S3 подключается, но не возвращает список корзин"
description: "Материал по машине МХД.О: s3 подключается, но не возвращает список корзин."
sidebar_position: 100
tags: [troubleshooting]
machine: mxd-o
version: "X.Y (уточнить)"
---

<!-- TODO(review): версия машины МХД.О не указана в экспорте — уточнить -->

## Вопрос

Почему S3-клиент после подключения к хранилищу не может получить список корзин – запрос завершается ошибкой 500?

## Ответ

Потому что в тенанте отсутствует сервис ACC.

Проверьте логи сервиса `s3gw`. Если в них присутствуют сообщения вида:

```
2024-05-23 13:43:48.377 shutdown failed - Transport endpoint is not connected
2024-05-23 13:43:55.096 pcs_stor_get_acc_svc: NULL
2024-05-23 13:44:02.412 pcs_stor_get_acc_svc: NULL
2024-05-23 13:44:10.033 pcs_stor_get_acc_svc: NULL
2024-05-23 13:44:12.154 pcs_stor_get_acc_svc: NULL
2024-05-23 13:44:18.869 pcs_stor_get_acc_svc: NULL
2024-05-23 13:44:26.183 pcs_stor_get_acc_svc: NULL
2024-05-23 13:44:33.802 pcs_stor_get_acc_svc: NULL
2024-05-23 13:44:35.920 pcs_stor_get_acc_svc: NULL
2024-05-23 13:44:42.643 pcs_stor_get_acc_svc: NULL
2024-05-23 13:44:49.967 pcs_stor_get_acc_svc: NULL
2024-05-23 13:44:57.592 pcs_stor_get_acc_svc: NULL
2024-05-23 13:44:59.709 pcs_stor_get_acc_svc: NULL
2024-05-23 13:45:06.431 pcs_stor_get_acc_svc: NULL
2024-05-23 13:45:13.751 pcs_stor_get_acc_svc: NULL
2024-05-23 13:45:21.374 pcs_stor_get_acc_svc: NULL
2024-05-23 13:45:23.491 pcs_stor_get_acc_svc: NULL
2024-05-23 13:52:30.422 pcs_stor_get_acc_svc: NULL
2024-05-23 13:53:21.505 pcs_stor_get_acc_svc: NULL
```

```
Создайте сервис ACC:  

```

```bash
ostor-ctl add-acc -V <VOL_id тенанта> -s /mnt/vstorage/vols/ostor
```

```
После создания сервиса повторите запрос списка корзин.
```

:::warning[🔗 Связанные материалы]

- Страница:

  copy: Замена вышедшего из строя узла МХД.О (РедОС 7.3) <!-- TODO(review): в исходнике ссылка на страницу Confluence вне экспорта: «copy_ Замена вышедшего из строя узла МХД.О (РедОС 7.3).md» -->
- Страница:

  copy: Замена сертификата тенанта в базе данных&lt;!-- TODO(review): в исходнике ссылка на страницу Confluence вне экспорта: «copy_ Замена сертификата тенанта в базе данных.md» -->
- Страница:

  [copy: Ошибка "Connection aborted with error Authentication failure due to wrong credentials"](/mxd-o/reshenie-problem/ostor-s3/oshibka-authentication-failure)

:::
