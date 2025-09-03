#### Setup

``` bash

export PG_CONN_STRING="postgres://postgres:postgres@localhost:5433/postgres"

psql $PG_CONN_STRING

\q

./reset.sh

psql $PG_CONN_STRING


select count(*) from normalized_nostr_events_t ;

```

#### Test Filter

``` bash

echo '{"kinds":[30166,10166]}' | nosdump wss://yestr.me/

```

#### Scrape NIP-66 Events

``` sql



INSERT INTO scraping_nostr_filters_t (
    scraping_status,
    filter_json,
    metadata,
    num_results,
    relay_url,
    since,
    incrementer,
    until
) VALUES (
    'TODO',                                          -- scraping_status
    '{"kinds":[30166,10166]}',                       -- filter_json
    '{}',                                            -- metadata
    0,                                               -- num_results
    'wss://relay.nsec.app',                            -- relay_url
    1745107200,                                      -- since (Jan 1st 2020)
    3600,                                            -- incrementer of an hour
    EXTRACT(EPOCH FROM CURRENT_TIMESTAMP)::INTEGER   -- until current unix time
);

```

#### Run Job

``` bash

export PG_CONN_STRING="postgres://postgres:postgres@localhost:5433/postgres"

node scrapeRunWorker.js

```

#### Verify Stuff is gettin scraped

``` bash

export PG_CONN_STRING="postgres://postgres:postgres@localhost:5433/postgres"

psql $PG_CONN_STRING

```

``` SQL

\dt

-- Should be 1
select count(*) from scraping_nostr_filters_t;

select count(*) from normalized_nostr_events_t;
select distinct(kind) from normalized_nostr_events_t;

select count(*) from nostr_filter_scraping_logs_t;
select * from nostr_filter_scraping_logs_t LIMIT 5;




```

#### Do the other relays

```sql

INSERT INTO scraping_nostr_filters_t (
    scraping_status,
    filter_json,
    metadata,
    num_results,
    relay_url,
    since,
    incrementer,
    until
) VALUES (
    'TODO',                                          -- scraping_status
    '{"kinds":[30166,10166]}',                       -- filter_json
    '{}',                                            -- metadata
    0,                                               -- num_results
    'wss://relay.damus.io/',                            -- relay_url
    1745107200,                                      -- since (Jan 1st 2020)
    3600,                                            -- incrementer of an hour
    EXTRACT(EPOCH FROM CURRENT_TIMESTAMP)::INTEGER   -- until current unix time
);

INSERT INTO scraping_nostr_filters_t (
    scraping_status,
    filter_json,
    metadata,
    num_results,
    relay_url,
    since,
    incrementer,
    until
) VALUES (
    'TODO',                                          -- scraping_status
    '{"kinds":[30166,10166]}',                       -- filter_json
    '{}',                                            -- metadata
    0,                                               -- num_results
    'wss://nos.lol/',                            -- relay_url
    1745107200,                                      -- since (Jan 1st 2020)
    3600,                                            -- incrementer of an hour
    EXTRACT(EPOCH FROM CURRENT_TIMESTAMP)::INTEGER   -- until current unix time
);

INSERT INTO scraping_nostr_filters_t (
    scraping_status,
    filter_json,
    metadata,
    num_results,
    relay_url,
    since,
    incrementer,
    until
) VALUES (
    'TODO',                                          -- scraping_status
    '{"kinds":[30166,10166]}',                       -- filter_json
    '{}',                                            -- metadata
    0,                                               -- num_results
    'wss://yestr.me/',                            -- relay_url
    1745107200,                                      -- since (Jan 1st 2020)
    3600,                                            -- incrementer of an hour
    EXTRACT(EPOCH FROM CURRENT_TIMESTAMP)::INTEGER   -- until current unix time
);

```

#### Get the list of relays

``` bash

select count(distinct (second_tag)) from nostr_event_tags_t where first_tag = 'd';

select distinct (second_tag) as relay_url from nostr_event_tags_t where first_tag = 'd' order by relay_url desc;

select distinct (second_tag) from nostr_event_tags_t where first_tag = 'd' and second_tag like '%.onion%';

select count(distinct (second_tag)) from nostr_event_tags_t where first_tag = 'd' and second_tag like '%.onion%';

```

##### Curl Through Socks5 Proxy

``` bash

curl --socks5 127.0.0.1:9050 https://example.com

proxychains4 curl https://example.com

curl https://ifconfig.co

proxychains4 curl https://ifconfig.co

```

#### Run the Proxy

``` bash

proxychains4 node scrapeRunWorker.js


```

#### SQL

``` sql

INSERT INTO scraping_nostr_filters_t (
    scraping_status,
    filter_json,
    metadata,
    num_results,
    relay_url,
    since,
    incrementer,
    until
) VALUES (
    'TODO',                                          -- scraping_status
    '{"kinds":[0]}',                       -- filter_json
    '{}',                                            -- metadata
    0,                                               -- num_results
    'ws://hjpybzixcpzlct6vkl6bxaennrvvtlkocnlpdqglg6j4jrykzisswcad.onion/',                            -- relay_url
    1745107200,                                      -- since (Jan 1st 2020)
    3600,                                            -- incrementer of an hour
    EXTRACT(EPOCH FROM CURRENT_TIMESTAMP)::INTEGER   -- until current unix time
);

```

#### Check .onion sites scraped

We can produce a relay that only has the events from darknet sites.


#### Check events only on .onion domains


``` SQL

SELECT count(distinct relay_url) from nostr_event_on_relay_t;
```

``` SQL

select * from normalized_nostr_events_t where id in (select id from nostr_event_on_relay_t where relay_url like '%onion%');

select * 
from normalized_nostr_events_t 
JOIN nostr_event_on_relay_t
ON normalized_nostr_events_t.id = nostr_event_on_relay_t.id
where nostr_event_on_relay_t.relay_url like '%onion%';

select * 
from normalized_nostr_events_t 
JOIN nostr_event_on_relay_t
ON normalized_nostr_events_t.id = nostr_event_on_relay_t.id
where nostr_event_on_relay_t.relay_url not like '%onion%';

-- I want the events that are only on .onion domains


SELECT
(
    select distinct(normalized_nostr_events_t.pubkey)
    from normalized_nostr_events_t 
    JOIN nostr_event_on_relay_t
    ON normalized_nostr_events_t.id = nostr_event_on_relay_t.id
    where
    nostr_event_on_relay_t.relay_url like '%onion%'
) as onion_pubkeys
LEFT JOIN (
SELECT
    (
        select *
        from normalized_nostr_events_t 
        JOIN nostr_event_on_relay_t
        ON normalized_nostr_events_t.id = nostr_event_on_relay_t.id
        where
        nostr_event_on_relay_t.relay_url not like '%onion%'
    ) as not_onion_pubkeys
) on onion_pubkeys.id = not_onion_pubkeys.id


```

#### END IT


``` sql

INSERT INTO scraping_nostr_filters_t (
    scraping_status,
    filter_json,
    metadata,
    num_results,
    relay_url,
    since,
    incrementer,
    until
) VALUES (
    'TODO',                                          -- scraping_status
    '{"authors":["00000000507f1a27b43d2c47da2ee826378dba007501d66691fada36fa931856","000000005e9dda01479c76c5f4fccbaebe4e7856e02f8e85adba05ad62ad6927","00000000827ffaa94bfea288c3dfce4422c794fbb96625b6b31e9049f729d700","00000000abb6793b6b7da89bf42eb9e659e0d31aac9bb0fa34a99e268e708f47","00000001fc52245d2da96009b6827e896d583ee5189ae26509df7ec51e5eed21","0000000ec7102e16ef50c38a43d130b342829e1fd30cd951017ca6dc803666ab","00000017c61ccde5cd336346ec69a78ad8e6cdf99485637cc48439e0eb437582","000002de954405f6471e92ef46027059271c9fd80dadba406b0caca3c05780a7","0000065e746c88a7f38fb9af4088d1616a1f140e7653fe0aa294d6ec9b5b4c75","00009483d5e84e8850e5430654e61802fd2838cdf0ffa8fe774b4e9a63f52428","0002aa61727f8cd4c3f9af30162618d1f5babb6f7e7c87bae0572590d576ff99","0002df63de56bc3360c985f02cd94de9e50abf0580d8bee4c448a97df55e1bec","001863c7837dc05c768e4ed8d6ab2dd65d5f6af9df7e2a93190acf7f4a915c7a","001aa0dac3226fe232e5499ebd124d8ad57cdc6fe8f47221858929c01810a877","001b5b0b5b02e31462d2913928f3bbef91ca79c5976758b3a791d6b9e6165c1c","001ef48230bb02753495366cf3499fab9f50525d9bce805c91849e4adb400f3a","0021984a307846dc1bc0670e9d1b533768f7347f2e74c172c7a1631581c51cb8","00228e988aaff643419352bc894e670cc584466791bc2b6136185696850b23cf","0026a5f1c6f54f53de50d4a83de647259c821dbbd606fd240d071546b46b5a39","0028f12f8359ab382b89575ab568380ef22afb832b61aed52eef4d4e532c1c67"]}',                       -- filter_json
    '{}',                                            -- metadata
    0,                                               -- num_results
    'wss://relay.primal.net/',                            -- relay_url
    1745107200,                                      -- since (Jan 1st 2020)
    3600,                                            -- incrementer of an hour
    EXTRACT(EPOCH FROM CURRENT_TIMESTAMP)::INTEGER   -- until current unix time
);

```

``` SQL

select * FROM
(
    select distinct(normalized_nostr_events_t.pubkey) as onion_pubkey
    from normalized_nostr_events_t 
    JOIN nostr_event_on_relay_t
    ON normalized_nostr_events_t.id = nostr_event_on_relay_t.id
    where
    nostr_event_on_relay_t.relay_url like '%onion%'
) as onion_pubkeys
left JOIN (
        select distinct(normalized_nostr_events_t.pubkey) as public_pubkey
        from normalized_nostr_events_t 
        JOIN nostr_event_on_relay_t
        ON normalized_nostr_events_t.id = nostr_event_on_relay_t.id
        where
        nostr_event_on_relay_t.relay_url not like '%onion%'
) as not_onion_pubkeys
on onion_pubkeys.onion_pubkey = not_onion_pubkeys.public_pubkey
;where not_onion_pubkeys.public_pubkey = null;

```