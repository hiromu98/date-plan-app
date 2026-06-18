export async function GET() {
  const url =
    "https://docs.google.com/spreadsheets/d/1NlDQfFwwaNHXpgZ83_sDESnkELS6O-6k/gviz/tq?tqx=out:json&sheet=Plans";

  const res = await fetch(url, { cache: "no-store" });
  const text = await res.text();

  const jsonText = text
    .replace("/*O_o*/", "")
    .replace("google.visualization.Query.setResponse(", "")
    .replace(/\);$/, "");

  const json = JSON.parse(jsonText);
  const rows = json.table.rows;

  const plans = rows
    .map((row: any) => ({
      no: row.c[0]?.v ?? "",
      name: row.c[1]?.v ?? "",
      category: row.c[2]?.v ?? "",
      weather: row.c[3]?.v ?? "",
      nature: Number(row.c[4]?.v ?? 0),
      distance: Number(row.c[5]?.v ?? 0),
      cost: Number(row.c[6]?.v ?? 0),
      time: Number(row.c[7]?.v ?? 0),
      activity: Number(row.c[8]?.v ?? 0),
      memo: row.c[9]?.v ?? "",
    }))
    .filter((plan: any) => plan.name);

  return Response.json(plans);
}