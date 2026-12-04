CREATE TABLE "JoinRequest" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "playSessionId" INTEGER NOT NULL,
    "playerName" TEXT NOT NULL,
    CONSTRAINT "JoinRequest_playSessionId_fkey" FOREIGN KEY ("playSessionId") REFERENCES "PlaySession" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX "JoinRequest_playSessionId_idx" ON "JoinRequest"("playSessionId");
