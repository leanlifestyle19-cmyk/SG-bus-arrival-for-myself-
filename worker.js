/**
 * NextBus SG — Cloudflare Worker proxy
 *
 * Attaches your LTA DataMall API key server-side so it never appears
 * in the public HTML file. Adds CORS headers so the browser can call it.
 *
 * Deploy steps:
 *   1. Go to https://workers.cloudflare.com and create a new Worker.
 *   2. Paste this entire file as the Worker script.
 *   3. Under Settings → Variables & Secrets, add a secret named LTA_KEY
 *      with your LTA DataMall account key as the value.
 *   4. Copy the Worker URL (e.g. https://sg-bus-proxy.YOUR-NAME.workers.dev)
 *      and paste it into index.html as the PROXY_URL constant.
 *
 * Request format expected from the app:
 *   GET <worker-url>?BusStopCode=83139
 *   GET <worker-url>?BusStopCode=83139&ServiceNo=65   (optional filter)
 */

export default {
  async fetch(request, env) {
    // Handle CORS preflight
    if (request.method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: corsHeaders(),
      });
    }

    if (request.method !== 'GET') {
      return new Response('Method not allowed', { status: 405, headers: corsHeaders() });
    }

    const url = new URL(request.url);
    const stopCode = url.searchParams.get('BusStopCode') || '';
    const serviceNo = url.searchParams.get('ServiceNo') || '';

    // Validate stop code
    if (!/^\d{5}$/.test(stopCode)) {
      return new Response(
        JSON.stringify({ error: 'Invalid BusStopCode. Must be exactly 5 digits.' }),
        { status: 400, headers: { 'Content-Type': 'application/json', ...corsHeaders() } }
      );
    }

    const upstream =
      `https://datamall2.mytransport.sg/ltaodataservice/v3/BusArrival` +
      `?BusStopCode=${stopCode}` +
      (serviceNo ? `&ServiceNo=${encodeURIComponent(serviceNo)}` : '');

    try {
      const resp = await fetch(upstream, {
        headers: {
          AccountKey: env.LTA_KEY,
          accept: 'application/json',
        },
      });

      if (!resp.ok) {
        return new Response(
          JSON.stringify({ error: `LTA API error: ${resp.status}` }),
          { status: resp.status, headers: { 'Content-Type': 'application/json', ...corsHeaders() } }
        );
      }

      const data = await resp.json();

      return new Response(JSON.stringify(data), {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          // Cache for 20 seconds — bus arrivals update ~every 30s
          'Cache-Control': 'public, max-age=20',
          ...corsHeaders(),
        },
      });
    } catch (err) {
      return new Response(
        JSON.stringify({ error: 'Upstream fetch failed', detail: err.message }),
        { status: 502, headers: { 'Content-Type': 'application/json', ...corsHeaders() } }
      );
    }
  },
};

function corsHeaders() {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  };
}
