import postgres from "postgres";

const sql = await postgres(
    process.env.PG_CONN_STRING,
    {},
);

let relay_list =
    await sql`select distinct (second_tag) as relay_url from nostr_event_tags_t where first_tag = 'd' and second_tag like '%onion%' order by relay_url desc;`;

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
    '{kinds:0,1,}',                                            -- filter_json
    '{}',                                            -- metadata
    0,                                               -- num_results
    ${relay.relay_url},                       -- relay_url
    1745107200,                                      -- since (Jan 1st 2020)
    3600,                                            -- incrementer of an hour
    EXTRACT(EPOCH FROM CURRENT_TIMESTAMP)::INTEGER   -- until current unix time
);`;
}
