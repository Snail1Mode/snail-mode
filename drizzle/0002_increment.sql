CREATE TRIGGER community_steps_tally AFTER INSERT ON community_steps BEGIN INSERT INTO tally(id,n) VALUES (1,1) ON CONFLICT(id) DO UPDATE SET n=n+1; END;
