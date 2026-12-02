-- Runs before Hibernate creates tables. The challenges and institutions tables need PostGIS.
CREATE EXTENSION IF NOT EXISTS postgis;
