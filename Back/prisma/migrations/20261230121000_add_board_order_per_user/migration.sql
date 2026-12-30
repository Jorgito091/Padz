-- El orden de los tableros era una columna de Board, compartida por todos los miembros.
CREATE TABLE "BoardOrder" (
    "userId" TEXT NOT NULL,
    "boardId" TEXT NOT NULL,
    "order" INTEGER NOT NULL,

    CONSTRAINT "BoardOrder_pkey" PRIMARY KEY ("userId","boardId")
);

ALTER TABLE "BoardOrder" ADD CONSTRAINT "BoardOrder_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "BoardOrder" ADD CONSTRAINT "BoardOrder_boardId_fkey" FOREIGN KEY ("boardId") REFERENCES "Board"("id") ON DELETE CASCADE ON UPDATE CASCADE;
