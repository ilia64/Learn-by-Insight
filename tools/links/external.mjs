export async function inspect(url,hosts,request = fetch) {
  try {
    let current = new URL(url);
    for (let hop=0; hop<5; hop++) {
      if (current.protocol !== 'https:' || current.port || current.username || current.password ||
          !hosts.includes(current.hostname)) return {url,status:'unapproved host'};
      const response = await request(current,{redirect:'manual',signal:AbortSignal.timeout(10000)});
      await response.body?.cancel();
      if (response.status >= 300 && response.status < 400 && response.headers.has('location')) {
        current = new URL(response.headers.get('location'),current);
        continue;
      }
      return {url,status:response.status,ok:response.ok};
    }
    return {url,status:'redirect limit'};
  } catch (e) { return {url,status:e.message}; }
}

export async function inspectAll(urls,hosts) {
  const pending = [...new Set(urls)], results = [];
  await Promise.all(Array.from({length:4},async () => {
    while (pending.length) results.push(await inspect(pending.shift(),hosts));
  }));
  return results;
}
