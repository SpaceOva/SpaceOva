import express from "express";

const app = express();
const port = Number(process.env.PORT ?? 3000);

app.disable("x-powered-by");
app.use(express.json({ limit: "32kb" }));

app.get("/health", (_request, response) => {
  response.status(200).json({
    ok: true,
    service: "spaceova-api",
    timestamp: new Date().toISOString()
  });
});

app.listen(port, () => {
  console.log(`SpaceOva API starter listening on port ${port}`);
});
