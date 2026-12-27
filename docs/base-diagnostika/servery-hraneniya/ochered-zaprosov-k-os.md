---
title: "Просмотр очереди запросов к OS"
description: "Материал по машине МХД.О: просмотр очереди запросов к os."
sidebar_position: 50
tags: [how-to]
machine: mxd-o
version: "X.Y (уточнить)"
---

<!-- TODO(review): версия машины МХД.О не указана в экспорте — уточнить -->

Просмотр очередей запросов к ostor, в ручном режиме.

```bash
#!/bin/bash

vols=$(ostor-ctl get-endpoints | jq -r '.[].Vol_ID' | uniq)
for v in $vols
do
    if [[ $v == "0000000000000000" ]] ; then
        continue
    fi
    echo "Volume $v:"
    for i in $(ostor-ctl get-endpoints | jq -r '.[] | select(.Vol_ID == "'$v'") | select(.Name == "OS") | .Svc_ID + "|" + .Address')
    do
        IFS="|" read os addr <<<$i
        echo $os": "$(curl -s $addr/metrics | grep ostor_os_nr_pending\{ | awk '{print $2}')
    done
    echo ""
done

```

Скрипт нужно запускать на каждой ноде хранения отдельно.

К сожалению, обновление происходит достаточно часто, поэтому полученные значения очередей для OS можно использовать косвенно, для утверждения флудинга сервиса S3GW, или повышенной нагрузки на один из сервисов.

Запускать мониторинг в удобном формате, при подаче нагрузки можно с помощью watch.

Для этого скрипт нужно положить в файл и предоставить права на выполнение

```bash
cat <<EOF | tee os-nr-mon.sh
#!/bin/bash

vols=$(ostor-ctl get-endpoints | jq -r '.[].Vol_ID' | uniq)
for v in $vols
do
    if [[ $v == "0000000000000000" ]] ; then
        continue
    fi
    echo "Volume $v:"
    for i in $(ostor-ctl get-endpoints | jq -r '.[] | select(.Vol_ID == "'$v'") | select(.Name == "OS") | .Svc_ID + "|" + .Address')
    do
        IFS="|" read os addr <<<$i
        echo $os": "$(curl -s $addr/metrics | grep ostor_os_nr_pending\{ | awk '{print $2}')
    done
    echo ""
done
EOF

chmod +x os-nr-mon.sh
```

И запустить watch с параметрами

```bash
watch -d -t -n 1 -x os-nr-mon.sh
```

Вывод будет содержать следующую информацию

```bash
Volume 0100000000000002:		#VolID
100000000000004a: 33			#OS: значение очереди запросов
1000000000000047: 0 
1000000000000044: 814
1000000000000041: 1469
100000000000003e: 93
100000000000003b: 1132
1000000000000038: 2048
1000000000000035: 674
1000000000000032: 200
100000000000002f: 2048
100000000000002c: 552
1000000000000029: 700
1000000000000026: 133
1000000000000023: 413
1000000000000020: 1345
100000000000001d: 1471
```

По-умолчанию значение очереди 2048.

Оно регулируется таким образом (требуется рестарт и простой ostor-agentd.service)

```bash
max-pending=<desired_value> >> /var/lib/ostor/local/os.conf'
systemctl restart ostor-agentd
```
