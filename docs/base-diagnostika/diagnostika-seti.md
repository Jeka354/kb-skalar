---
title: "Диагностика сети"
description: "Материал по машине МХД.О: диагностика сети."
sidebar_position: 20
tags: [how-to]
machine: mxd-o
version: "X.Y (уточнить)"
---

<!-- TODO(review): версия машины МХД.О не указана в экспорте — уточнить -->
<!-- TODO(review): границы разбиения — статья собрана из раздела §1 исходника «copy_ Базовая диагностика МХД.О.md»; проверить связность и заголовок -->

##  Требования к конфигурации (тип интерфейсов, особенности конфигурирования)

:::danger

Информацию о сетевой конфигурации можно взять из инсталляционной карты

:::
Сетевая конфигурация МХД.О включает минимум 5 сетей:  
(Таблица 1)

| Сеть | Узел (сервер) | Назначение | настройки bond-интерфейcа (bond из двух интерфейсов) | MTU |
| --- | --- | --- | --- | --- |
| Сеть доступа (Public) | Балансировщик | для доступа пользователей к сервису S3 | **Режим:** `802.3ad (LACP);  Опции bond: miimon=300, updelay=300, downdelay=300, lacp_rate=fast, xmit_hash_policy=layer2+3` | 1500 |
| Сеть данных (Distribution) | Хранения / Балансировшик | Сеть кластера s3 (для распределения запросов пользователей между узлами хранения) | **Режим:** `802.3ad (LACP);  Опции bond: miimon=300, updelay=300, downdelay=300, lacp_rate=fast, xmit_hash_policy=layer2+3` | 1500 |
| Сеть интерконнекта (Storage) | Хранения | Сеть кластера хранения (для работы распределенного дискового массива) | **Режим:** `802.3ad (LACP);  Опции bond: miimon=300, updelay=300, downdelay=300, lacp_rate=fast,xmit_hash_policy=layer2+3` | 9000 |
| Сеть интерконнекта (Ostor) | Хранения | Сеть кластера хранения (для работы служебных сервисвов хранилища S3) | **Режим:** `802.3ad (LACP);  Опции bond: miimon=300, updelay=300, downdelay=300, lacp_rate=fast, xmit_hash_policy=layer2+3` | 9000 |
| Сеть управления (MGMT) | Хранения / Балансировщик | Сеть управления |  | 1500 |

:::tip

Скорости интерфейсов необходимо сверять с инсталляционной картой

:::
**Проверить список сетей на узле**

```bash
ip -br a
```

<details>
<summary>Пример вывода для узла хранения</summary>

```
ens1f4                  UP                              				  # slave bond25
ens1f4d1                UP                                                # slave bond25
ens7f4                  UP                                                # slave bond100
ens7f4d1                UP                                                # slave bond100
eno1                    UP             192.168.232.167/24                 # Сеть управления (MGMT)

bond25                  UP                                                # бонд 25Gbps (Public/Distribution)
bond25.1007@bond25      UP             10.10.21.3/24                      # Сеть данных (Distribution)

bond100                 UP                                                # бонд 100Gbps (интерконнект)
bond100.1008@bond100    UP             10.10.18.3/24                      # Сеть интерконнекта (Storage)
bond100.1009@bond100    UP             10.10.19.3/24                      # Сеть интерконнекта (Ostor)
```

</details>

<details>
<summary>Пример вывода для узла "балансировщик"</summary>

```
ens1f4                  UP                              				  # slave bond25
ens1f4d1                UP                                                # slave bond25
ens7f4                  UP                                                # slave bond100
ens7f4d1                UP                                                # slave bond100
eno1                    UP             192.168.232.166/24                 # Сеть управления (MGMT)

bond25                  UP                                                # бонд 25Gbps (Public/Distribution)
bond25.1006@bond25      UP             10.10.20.3/24 10.10.20.199/24      # Сеть доступа (Public), VIP keepalived
bond25.1007@bond25      UP             10.10.21.3/24                      # Сеть данных (Distribution)
```

</details>

:::tip

В выводе отображаются статусы интерфейсов и какие **IP** им присвоены  
Обратить внимание на  статусы интерфейсов **(STATE):**  
`UP - штатно работающий интерфейс;  
DOWN - проблема на интрефейсе  / или интерфейс выключен;`

:::
**Параметры конфигурации бонда**

```bash
cat /proc/net/bonding/<имя_bond>
```

Обратить внимание на выдаваемые параметры, они должны соответствовать эталонной конфигурации bond (см. в таблице №1) (или в статье по развертыванию кластера Развертывание серверов хранения на базе ОС "РЕД ОС"&lt;!-- TODO(review): в исходнике ссылка на страницу Confluence вне экспорта: «Развертывание серверов хранения на базе ОС _РЕД ОС_.md» -->)

<details>
<summary>Пример (в примере приведены только часть параметров (grep))</summary>

```
Bonding Mode: IEEE 802.3ad Dynamic link aggregation
MII Polling Interval (ms): 300
Up Delay (ms): 300
Down Delay (ms): 300
MII Status: up
Duplex: full
Link Failure Count: 0
lacp_rate: fast
Transmit Hash Policy: layer3+4
```

</details>

<details>
<summary>обозначения настроек bond</summary>

**Bonding Mode: IEEE 802.3ad Dynamic link aggregation** — режим bond: LACP (802.3ad), агрегирование нескольких физических линков в один логический.  
**MII Polling Interval (ms): 300** — как часто bond опрашивает состояние линков (через MII/ethtool): раз в 300 мс.  
**Up Delay (ms): 300** — задержка перед тем, как линк считается “UP” после появления сигнала (анти-флап), 300 мс.  
**Down Delay (ms): 300** — задержка перед тем, как линк считается “DOWN” после пропадания сигнала, 300 мс.  
**MII Status: up** — текущее состояние bond: линк(и) активны, связь есть.  
**Duplex: full** — полный дуплекс на активном(ых) линке(ах).  
**Link Failure Count: 0** — счётчик падений линка (с момента создания/последнего сброса); 0 = падений не фиксировалось. Если счетчик растет - наблюдаются проблемы в подключении: кабель, сетевая карта, коммутатор...  
**lacp\_rate: fast** — параметр может принимать два значения *slow* или *fast*. Данное значение определяет, через какой промежуток времени управляющие пакеты **LACPDU** отправляются по каналу **LACP**. По умолчанию значение установлено в *30 секунд* *(**slow**)*. В режиме `fast` – пакеты отправляются каждую секунду;  
**Transmit Hash Policy: layer3+4** — политика распределения исходящего трафика по линкам: хэш по L3+L4 (IP+порт), чтобы потоки распределялись стабильнее и равномернее.

</details>

**Проверить MTU**

```bash
ip link show <имя bond>
```

```
19: bond100: <BROADCAST,MULTICAST,MASTER,UP,LOWER_UP> mtu 9000 qdisc noqueue state UP mode DEFAULT group default qlen 1000
    link/ether bc:97:40:ea:62:e0 brd ff:ff:ff:ff:ff:ff
```

**Проверить согласованный режим работы интерфейса через ethtool**

```bash
ethtool <iface>
```

<details>
<summary>Пример вывода</summary>

```
Settings for ens1f4:
        Supported ports: [ FIBRE ]
        Supported link modes:   1000baseT/Full
                                10000baseKR/Full
                                40000baseSR4/Full
                                25000baseCR/Full
                                50000baseCR2/Full
                                100000baseCR4/Full
        Supported pause frame use: Symmetric Receive-only
        Supports auto-negotiation: No
        Supported FEC modes: RS  BASER
        Advertised link modes:  100000baseCR4/Full
        Advertised pause frame use: Symmetric
        Advertised auto-negotiation: No
        Advertised FEC modes: RS         BASER
        Link partner advertised link modes:  Not reported
        Link partner advertised pause frame use: Symmetric
        Link partner advertised auto-negotiation: No
        Link partner advertised FEC modes: None
        Speed: 100000Mb/s
        Duplex: Full
        Auto-negotiation: off
        Port: FIBRE
        PHYAD: 255
        Transceiver: internal
        Current message level: 0x000000ff (255)
                               drv probe link timer ifdown ifup rx_err tx_err
        Link detected: yes
```

</details>

:::tip

Speed:  \&lt;согласованная скорость интрефейса \> -  должна совпадать с проектной для интерфейса  
Duplex: Full - режим дуплекса. Должен быть **Full**  
Link detected - состояние физического линка. **yes** - линк поднят

:::
## Диагностика сетевых проблем

### iperf - проверка скорости передачи данных

:::danger

Внимание

Выполнять операции с iperf только в тех. окно, тк тест сети может влиять на работоспособность ПАК;

:::
Необходимо определить интерфейсы и ip адреса, которые будут тестироваться (на сервере и на клиенте)

**Проверить список сетей на узле**

```bash
ip -br a
```

**запуск на "сервере"**

```bash
iperf3 -s -B <IP-адрес> -p <порт>
```

**запуск на клиенте**

```bash
iperf3 -c <IP_сервера> -p <номер_порта>
iperf3 -c <IP_сервера> -p <номер_порта> # обратное направление
```

<details>
<summary>Пример результата (≈23 Gbit/s):</summary>

```
iperf3 -c 10.10.19.10
Connecting to host 10.10.19.10, port 5201
[  5] local 10.10.19.1 port 49862 connected to 10.10.19.10 port 5201
[ ID] Interval           Transfer     Bitrate         Retr  Cwnd
[  5]   0.00-1.00   sec  2.86 GBytes  24.5 Gbits/sec    0   38.1 MBytes       
[  5]   1.00-2.00   sec  2.62 GBytes  22.5 Gbits/sec    0   40.0 MBytes       
[  5]   2.00-3.00   sec  2.53 GBytes  21.7 Gbits/sec    0   40.0 MBytes       
[  5]   3.00-4.00   sec  2.65 GBytes  22.8 Gbits/sec    0   40.0 MBytes       
[  5]   4.00-5.00   sec  2.69 GBytes  23.1 Gbits/sec    0   40.0 MBytes       
[  5]   5.00-6.00   sec  2.61 GBytes  22.4 Gbits/sec    0   40.0 MBytes       
[  5]   6.00-7.00   sec  2.64 GBytes  22.7 Gbits/sec    0   40.0 MBytes       
[  5]   7.00-8.00   sec  2.54 GBytes  21.8 Gbits/sec    0   42.1 MBytes       
[  5]   8.00-9.00   sec  2.58 GBytes  22.1 Gbits/sec    0   42.1 MBytes       
[  5]   9.00-10.00  sec  2.65 GBytes  22.7 Gbits/sec    0   42.1 MBytes       
- - - - - - - - - - - - - - - - - - - - - - - - -
[ ID] Interval           Transfer     Bitrate         Retr
[  5]   0.00-10.00  sec  26.4 GBytes  22.7 Gbits/sec    0            sender
[  5]   0.00-10.00  sec  26.2 GBytes  22.5 Gbits/sec                 receiver

iperf Done.
```

</details>

:::tip

Допустимы отклонения: значения 22-23 Гбит/с для интерфейса 25 Гбит/с  - это норма.  
На результат теста может влиять другой трафик в сети

:::

:::warning

Подробнее о тесте производительности сетевых интерфейсов

Тест производительности сетевых интерфейсов&lt;!-- TODO(review): в исходнике ссылка на страницу Confluence вне экспорта: «Тест производительности сетевых интерфейсов.md» -->

:::
Пример тестирования bond'a

**сервер, запуск 4-рех серверов iperf на портах 9000 - 9003**

```bash
for i in {9000..9003} ; do iperf3 -s -B $SERVER_IP -p $i -D ; done
ps aux | grep iperf
```

**клиент**

```bash
# Цикл по портам от 9000 до 9003
for i in {9000..9003}; do
    # Запускаем iperf3 в фоновом режиме (&) для каждого порта
    iperf3 -c 10.10.18.3 \   # Адрес iperf3 сервера
           -B 10.10.18.5 \   # Локальный IP-адрес клиента (интерфейс для исходящего трафика)
           -P 4 \            # Количество параллельных потоков для этого теста
           -t 30 \           # Длительность теста (секунд)
           -p $i \           # Порт на сервере, к которому подключаемся
           --logfile tests3/3tcp_$i.log &   # Файл лога для этого теста
done

# Ожидание завершения всех фоновых процессов
wait

### просмотреть результат
grep "\[SUM\]".*sender tests3/3tcp_900*.log | tail -n 10

### остановить запущенные процессы iperf3
pkill iperf3  
```

### `ifconfig (проверка состояния/счетчика ошибок)`

**вывод статистики**

```bash
ifconfig <имя интрефейса>
```

<details>
<summary>Пример вывода</summary>

```
ifconfig bond0
bond0: flags=5187<UP,BROADCAST,RUNNING,MASTER,MULTICAST>  mtu 1500
        inet6 fe80::be97:40ff:feea:5c10  prefixlen 64  scopeid 0x20<link>
        ether bc:97:40:ea:5c:10  txqueuelen 1000  (Ethernet)
        RX packets 3949331441  bytes 4067160203125 (3.6 TiB)
        RX errors 135  dropped 4  overruns 0  frame 135
        TX packets 4167208365  bytes 4308224016496 (3.9 TiB)
        TX errors 0  dropped 8 overruns 0  carrier 0  collisions 0
```

<details>
<summary>Объяснение вывода</summary>

RX ошибки - проблема с входящим трафиком  
TX ошибки - проблема с исходящим трафиком

</details>

</details>

`Подробнее: https://man7.org/linux/man-pages/man8/ifconfig.8.html`

**команда для локализации ошибок**

```bash
ethtool -S <Имя сетевого интерфейса> | grep errors
```

### Температура сетевой карты

:::warning

Проблемы с сетью могут возникать из-за перегрева сетевых карт

:::
**Проверить температуру интерфейса**

```bash
ethtool -m <имя интерфейса> | egrep -i 'temperature|temp'
```

<details>
<summary>Пример вывода</summary>

ethtool -m ens10f4 | egrep -i 'temperature|temp'  
        Module temperature                        : 27.19 degrees C / 80.94 degrees F  
        Module temperature high alarm             : Off  
        Module temperature low alarm              : Off  
        Module temperature high warning           : Off  
        Module temperature low warning            : Off  
        Module temperature high alarm threshold   : 85.00 degrees C / 185.00 degrees F  
        Module temperature low alarm threshold    : -15.00 degrees C / 5.00 degrees F  
        Module temperature high warning threshold : 80.00 degrees C / 176.00 degrees F  
        Module temperature low warning threshold  : -10.00 degrees C / 14.00 degrees F

</details>

:::danger

если температура более 70–80 °C –  стоит обратить внимание – перегрев

:::
### Визион (Networking)

:::warning

Визион

Для проверки состояния сетевых интерфейсов можно воспользоваться мониторингом *Визион (Graffana)*.  
Докуменатция: [https://kb.skala-r.tech/%D1%81%D0%BA%D0%B0%D0%BB%D0%B0%D1%80-%D0%BF%D0%BE/vision/1.8.1/](https://kb.skala-r.tech/%D1%81%D0%BA%D0%B0%D0%BB%D0%B0%D1%80-%D0%BF%D0%BE/vision/1.8.1/)

:::
В UI СпектрS3 перейдите на вкладку "Мониторинг" →  Вкладка "Dashboards" → Главная → ПАК - Cервер (подробно). В открывшемся окне выберите интересующий вас сервер (например на балансировщик);

На панели **Network Traffic** стоит обратить внимание на следующие **графики/метрики**

<details>
<summary>Пример</summary>

&lt;!-- TODO(review): изображение 189210483.png не входило в экспорт Confluence — вставить в static/img после доэкспорта -->

</details>

- `Network Operational Status` – статусы интерфейса (UP/DOWN) - проверка флапов
- `Speed` – на какой скорости работает, совпадает ли с ожиданиями?

## TCPDump - утилита для захвата трафика

:::warning

Применять в случае, если информации в логах недостаточно, т.е. нужна дополнительная информация в рамках S3 запроса, что именно пришло от СпектрS3 (Балансировщика) на узлы хранения.

:::

:::danger

К сведению

Запускать `tcpdump` только **целенаправленно**: с нужного узла, интерфейса и порта.  
Длительный захват без фильтров может нагружать узел и быстро заполнить диск дампом. После получения нужного трафика -  **останавливать** `tcpdump`.

Для https трафика tcpdump не поможет. Нужно будет расшифровывать с помощью ключа.

:::
**Пример запуска записи дампа в файл**

```bash
tcpdump -i <iface>  -vvv -w /tmp/<имя_файла>.pcap '<ip-адрес балансировщика> and tcp port 80'
```

<details>
<summary>Обозначения</summary>

-vvv - максимально подробно

-i \<iface\> - интерфейс, на котором будет происходить захват;  
-w  - писать трафик в файл;  
src host - ip адрес источника (балансирощика);  
-port - фильтрует пакеты по порту (входящий или исходящий)  
dst host - ip адреса узлов хранения;

Опиcание всех ключей в документации продукта: [https://www.tcpdump.org/manpages/tcpdump.1.html](https://www.tcpdump.org/manpages/tcpdump.1.html)

</details>

### **Примеры работы с логами и TCPDump'ом**

На активном балансировщике определяем необходимый интерфейс

**В примере приведен инетрфейс bond25.1009 - это сеть distribution**

```bash
ip -o addr show | grep 10.10.19.10

# пример вывода 
# 9: bond25.1009    inet 10.10.19.10/24 
```

**tcpdump - запускаем запись дампа**

```bash
tcpdump -i bond100.30 -vvv -w /tmp/s3_http_$(date +%F_%H%M%S).pcap  'tcp port 80 and host 10.10.30.23'
```

<details>
<summary>Объяснение приведенной команды</summary>

```
	-i bond25.1009 - указываем нужный интерфейс (distribution)
	-vvv - максимально подробный вывод (три уровня verbosity)
	-w /tmp/s3_http_$(date +%F_%H%M%S).pcap - запись в файл с именем, содержащим текущую дату и время
    'tcp port 80 and host 10.10.30.23' - фильтр: пакеты от адреса балансироващика 10.10.30.23  на порт tcp 80 узлов хранения
```

Фильтр оставляет только HTTP-запросы от балансировщика 10.10.30.23 к порту 80 серверов хранения. Это убирает лишний трафик и упрощает анализ.  
Порт подключения к узлам хранения задан в  конфиге haproxy (проверить: *grep bind /etc/haproxy/conf.d/http.cfg*). По умолчанию - 80.

</details>

**Отправляем put запрос для его анализа**

```bash
aws s3api put-object --bucket new-test-bucket --key "local-file.txt" --body "./local-file.txt" --endpoint-url https://test.tenants --ca-bundle /root/cert_cl_nvme.crt

# {
#    "ETag": "\"fabd1786df0941657f410f8e2d71e691\""
# }
```

### **Анализ TCPDump файла**

:::tip

документация по Wireshark - для анализа дампа

[https://www.wireshark.org/docs/wsug_html_chunked/](https://www.wireshark.org/docs/wsug_html_chunked/)

:::

:::warning

Для примера прикреплен дамп трафика - s3_http.pcap <!-- TODO(review): в исходнике ссылка на вложение Confluence «189210482.pcap», не входившее в экспорт --> -  который можно открыть самостоятельно, с помощью Wireshark и просмотреть позитивные и негативные сценарии.  
Ниже приведены id - пакетов

| id лога | Тип операции | Сценарий | Условие | Ответ / результат |
| --- | --- | --- | --- | --- |
| **45, 98** | PUT | Успешная запись объекта | Корректные права доступа и валидные ключи | **200 OK** — объект успешно записан |
| **146, 148** | GET | Ошибка доступа к объекту | Права на запись были отозваны через **SpectrS3** | **The specified bucket does not exist** |
| **174, 178** | Любая (Auth) | Ошибка аутентификации | Использован заведомо некорректный **SecretKey** | **AccessDenied** |

<details>
<summary>пример списка http пакатов</summary>

&lt;!-- TODO(review): изображение 189210481.png не входило в экспорт Confluence — вставить в static/img после доэкспорта -->

</details>

:::
## **Трассировка запроса по логам**

:::warning

Структура лог файлов nginx и haproxy

Структура лог файлов nginx и haproxy&lt;!-- TODO(review): в исходнике ссылка на страницу Confluence вне экспорта: «Структура лог файлов nginx и haproxy.md» -->

:::

:::danger

Для детальной трассировки запроса может возникнуть необходимость повысить уровень логирования сервисов s3 (ostor);  
Уровень необходимо повышать на всех узлах хранения;  
  
7ой уровень логирования - уровень отладки  
4ой уровень логирования (устанавливается по умолчанию) - выводятся предупреждения/ошибки

**Повысить уровень логирования**

```json
sed -i 's/log_level=4/log_level=7/' /var/lib/ostor/ostor-agent.cfg
```

```
Требует простоя в работе сервиса s3(до минуты на сервер)
```

**перезагрузка сервиса для применения настроек**

```json
systemctl restart ostor-agentd
```

Изменения должны быть **временными**; при увеличении уровня логирования, увеличивается рост нагрузки на сервер;  
  
По завершении диагностики **верните исходные значения**

**Повысить уровень логирования**

```json
sed -i 's/log_level=4/log_level=7/' /var/lib/ostor/ostor-agent.cfg
```

и перезапустите ostor-agentd

```
  

```

:::
**Отправляем put запрос для его анализа**

```bash
aws s3api put-object --bucket new-test-bucket --key "local-file.txt" --body "./local-file.txt" --endpoint-url https://test.tenants --ca-bundle /root/cert_cl_nvme.crt

# {
#    "ETag": "\"fabd1786df0941657f410f8e2d71e691\""
# }
```

**В логах s3gateway-proxy находим необходимый запрос зная etag**

```bash
cat /var/log/skala-s3gw-proxy/proxy.log | grep fabd1786df0941657f410f8e2d71e691
```

```
INFO    2025/11/26 09:32:46.232212    local0    0000000913ad    915664219a26f185HXR3    192.168.101.193    192.168.17.111    443    200    PutObject    new-test-bucket    local-file.txt    test.tenants    "aws-cli/2.25.0" 80000000000002be0001ae27cdc345f8    "fabd1786df0941657f410f8e2d71e691"    NONE    NONE    NONE    SUCCESS    70    544    15    NONE
```

80000000000002be0001ae27cdc345f8 - x-amz-request-id (Amazon S3 request id) - понадобится далее

<details>
<summary>Расшифровка лога proxy.log</summary>

&lt;!-- TODO(review): в исходнике ссылка на недоступную страницу Confluence (ID 124419419) -->  на документацию

</details>

**Находим запрос в haproxy с помощью заголовка x-amz-request-id**

```bash
cat /var/log/haproxy/haproxy.log | grep 80000000000002be0001ae27cdc345f8
```

```
Nov 26 09:32:46 localhost haproxy[1858159]: oi3-24s-000006 127.0.0.1{3} -> http{2} -> s3{0/0} -> s3_3{0/0/0} PUT /new-test-bucket/local-file.txt HTTP/1.1 STCode=200 813 684 test.tenants AWS4-HMAC-SHA256 Credential=915664219a26f185HXR3/20251126/us-east-1 afbe32bb26f4f11a5e40824b80613d407857d3640fbe2e58 80000000000002be0001ae27cdc345f8 [14;14;0;0;0;0;14;14;0;0] --
```

По параметру s3\_3 определяем, в какой узел хранения отправился запрос дальше

```bash
cat /etc/haproxy/conf.d/http.cfg | grep s3_3
# Вывод server s3_3 10.10.19.3:80 check
```

**Переходим в узел хранения** ***10.10.19.3***

**Определяем ID тенанта по fqdn**

```bash
grep -H 'test.tenants' /etc/nginx/conf.d/*
# Вывод  /etc/nginx/conf.d/s3-gateway-0100000000000006.conf:     server_name test.tenants;
```

**Находим нужный запрос в логе NGINX, имя которого содержит id тенанта, ищем по x-amz-request-id**

```bash
cat /var/log/nginx/0100000000000006.log | grep 80000000000002be0001ae27cdc345f8
```

```
2025-11-26T09:32:46+03:00 192.168.101.193:54956 -> 10.10.19.10 -> 127.0.0.1:8005 "PUT /new-test-bucket/local-file.txt HTTP/1.1" STcode=200 25 857 (0.015 = 0.000 + 0.014) 80000000000002be0001ae27cdc345f8 \x22fabd1786df0941657f410f8e2d71e691\x22 "aws-cli/2.25.0 md/awscrt#0.23.10 ua/2.1 os/linux#6.1.148-1.el7.3.x86_64 md/arch#x86_64 lang/python#3.8.20 md/pyimpl#CPython m/N cfg/retry-mode#standard md/installer#source md/distrib#redos.7 md/prompt#off md/command#s3api.put-object" "afbe32bb26f4f11a5e40824b80613d407857d3640fbe2e587cdc22f6466793b5" "AWS4-HMAC-SHA256 Credential=915664219a26f185HXR3/20251126/us-east-1/s3/aws4_request, SignedHeaders=host;x-amz-content-sha256;x-amz-date, Signature=ad32b4ff709541e5dd035335e59492a5b0071cfd337378c2f54a7412be7a5dae"
```

**Находим нужный S3GW лог файл  по подписи "Signature=ad32b4ff709541e5dd035335e59492a5b0071cfd337378c2f54a7412be7a5dae"**

```bash
zstdgrep "ad32b4ff709541e5dd035335e59492a5b0071cfd337378c2f54a7412be7a5dae" /var/log/ostor/S3GW-*.zst
```

```
S3GW-80000000000002be.log.zst:889819:2025-11-26 09:32:46.218 p->key=HTTP_AUTHORIZATION,p->value=AWS4-HMAC-SHA256 Credential=915664219a26f185HXR3/20251126/us-east-1/s3/aws4_request, SignedHeaders=host;x-amz-content-sha256;x-amz-date, Signature=ad32b4ff709541e5dd035335e59492a5b0071cfd337378c2f54a7412be7a5dae

```

**Фильтруем лог по времени**

```bash
zstdgrep "2025-11-26 09:32:46" S3GW-80000000000002be.log.zst
```

:::warning

Ниже представлен лог S3GW, с уровнем логирования  7 (debug);  
Из лога важны  req\_id, имя корзины, ключ объекта (key), операция, заголовки запроса, статус, ошибки и обращения к OS/NS (pcs\_stor\_submit);   
остальное - отладочная информация для разработчиков продукта.

:::
<details>
<summary>Пример S3GW лога с успешной операцией записи</summary>

```
[root@vstor03 ~]# zstdgrep '2026-01-30 10:42:51' /var/log/ostor/*.log.zst
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.817 fcgi_get_hdr: immediately processing new request
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.817 begin_request_handler: fcgi_flags=0x0
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.817 begin_request_handler: new request 1 (0x1aba020), waiting parameters...
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.817 fcgi_get_hdr: wait params !!!
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.817 generate_req_id: req_id=0005e3fb5bb2d8ad0105000000000000
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.817 s3_new_request: [80000000000000070005e3fb5bb2d8ad] new incoming request req=0x1aba020, gw_req_id=1281
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.817 prepare_ostor_request: [80000000000000070005e3fb5bb2d8ad] bucket = abucket key = access.log-20260125.gz
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.817 parse_and_check_credential_str: [80000000000000070005e3fb5bb2d8ad] aws_access_key_id=db3063c894945a6b4WS7,signing_key_date=20260130,region=us-east-1
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.817 parse_auth_header_for_signature_4_scheme: [80000000000000070005e3fb5bb2d8ad] credential=db3063c894945a6b4WS7/20260130/us-east-1/s3/aws4_request,signed_headers_str=content-encoding;host;x-amz-content-sha256;x-amz-date;x-amz-decoded-content-length;x-amz-sdk-checksum-algorithm;x-amz-trailer,signature=ee1aa333ed0cd99d373f36fa2c394095c30231dd1d4a2c950b2879db7c8efa61
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.817 check_request_date: [80000000000000070005e3fb5bb2d8ad] HTTP Request date = 20260130T074251Z
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.817 check_request_date: [80000000000000070005e3fb5bb2d8ad] time diff = 0.000000
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.817 parse_decoded_length: [80000000000000070005e3fb5bb2d8ad] 
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.817 prepare_storage_class: [80000000000000070005e3fb5bb2d8ad] 
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.817 prepare_gr_req: [80000000000000070005e3fb5bb2d8ad] 
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.817 construct_request_tag: [80000000000000070005e3fb5bb2d8ad] request tag = PUT Object
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.817 validate_ostor_request_content_length: [80000000000000070005e3fb5bb2d8ad] 
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.817 lookup_user_info: [80000000000000070005e3fb5bb2d8ad] 
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.817 lookup_s3_user_by_access_key_id: 
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.817 lookup_s3_user_by_id: 
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.817 adm_query_user_id_by_email: 
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.817 adm_query_user_by_id: 
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.817 ostor_op_submit: 0x1966020 [query]
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.817 get_msg_ctx: 0x1966020 [query]#0 query name
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.817 fcgi_alloc_input_stream_msg: no space in stream 5, 17041, 0
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.817 submit_msg_ctx: 0x1966020 [query]#0 query name
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.817 pcs_stor_submit: 0x19b5460 [0.0:17709][0x1182] -> #800000000000021
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.817 msg_done: 0x1966020 [query]#0 query name err=0, pending=1 retries=0
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.817 op_complete: 0x1966020 [query]
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.817 adm_query_user_by_id_done: 
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.817 adm_query_accounts: 
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.817 ostor_op_submit: 0x1972020 [query]
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.817 get_msg_ctx: 0x1972020 [query]#0 query name
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.817 submit_msg_ctx: 0x1972020 [query]#0 query name
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.817 pcs_stor_submit: 0x19b5460 [0.0:17710][0x1182] -> #800000000000021
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.817 msg_done: 0x1972020 [query]#0 query name err=0, pending=1 retries=0
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.817 op_complete: 0x1972020 [query]
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.817 lookup_user_info_done: [80000000000000070005e3fb5bb2d8ad] 
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.817 auth_request: [80000000000000070005e3fb5bb2d8ad] 
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.817 construct_canon_uri_for_signature_4_scheme: [80000000000000070005e3fb5bb2d8ad] canon uri=/abucket/access.log-20260125.gz
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.817 construct_canon_query_str_for_signature_4_scheme: [80000000000000070005e3fb5bb2d8ad] canon_query_str=
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.817 construct_canon_request_for_signature_4_scheme: [80000000000000070005e3fb5bb2d8ad] canon_req=PUT
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.817 authenticate_request_for_signature_4_scheme: [80000000000000070005e3fb5bb2d8ad] str_to_sign=AWS4-HMAC-SHA256
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.817 check_bucket_policy: 
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.817 get_acc_client: 
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.817 acc_authorize_request: req: 0x1aba020 res: 0x1a2c620
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.817 set_up_request: req: 0x1aba020
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.817 AuthRequest: 
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.818 Handle: 
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.818 exec_notify: 
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.818 on_check_policy_result_ready: 
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.818 on_check_policy_result_ready: acl checking required
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.818 validate_restore_request: [80000000000000070005e3fb5bb2d8ad] 
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.818 check_restore_headers: 
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.818 read_geo_replication_payload: [80000000000000070005e3fb5bb2d8ad] 
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.818 enforce_remote_limits: [80000000000000070005e3fb5bb2d8ad] 
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.818 lookup_limit_info: [80000000000000070005e3fb5bb2d8ad] 
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.818 lookup_s3_limit: 
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.818 adm_query_user_info_for_limit_cmd: 
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.818 adm_query_limit: 
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.818 adm_query_limit: buff=/l/b/abucket
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.818 ostor_op_submit: 0x1972020 [query]
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.818 get_msg_ctx: 0x1972020 [query]#0 query name
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.818 submit_msg_ctx: 0x1972020 [query]#0 query name
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.818 pcs_stor_submit: 0x19b5460 [0.0:17711][0x1182] -> #800000000000021
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.818 msg_done: 0x1972020 [query]#0 query name err=8, pending=1 retries=0
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.818 op_fail: 0x1972020 [query] err=8
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.818 adm_query_limit_done: 
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.818 adm_query_limit_done: Operation failed with code 8: Requested object not found
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.818 limits_admin_task_error_cb: 
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.818 lookup_bucket_limit_info_done: [80000000000000070005e3fb5bb2d8ad] 
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.818 lookup_s3_limit: 
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.818 adm_query_user_info_for_limit_cmd: 
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.818 adm_query_user_id_by_email: 
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.818 adm_query_limit: 
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.818 adm_query_limit: buff=/l/u/db3063c894945a6b
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.818 ostor_op_submit: 0x1966020 [query]
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.818 get_msg_ctx: 0x1966020 [query]#0 query name
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.818 submit_msg_ctx: 0x1966020 [query]#0 query name
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.818 pcs_stor_submit: 0x19b5460 [0.0:17712][0x1182] -> #800000000000021
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.819 msg_done: 0x1966020 [query]#0 query name err=8, pending=1 retries=0
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.819 op_fail: 0x1966020 [query] err=8
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.819 adm_query_limit_done: 
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.819 adm_query_limit_done: Operation failed with code 8: Requested object not found
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.819 limits_admin_task_error_cb: 
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.819 lookup_user_limit_info_done: [80000000000000070005e3fb5bb2d8ad] 
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.819 enforce_limits: [80000000000000070005e3fb5bb2d8ad] 
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.819 validate_conditional_write: [80000000000000070005e3fb5bb2d8ad] 
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.819 try_get_bucket_acl_and_meta_from_cache: [80000000000000070005e3fb5bb2d8ad] 
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.819 try_get_bucket_from_cache: [80000000000000070005e3fb5bb2d8ad] 
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.819 query_bucket: [80000000000000070005e3fb5bb2d8ad] bucket=abucket
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.819 ostor_op_submit: 0x1972020 [query]
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.819 get_msg_ctx: 0x1972020 [query]#0 query name
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.819 submit_msg_ctx: 0x1972020 [query]#0 query name
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.819 pcs_stor_submit: 0x19b5460 [0.0:17713][0x1182] -> #800000000000020
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.819 pcs_rpc_connect: Connecting to node 0 address 10.10.30.21:36565
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.819 msg_done: 0x1972020 [query]#0 query name err=0, pending=1 retries=0
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.819 op_complete: 0x1972020 [query]
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.819 query_bucket_done: [80000000000000070005e3fb5bb2d8ad] 
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.819 validate_put_object: [80000000000000070005e3fb5bb2d8ad] 
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.819 validate_bucket_owner: [80000000000000070005e3fb5bb2d8ad] 
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.819 lookup_s3_user_by_id: 
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.819 adm_query_user_id_by_email: 
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.819 adm_query_user_by_id: 
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.819 ostor_op_submit: 0x1966020 [query]
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.819 get_msg_ctx: 0x1966020 [query]#0 query name
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.819 submit_msg_ctx: 0x1966020 [query]#0 query name
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.819 pcs_stor_submit: 0x19b5460 [0.0:17716][0x1182] -> #800000000000021
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.819 msg_done: 0x1966020 [query]#0 query name err=0, pending=1 retries=0
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.819 op_complete: 0x1966020 [query]
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.819 adm_query_user_by_id_done: 
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.819 adm_query_accounts: 
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.819 ostor_op_submit: 0x1972020 [query]
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.819 get_msg_ctx: 0x1972020 [query]#0 query name
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.819 submit_msg_ctx: 0x1972020 [query]#0 query name
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.819 pcs_stor_submit: 0x19b5460 [0.0:17717][0x1182] -> #800000000000021
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.819 msg_done: 0x1972020 [query]#0 query name err=0, pending=1 retries=0
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.819 op_complete: 0x1972020 [query]
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.819 lookup_bucket_owner_info_done: [80000000000000070005e3fb5bb2d8ad] 
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.820 lookup_bucket_owner_info_done: d35ebbecf949f965 flags:0
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.820 retrieve_object_lock_headers: [80000000000000070005e3fb5bb2d8ad] 
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.820 validate_put_object_with_lock: [80000000000000070005e3fb5bb2d8ad] 
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.820 set_default_object_retention: [80000000000000070005e3fb5bb2d8ad] 
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.820 prepare_for_put_object: [80000000000000070005e3fb5bb2d8ad] 
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.820 check_acl_grants_by_id: [80000000000000070005e3fb5bb2d8ad] 
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.820 check_acl_grants_by_email: [80000000000000070005e3fb5bb2d8ad] 
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.820 merge_acl_grants_by_id_and_email: [80000000000000070005e3fb5bb2d8ad] 
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.820 reserve_resource: [80000000000000070005e3fb5bb2d8ad] 
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.820 create_object: [80000000000000070005e3fb5bb2d8ad] 
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.820 ostor_op_submit: 0x1ad2020 [put]
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.820 create_ctx_init: max msg size 135168
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.820 get_msg_ctx: 0x1ad2020 [put]#0 gc keepalive
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.820 get_msg_ctx: 0x1ad2020 [put]#1 create name
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.820 get_msg_ctx: 0x1ad2020 [put]#2 get lease
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.820 get_msg_ctx: 0x1ad2020 [put]#3 put lease
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.820 create_ctx_init: 0x1ad2020 #4af19609ecf74af6 {68db342b84b8daaa:608ba4f2b35616a1}
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.820 get_msg_ctx: 0x1ad2020 [put]#4 create guard
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.820 get_msg_ctx: 0x1ad2020 [put]#5 create obj
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.820 get_msg_ctx: 0x1ad2020 [put]#6 clear gc obj
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.820 create_guard_start: 0x1ad2020
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.820 submit_msg_ctx: 0x1ad2020 [put]#4 create guard
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.820 pcs_stor_submit: 0x1a15ba0 [0.0:17718][0x1182] -> #800000000000020
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.820 msg_done: 0x1ad2020 [put]#4 create guard err=0, pending=1 retries=0
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.820 submit_msg_ctx: 0x1ad2020 [put]#5 create obj
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.820 pcs_stor_submit: 0x199e820 [0.0:17719][0x1202] -> #1000000000000003
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.820 create_write_buffers: 0x1ad2020 {68db342b84b8daaa:608ba4f2b35616a1} [0+16989]
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.820 get_msg_ctx: 0x1ad2020 [put]#7 commit
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.820 get_msg_ctx: 0x1ad2020 [put]#8 write
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.820 create_write_buffers: max_writing=1, max_uncommitted=1
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.820 write_buff_cb: [80000000000000070005e3fb5bb2d8ad] 
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.820 write_buff_cb: [80000000000000070005e3fb5bb2d8ad] b->io.size=17041,b->io.off=0
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.820 write_object_stdin_ready: [80000000000000070005e3fb5bb2d8ad] 
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.820 check_request_md5: [80000000000000070005e3fb5bb2d8ad] obj etag=4e583d2a98f7d648ec4fb56f2bfb8d88
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.820 put_buffer_filled: 0x1ad2020 0x1ad9678
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.820 submit_write_msg: 0x1ad2020 {68db342b84b8daaa:608ba4f2b35616a1} [0+0x425d]
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.820 submit_msg_ctx: 0x1ad2020 [put]#8 write
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.820 pcs_stor_submit: 0x19da020 [0.0:17720][0x1202] -> #1000000000000003
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.820 req_stdin_eof: gw_req_id=1281
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.837 msg_done: 0x1ad2020 [put]#5 create obj err=0, pending=3 retries=0
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.837 msg_done: 0x1ad2020 [put]#8 write err=0, pending=2 retries=0
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.837 write_msg_done: 0x1ad2020 queued
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.837 retire_from_completed: 0x1ad2020 committed_sn=10 synced_sn=9 1 buffers
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.837 retire_from_completed: 0x1ad2020 0 buffers left
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.837 create_write_complete: 0x1ad2020
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.837 create_name_start: 0x1ad2020
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.837 create_name_start: epoch=63cbd9b08a435b5f, flags=0x1020814 name='/b/gGGs-/abucket/access.log-20260125.gz'
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.837 create_name_start: external meta uid{b64afe0e9d418625:f979aebe62982a38}
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.837 submit_msg_ctx: 0x1ad2020 [put]#1 create name
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.837 pcs_stor_submit: 0x1643e20 [0.0:17721][0x1182] -> #800000000000020
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.862 msg_done: 0x1ad2020 [put]#1 create name err=0, pending=1 retries=0
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.862 create_name_done: 0x1ad2020
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.862 op_complete: 0x1ad2020 [put]
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.862 create_object_done: [80000000000000070005e3fb5bb2d8ad] 
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.862 commit_reservation: [80000000000000070005e3fb5bb2d8ad] 
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.862 send_put_object_headers: [80000000000000070005e3fb5bb2d8ad] 
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.862 gateway_complete_request: [80000000000000070005e3fb5bb2d8ad] 
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.862 fcgi_free_chunk_ctx: MY_LOG: free chunk_ctx 0x1a862e0
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.862 create_cleanup_start: 0x1ad2020
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.862 submit_msg_ctx: 0x1ad2020 [put]#6 clear gc obj
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.862 pcs_stor_submit: 0x19a1520 [0.0:17722][0x1202] -> #1000000000000003
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.862 eof_done_cb: [6] set REQUEST_FLAG_PENDING_END flag
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.862 close_connection: shutdown connection 0x1612e20
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.862 fcgi_free_request: 0x1aba020 id=1
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.862 fcgi_eof_cb: error=10
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.862 fcgi_eof_cb: connection 0x1612e20 closed (2)
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.862 put_connection: destroy connection 0x1612e20
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 10:42:51.862 msg_done: 0x1ad2020 [put]#6 clear gc obj err=0, pending=1 retries=0

```

В данном S3GW (8000000000000007) логе можно отметить обращения к сервисам:

| Сервис   | ID                | Комментарий                                        |
|:---------|:------------------|:---------------------------------------------------|
| NS       | #800000000000021  | сервер имен; хранит метаданные об объектах         |
| NS       | #800000000000020  |                                                    |
| OS       | #1000000000000003 | сервер объектов; хранит актуальные данные объектов |

NS распределили нагрузку, один сервис обработал запросы по пользователю, другой по бакету

</details>

<details>
<summary>Пример лога с ошибкой SignatureDoesNotMatch</summary>

<details>
<summary>Пример лога skala-s3gateway-proxy</summary>

```
INFO    2026/01/30 14:26:17.892781    local0    00000000003c    d35ebbecf949f96520P6    192.168.101.24    192.168.101.25    443    403    PutObject    abucket    access.log-20260126.gz    t603.loc    "aws-cli/2.33.3 md/awscrt#0.29.1 ua/2.1 os/linux#6.1.158-1.el7.3.x86_64 md/arch#x86_64 lang/python#3.13.11 md/pyimpl#CPython m/b,E,N,W,n,Z cfg/retry-mode#standard md/installer#exe md/distrib#redos.7 md/prompt#off md/command#s3api.put-object"    NONE    NONE    NONE    NONE    SignatureDoesNotMatch    FAILED("The request signature we calculated does not match the signature you provided. Check your key and signing method.")    591    165    0    NONE  
[root@s3gw01 ~]# 
```

Ошибка: SignatureDoesNotMatch

```
  

```

</details>

Дальше для примера запрос отправлен напрямую в хранилище минуя proxy

<details>
<summary>Пример лога haproxy</summary>

```
Jan 30 14:27:11 localhost haproxy[3997083]: s3gw01 192.168.101.24{2} -> http{1} -> s3{0/0} -> s3_3{0/0/0} PUT /abucket/access.log-20260126.gz HTTP/1.1 STCode=403 17834 1072 t603.loc AWS4-HMAC-SHA256 Credential=d35ebbecf949f96520P6/20260130/us-east-1 1d4dc61585dc76f151bc442ea58471ba8b224887cfa0cbf1 80000000000000070005e3fe7df4d98a [1;1;0;0;0;0;1;1;0;0] --
```

Ошибка: STcode=403

```
  

```

</details>

<details>
<summary>Пример лога nginx</summary>

```
var/log/nginx/0100000000000002.log:2026-01-30T14:27:11+03:00 - -> 10.10.30.23 -> 127.0.0.1:8000 "PUT /abucket/access.log-20260126.gz HTTP/1.1" STcode=403 255 17878 (0.002 = 0.000 + 0.001) 80000000000000070005e3fe7df4d98a - "aws-cli/2.33.3 md/awscrt#0.29.1 ua/2.1 os/linux#6.1.158-1.el7.3.x86_64 md/arch#x86_64 lang/python#3.13.11 md/pyimpl#CPython m/N,E,n,b,W,Z cfg/retry-mode#standard md/installer#exe md/distrib#redos.7 md/prompt#off md/command#s3api.put-object" "1d4dc61585dc76f151bc442ea58471ba8b224887cfa0cbf1506e29525440125d" "AWS4-HMAC-SHA256 Credential=d35ebbecf949f96520P6/20260130/us-east-1/s3/aws4_request, SignedHeaders=host;x-amz-checksum-crc64nvme;x-amz-content-sha256;x-amz-date;x-amz-sdk-checksum-algorithm, Signature=f7fa860c44c3af84d8358bc34656742b3c8eab88549c1943da0a0089227e028b"
```

Ошибка: STcode=403

```
  

```

</details>

<details>
<summary>Лог S3GW-*.log.zst</summary>

```
zstdgrep '2026-01-30 14:27:11' /var/log/ostor/*log.zst
/var/log/ostor/GR-800000000000012.log.zst:2026-01-30 14:27:11.650 pcs_stor_submit: 0x7f67f8038700 [0.0:164865][0x1190] -> #800000000000012
/var/log/ostor/GR-800000000000012.log.zst:2026-01-30 14:27:11.650 pollNewTasks: NO NEW EVENTS, exit loop
/var/log/ostor/GR-800000000000015.log.zst:2026-01-30 14:27:11.653 pcs_stor_submit: 0x7f58f802baf0 [0.0:164865][0x1190] -> #800000000000015
/var/log/ostor/GR-800000000000015.log.zst:2026-01-30 14:27:11.653 pollNewTasks: NO NEW EVENTS, exit loop
/var/log/ostor/NS-0800000000000015.log.zst:2026-01-30 14:27:11.245 ns_req_get: [0.0:9][0x1188] -> 0x1836020
/var/log/ostor/OS-1000000000000008.log.zst:2026-01-30 14:27:11.247 os_req_get: [0.0:21][0x1208] -> 0x18d4020
/var/log/ostor/ostorcfgd.log.zst:2026-01-30 14:27:11.215 rjournal_compact_timer: prev = 0, curr = 4018176, thr = 16777216
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 14:27:11.470 fcgi_get_hdr: immediately processing new request
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 14:27:11.470 begin_request_handler: fcgi_flags=0x0
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 14:27:11.470 begin_request_handler: new request 1 (0x1aba020), waiting parameters...
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 14:27:11.470 generate_req_id: req_id=0005e3fe7df4d98a4005000000000000
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 14:27:11.470 s3_new_request: [80000000000000070005e3fe7df4d98a] new incoming request req=0x1aba020, gw_req_id=1344
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 14:27:11.470 prepare_ostor_request: [80000000000000070005e3fe7df4d98a] bucket = abucket key = access.log-20260126.gz
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 14:27:11.470 parse_and_check_credential_str: [80000000000000070005e3fe7df4d98a] aws_access_key_id=d35ebbecf949f96520P6,signing_key_date=20260130,region=us-east-1
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 14:27:11.470 parse_auth_header_for_signature_4_scheme: [80000000000000070005e3fe7df4d98a] credential=d35ebbecf949f96520P6/20260130/us-east-1/s3/aws4_request,signed_headers_str=host;x-amz-checksum-crc64nvme;x-amz-content-sha256;x-amz-date;x-amz-sdk-checksum-algorithm,signature=f7fa860c44c3af84d8358bc34656742b3c8eab88549c1943da0a0089227e028b
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 14:27:11.470 check_request_date: [80000000000000070005e3fe7df4d98a] HTTP Request date = 20260130T112711Z
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 14:27:11.470 check_request_date: [80000000000000070005e3fe7df4d98a] time diff = 0.000000
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 14:27:11.470 parse_decoded_length: [80000000000000070005e3fe7df4d98a] 
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 14:27:11.470 prepare_storage_class: [80000000000000070005e3fe7df4d98a] 
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 14:27:11.470 prepare_gr_req: [80000000000000070005e3fe7df4d98a] 
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 14:27:11.470 construct_request_tag: [80000000000000070005e3fe7df4d98a] request tag = PUT Object
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 14:27:11.470 validate_ostor_request_content_length: [80000000000000070005e3fe7df4d98a] 
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 14:27:11.470 lookup_user_info: [80000000000000070005e3fe7df4d98a] 
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 14:27:11.470 lookup_s3_user_by_access_key_id: 
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 14:27:11.470 lookup_s3_user_by_id: 
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 14:27:11.470 adm_query_user_id_by_email: 
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 14:27:11.470 adm_query_user_by_id: 
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 14:27:11.470 ostor_op_submit: 0x1c14020 [query]
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 14:27:11.470 get_msg_ctx: 0x1c14020 [query]#0 query name
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 14:27:11.470 submit_msg_ctx: 0x1c14020 [query]#0 query name
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 14:27:11.470 pcs_stor_submit: 0x19b4920 [0.0:19228][0x1182] -> #800000000000021
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 14:27:11.470 msg_done: 0x1c14020 [query]#0 query name err=0, pending=1 retries=0
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 14:27:11.470 fcgi_alloc_input_stream_msg: no space in stream 5, 8192, 0
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 14:27:11.470 op_complete: 0x1c14020 [query]
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 14:27:11.470 adm_query_user_by_id_done: 
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 14:27:11.470 adm_query_accounts: 
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 14:27:11.470 ostor_op_submit: 0x1b16020 [query]
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 14:27:11.470 get_msg_ctx: 0x1b16020 [query]#0 query name
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 14:27:11.470 submit_msg_ctx: 0x1b16020 [query]#0 query name
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 14:27:11.470 pcs_stor_submit: 0x19b4920 [0.0:19229][0x1182] -> #800000000000021
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 14:27:11.470 msg_done: 0x1b16020 [query]#0 query name err=0, pending=1 retries=0
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 14:27:11.470 op_complete: 0x1b16020 [query]
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 14:27:11.470 lookup_user_info_done: [80000000000000070005e3fe7df4d98a] 
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 14:27:11.470 auth_request: [80000000000000070005e3fe7df4d98a] 
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 14:27:11.470 construct_canon_uri_for_signature_4_scheme: [80000000000000070005e3fe7df4d98a] canon uri=/abucket/access.log-20260126.gz
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 14:27:11.470 construct_canon_query_str_for_signature_4_scheme: [80000000000000070005e3fe7df4d98a] canon_query_str=
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 14:27:11.470 construct_canon_request_for_signature_4_scheme: [80000000000000070005e3fe7df4d98a] Will check payload hash: 1d4dc61585dc76f151bc442ea58471ba8b224887cfa0cbf1506e29525440125d
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 14:27:11.470 construct_canon_request_for_signature_4_scheme: [80000000000000070005e3fe7df4d98a] canon_req=PUT
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 14:27:11.470 authenticate_request_for_signature_4_scheme: [80000000000000070005e3fe7df4d98a] str_to_sign=AWS4-HMAC-SHA256
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 14:27:11.470 send_error_response_: [80000000000000070005e3fe7df4d98a] Set error at handlers.c:564 (status=403, code=SignatureDoesNotMatch, message=The request signature we calculated does not match the signature you provided. Check your key and signing method.)
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 14:27:11.470 gateway_complete_request: [80000000000000070005e3fe7df4d98a] 
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 14:27:11.470 eof_done_cb: [6] set REQUEST_FLAG_PENDING_END flag
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 14:27:11.470 close_connection: shutdown connection 0x1612e20
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 14:27:11.470 fcgi_free_request: 0x1aba020 id=1
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 14:27:11.470 fcgi_get_hdr: Request 1 from connection 0x1612e20 already processed
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 14:27:11.470 fcgi_eof_cb: error=10
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 14:27:11.470 fcgi_eof_cb: connection 0x1612e20 closed (2)
/var/log/ostor/S3GW-8000000000000007.log.zst:2026-01-30 14:27:11.470 put_connection: destroy connection 0x1612e20
```

</details>

Ошибка: send\_error\_response\_: \[80000000000000070005e3fe7df4d98a\] Set error at handlers.c:564 (status=403, code=SignatureDoesNotMatch, message=The request signature we calculated does not match the signature you provided. Check your key and signing method.)

```
  

```

</details>

:::tip

Коды состояний продукта Кибер Хранилище

Ссылка на таблицу&lt;!-- TODO(review): в исходнике ссылка на страницу Confluence вне экспорта: «Коды состояний продукта Кибер Хранилище.md» -->

:::
 

## Сверка конфигурации коммутаторов с эталонными. Проверка правильности использования драйверов карт и прошивок коммутаторов

:::warning

Настройка сетевых карт b4com для LACP в РЕД ОС 7.3&lt;!-- TODO(review): в исходнике ссылка на страницу Confluence вне экспорта: «Настройка сетевых карт b4com для LACP в РЕД ОС 7.3.md» -->.

:::

:::warning

Проверка режима работы слота PCIe&lt;!-- TODO(review): в исходнике ссылка на страницу Confluence вне экспорта: «Проверка режима работы слота PCIe.md» -->

:::

:::warning

info

Пункт будет дополнен по мере появления необходимой информации

:::
