const { PrismaClient } = require("@prisma/client");
const p = new PrismaClient();
p.purchaseOrder
  .findMany({ select: { id: true, poNumber: true } })
  .then(async (r) => {
    console.log(JSON.stringify(r, null, 2));
    await p.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await p.$disconnect();
    process.exit(1);
  });
