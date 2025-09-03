import postgres from "postgres";

const sql = await postgres(
    process.env.PG_CONN_STRING,
    {},
);

let query_data = await sql`select distinct pubkey
from normalized_nostr_events_t 
JOIN nostr_event_on_relay_t
ON normalized_nostr_events_t.id = nostr_event_on_relay_t.id
where
nostr_event_on_relay_t.relay_url like '%onion%';`;

let filters = [];
let count = 0;
let filter = { authors: [] };
for (const pubkey of query_data) {
    count += 1;
    console.log(count);
    console.log(pubkey);
    filter.authors.push(pubkey.pubkey);
    if (count == 20) {
        filters.push(filter);
        filter = { authors: [] };
        count = 0;
    }
}
console.log(JSON.stringify(filters, null, 2));

let relay_list = [
    { "relay_url": "wss://relay.damus.io/" },
    { "relay_url": "wss://primal.net" },
    { "relay_url": "wss://purplepag.es/" },
];

for (const filter of filters) {
    for (const relay of relay_list) {
        console.log(relay.relay_url);
        await sql`INSERT INTO scraping_nostr_filters_t (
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
    ${filter},                                            -- filter_json
    '{}',                                            -- metadata
    0,                                               -- num_results
    ${relay.relay_url},                       -- relay_url
    1745107200,                                      -- since (Jan 1st 2020)
    3600,                                            -- incrementer of an hour
    EXTRACT(EPOCH FROM CURRENT_TIMESTAMP)::INTEGER   -- until current unix time
);`;
    }
}
