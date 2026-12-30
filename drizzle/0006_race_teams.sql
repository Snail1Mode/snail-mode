CREATE TABLE IF NOT EXISTS race_teams (
  browser TEXT NOT NULL,
  week TEXT NOT NULL,
  team TEXT NOT NULL CHECK(team IN ('emerald','gold','ruby')),
  joined_day TEXT NOT NULL,
  PRIMARY KEY(browser, week)
);
CREATE INDEX IF NOT EXISTS race_teams_week ON race_teams(week, team);
