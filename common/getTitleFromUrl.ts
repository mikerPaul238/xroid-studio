export default async function getTitleFromUrl (url: string) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 2000);
  const title = await fetch(url, { signal: controller.signal })
    .then((res) => {
      clearTimeout(timeoutId);
      return res.text();
    })
    .then((body: string) => {
      let match = body.match(/<title>([^<]*)<\/title>/);
      if (!match || typeof match[1] !== "string") return "No title found";
      return match[1];
    })
    .catch((err) => {
      console.log(err);
      return "No title found";
    });
  return title;
};
