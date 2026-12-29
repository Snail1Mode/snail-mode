CREATE TRIGGER mountain_steps_tally AFTER INSERT ON mountain_steps BEGIN INSERT INTO mountain_tally(id,n) VALUES (1,1) ON CONFLICT(id) DO UPDATE SET n=n+1; END;
