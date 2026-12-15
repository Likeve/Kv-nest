-- PostgreSQL timestamptz values still represent the same absolute instant;
-- this sets the default display/session timezone for new database sessions.
alter database postgres set timezone to 'Asia/Shanghai';
