# Postgres

## Resources

- [Lesser Known PostgreSQL Features](https://hakibenita.com/postgresql-unknown-features)
  - find current value of sequence
  - copy out data with `COPY (...) TO STDOUT WITH CSV HEADER \g file.csv;`
  - comment on any database object with `COMMENT ON ... IS 'comment';`
- [Postgres Auditing in 150 lines of SQL](https://supabase.com/blog/2022/03/08/audit)
- [The Internals of PostgreSQL](https://www.interdb.jp/pg/index.html)
- [Nine ways to shoot yourself in the foot with PostgreSQL](https://philbooth.me/blog/nine-ways-to-shoot-yourself-in-the-foot-with-postgresql)
- [How we scale PgBouncer in ClickHouse Managed Postgres](https://clickhouse.com/blog/pgbouncer-clickhouse-managed-postgres)
- [Neki](https://neki.dev) - Neki is sharded Postgres by PlanetScale. Every shard is real Postgres. Neki adds the router, sidecars, and control plane to scale it past a single machine, to hundreds of millions of QPS and petabytes of data, without downtime.
